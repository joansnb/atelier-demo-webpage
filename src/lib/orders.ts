import { and, asc, desc, eq, inArray, lt, sql } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import type Stripe from "stripe";
import { db } from "@/db";
import { brokenConstraint } from "@/db/errors";
import {
  orderItems,
  orders,
  products,
  stripeEvents,
  type ShippingAddress,
} from "@/db/schema";
import type { BagLine } from "@/lib/bag";
import { catalogTag } from "@/lib/catalog";
import { env } from "@/lib/env";
import { stripe } from "@/lib/stripe";

// Server-only. Every change to an order goes through this file. An order only
// becomes paid from a session that we fetched from Stripe ourselves.
//
// Each status change names the statuses it may start from, in the same
// statement that moves stock. So it can run twice, or at the same time in the
// webhook and the return page, and still take effect once.

const CURRENCY = "eur";
/** Stripe's minimum is 30. The extra minute allows for clock differences. */
const SESSION_MINUTES = 31;
/** By now the session has expired and its webhook should have arrived. */
const OVERDUE_MINUTES = 40;

const minutes = (count: number) => count * 60 * 1000;

type Order = typeof orders.$inferSelect;
type PaymentStatus = Order["paymentStatus"];
type StripeEvent = { id: string; type: string };

export async function getOrder(id: string) {
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, id))
    .limit(1);
  return order ?? null;
}

/** A customer's own orders, newest first. Guest orders belong to nobody. */
export async function getCustomerOrders(userId: string) {
  return db
    .select({
      id: orders.id,
      createdAt: orders.createdAt,
      paymentStatus: orders.paymentStatus,
      totalCents: orders.totalCents,
    })
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt), desc(orders.id));
}

/**
 * One of the customer's own orders. Returns null for anyone else's, so that it
 * looks the same as an order that doesn't exist. `id` can come from the URL.
 */
export async function getCustomerOrder(id: string, userId: string) {
  // Postgres rejects a query with a malformed uuid.
  if (!/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/.test(id)) return null;
  const [order] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.id, id), eq(orders.userId, userId)))
    .limit(1);
  return order ?? null;
}

/** Minutes until an unpaid order stops holding its pieces. */
export const minutesHeld = (order: Order) =>
  Math.max(
    0,
    Math.floor(
      (order.createdAt.getTime() + minutes(SESSION_MINUTES) - Date.now()) /
        minutes(1),
    ),
  );

/** `slug` and `photos` are the product's current ones, or null if deleted. */
export async function getOrderItems(orderId: string) {
  return db
    .select({
      id: orderItems.id,
      productId: orderItems.productId,
      name: orderItems.name,
      unitPriceCents: orderItems.unitPriceCents,
      quantity: orderItems.quantity,
      slug: products.slug,
      photos: products.photos,
    })
    .from(orderItems)
    .leftJoin(products, eq(orderItems.productId, products.id))
    .where(eq(orderItems.orderId, orderId))
    .orderBy(asc(orderItems.id));
}

/**
 * Creates a pending order and takes its stock in one transaction. Returns null,
 * with nothing changed, if any piece is no longer available.
 */
async function reserveOrder(lines: BagLine[], userId: string | null) {
  const id = crypto.randomUUID();
  // The same order for everyone, so two checkouts can't lock each other.
  const sorted = [...lines].sort((a, b) => a.product.id - b.product.id);

  try {
    await db.batch([
      db.insert(orders).values({
        id,
        userId,
        currency: CURRENCY,
        totalCents: lines.reduce((sum, line) => sum + line.totalCents, 0),
      }),
      db.insert(orderItems).values(
        lines.map(({ product, quantity }) => ({
          orderId: id,
          productId: product.id,
          name: product.name,
          unitPriceCents: product.priceCents,
          quantity,
        })),
      ),
      ...sorted.map(({ product, quantity }) =>
        db
          .update(products)
          .set({ stock: sql`${products.stock} - ${quantity}` })
          .where(eq(products.id, product.id)),
      ),
    ]);
  } catch (error) {
    const constraint = brokenConstraint(error);
    // Stock would go below zero, or the product was deleted.
    if (
      constraint === "products_stock_check" ||
      constraint === "order_items_product_id_products_id_fk"
    ) {
      return null;
    }
    throw error;
  }
  refreshStore();
  return id;
}

/**
 * Makes the store's cached pages read stock again. Call it after an order has
 * taken or returned stock, or they can say "Sold out" for up to an hour more.
 */
const refreshStore = () => revalidateTag(catalogTag, { expire: 0 });

/**
 * Ends an unpaid order and returns its stock, in one statement. Call
 * refreshStore once it has been saved.
 */
const releaseQuery = (
  id: string,
  status: "expired" | "failed",
  from: PaymentStatus[],
) =>
  db.execute(sql`
    with released as (
      update ${orders} set payment_status = ${status}
      where ${and(eq(orders.id, id), inArray(orders.paymentStatus, from))}
      returning id
    )
    update ${products} set stock = ${products.stock} + ${orderItems.quantity}
    from ${orderItems}, released
    where ${orderItems.orderId} = released.id
      and ${orderItems.productId} = ${products.id}
  `);

/**
 * Reserves the pieces and creates Stripe's payment page for them. Takes lines
 * from `getBag`, which reads prices and stock from the database. Returns null
 * if a piece has just sold out.
 */
export async function startOrder(
  lines: BagLine[],
  user: { id: string; email: string } | null,
) {
  const orderId = await reserveOrder(lines, user?.id ?? null);
  if (!orderId) return null;

  try {
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        line_items: lines.map(({ product, quantity }) => ({
          quantity,
          price_data: {
            currency: CURRENCY,
            unit_amount: product.priceCents,
            product_data: {
              name: product.name,
              description: product.detail,
              images: [product.photos[0].src],
            },
          },
        })),
        customer_email: user?.email,
        shipping_address_collection: { allowed_countries: ["ES"] },
        // Always charge the euro total saved in the order.
        adaptive_pricing: { enabled: false },
        client_reference_id: orderId,
        metadata: { orderId },
        integration_identifier: "atelier-checkout-kqvzmwtb",
        expires_at: Math.floor(
          (Date.now() + minutes(SESSION_MINUTES)) / 1000,
        ),
        success_url: `${env.BETTER_AUTH_URL}/checkout/return`,
        cancel_url: `${env.BETTER_AUTH_URL}/checkout/cancel`,
      },
      { idempotencyKey: orderId },
    );
    if (!session.url) throw new Error("Stripe returned no payment page.");

    await db
      .update(orders)
      .set({ stripeSessionId: session.id })
      .where(eq(orders.id, orderId));
    return { orderId, url: session.url };
  } catch (error) {
    // Nobody received the link to pay, so the stock can go back now.
    await releaseQuery(orderId, "expired", ["pending"]);
    refreshStore();
    throw error;
  }
}

/** Notes the event, so that a repeated delivery can be skipped. */
const recordEvent = (event: StripeEvent, orderId: string) =>
  db
    .insert(stripeEvents)
    .values({ ...event, orderId })
    .onConflictDoNothing();

export async function isEventHandled(eventId: string) {
  const [row] = await db
    .select({ id: stripeEvents.id })
    .from(stripeEvents)
    .where(eq(stripeEvents.id, eventId))
    .limit(1);
  return row !== undefined;
}

function shippingFrom(session: Stripe.Checkout.Session) {
  const details = session.collected_information?.shipping_details;
  if (!details) return {};
  const { line1, line2, postal_code, city, state, country } = details.address;
  const shippingAddress: ShippingAddress = {
    line1: line1 ?? "",
    line2: line2 ?? null,
    postalCode: postal_code ?? "",
    city: city ?? "",
    state: state ?? null,
    country: country ?? "",
  };
  return { shippingName: details.name, shippingAddress };
}

/** The change that a session asks for, or null if there is none yet. */
function changeFor(
  order: Order,
  session: Stripe.Checkout.Session,
  event?: StripeEvent,
) {
  if (session.status === "expired") {
    return releaseQuery(order.id, "expired", ["pending"]);
  }
  if (session.status !== "complete") return null;

  const customer = {
    stripeSessionId: session.id,
    stripePaymentIntentId:
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id,
    email: session.customer_details?.email,
    ...shippingFrom(session),
  };

  if (session.payment_status !== "unpaid") {
    if (
      session.amount_total !== order.totalCents ||
      session.currency !== order.currency
    ) {
      throw new Error(`Stripe's total doesn't match order ${order.id}.`);
    }
    return db
      .update(orders)
      .set({ ...customer, paymentStatus: "paid", paidAt: new Date() })
      .where(
        and(
          eq(orders.id, order.id),
          inArray(orders.paymentStatus, ["pending", "processing"]),
        ),
      );
  }

  // Bank payments take days. Only this event says that one has failed.
  if (event?.type === "v1.checkout.session.async_payment_failed") {
    return releaseQuery(order.id, "failed", ["pending", "processing"]);
  }
  return db
    .update(orders)
    .set({ ...customer, paymentStatus: "processing" })
    .where(and(eq(orders.id, order.id), eq(orders.paymentStatus, "pending")));
}

/**
 * Updates an order to match its Stripe session and returns the result. Pass
 * only a session fetched from Stripe, never one built from a request. Returns
 * null for sessions that aren't ours.
 */
export async function applySession(
  session: Stripe.Checkout.Session,
  event?: StripeEvent,
) {
  const orderId = session.metadata?.orderId;
  if (!orderId || !/^[\da-f-]{36}$/.test(orderId)) return null;
  const order = await getOrder(orderId);
  if (!order) return null;
  if (order.stripeSessionId && order.stripeSessionId !== session.id) {
    throw new Error(`Session ${session.id} doesn't belong to ${orderId}.`);
  }

  const change = changeFor(order, session, event);
  // One transaction: if the change fails, the event isn't recorded either, and
  // Stripe's next attempt starts again.
  if (change && event) await db.batch([change, recordEvent(event, orderId)]);
  else if (change) await change;
  else if (event) await recordEvent(event, orderId);

  const updated = await getOrder(orderId);
  if (
    updated?.paymentStatus !== order.paymentStatus &&
    (updated?.paymentStatus === "expired" || updated?.paymentStatus === "failed")
  ) {
    refreshStore();
  }
  if (
    session.status === "complete" &&
    session.payment_status !== "unpaid" &&
    updated?.paymentStatus !== "paid"
  ) {
    // Should be impossible, so make it visible instead of ignoring a payment.
    throw new Error(`Order ${orderId} was paid but is marked as unpaid.`);
  }
  return updated;
}

/** Asks Stripe where the order's payment stands and updates it to match. */
export async function syncOrder(order: Order) {
  if (order.paymentStatus !== "pending" || !order.stripeSessionId) return order;
  const session = await stripe.checkout.sessions.retrieve(
    order.stripeSessionId,
  );
  return (await applySession(session)) ?? order;
}

/**
 * Closes the payment page and returns the stock. If the customer paid first,
 * the order becomes paid instead, so check the status of the result.
 */
export async function cancelOrder(order: Order) {
  if (order.paymentStatus !== "pending") return order;
  if (!order.stripeSessionId) {
    // The payment page was never shown to anyone.
    await releaseQuery(order.id, "expired", ["pending"]);
    refreshStore();
    return (await getOrder(order.id)) ?? order;
  }

  const { sessions } = stripe.checkout;
  let session = await sessions.retrieve(order.stripeSessionId);
  if (session.status === "open") {
    try {
      session = await sessions.expire(session.id);
    } catch {
      // It was paid or expired a moment ago. Ask again which one.
      session = await sessions.retrieve(session.id);
    }
  }
  return (await applySession(session)) ?? order;
}

/**
 * Settles orders whose webhook never arrived. There is no scheduled job, so
 * this runs after each checkout and webhook.
 */
export async function settleOverdueOrders() {
  try {
    const overdue = await db
      .select()
      .from(orders)
      .where(
        and(
          eq(orders.paymentStatus, "pending"),
          lt(orders.createdAt, new Date(Date.now() - minutes(OVERDUE_MINUTES))),
        ),
      )
      .orderBy(asc(orders.createdAt))
      .limit(10);
    for (const order of overdue) {
      // One bad order must not stop the rest.
      await cancelOrder(order).catch((error) =>
        console.error(`Couldn't settle order ${order.id}`, error),
      );
    }
  } catch (error) {
    console.error("Couldn't look for overdue orders", error);
  }
}
