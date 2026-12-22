import { and, eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/db";
import { orderItems, orders } from "@/db/schema";
import { env } from "@/lib/env";

// Server-only. Remembers this browser's latest order, so guests can see it
// without an account. The id can't be guessed, and scripts can't read it.

const COOKIE = "atelier-order";
const MAX_AGE = 60 * 60 * 24;

type SavedOrder = {
  id: string;
  /** True once the bought pieces have been taken out of the bag. */
  settled: boolean;
};

export async function readOrderCookie(): Promise<SavedOrder | null> {
  const value = (await cookies()).get(COOKIE)?.value ?? "";
  const match = /^([\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12})\.(open|done)$/.exec(
    value,
  );
  return match ? { id: match[1], settled: match[2] === "done" } : null;
}

/** Only works in Server Actions and Route Handlers. */
export async function saveOrderCookie({ id, settled }: SavedOrder) {
  (await cookies()).set(COOKIE, `${id}.${settled ? "done" : "open"}`, {
    httpOnly: true,
    // Lax, because the customer comes back from Stripe's site.
    sameSite: "lax",
    secure: env.BETTER_AUTH_URL.startsWith("https://"),
    path: "/",
    maxAge: MAX_AGE,
  });
}

/** Only works in Server Actions and Route Handlers. */
export async function clearOrderCookie() {
  (await cookies()).delete(COOKIE);
}

/** Quantities by product id that this browser's unpaid order is holding. */
export async function getHeldStock(): Promise<Map<number, number>> {
  const saved = await readOrderCookie();
  if (!saved || saved.settled) return new Map();

  const rows = await db
    .select({ id: orderItems.productId, quantity: orderItems.quantity })
    .from(orderItems)
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .where(and(eq(orders.id, saved.id), eq(orders.paymentStatus, "pending")));
  return new Map(
    rows.flatMap(({ id, quantity }) => (id === null ? [] : [[id, quantity]])),
  );
}
