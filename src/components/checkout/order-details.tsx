import Link from "next/link";
import type { ReactNode } from "react";
import { PhotoFill } from "@/components/photo-fill";
import { formatOrderDate, formatPrice } from "@/lib/format";
import type { getOrder, getOrderItems } from "@/lib/orders";
import { OrderTotals } from "./order-totals";

export const orderLayout =
  "mt-10 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_22rem]";

type OrderDetailsProps = {
  order: NonNullable<Awaited<ReturnType<typeof getOrder>>>;
  items: Awaited<ReturnType<typeof getOrderItems>>;
  /** Keeps the summary below the pieces, for narrow columns. */
  stacked?: boolean;
};

/** What was ordered, as it was when the customer checked out. */
export function OrderDetails({ order, items, stacked }: OrderDetailsProps) {
  const { shippingAddress: address } = order;

  return (
    <div className={stacked ? "mt-10 grid gap-y-10" : orderLayout}>
      <section aria-labelledby="pieces-title">
        <h2 id="pieces-title" className="text-base font-medium">
          Your pieces
        </h2>
        <ul className="mt-3 border-t border-line text-sm">
          {items.map((item) => (
            <OrderLine key={item.id} item={item} />
          ))}
        </ul>
      </section>
      <section aria-labelledby="order-title">
        <h2 id="order-title" className="text-base font-medium">
          Summary
        </h2>
        <dl className="mt-3 border-t border-line text-sm tabular-nums">
          <OrderTotals
            count={items.reduce((sum, item) => sum + item.quantity, 0)}
            subtotalCents={order.totalCents}
          />
          <Row label="Order date">{formatOrderDate(order.createdAt)}</Row>
          {address && (
            <Row label="Ships to">
              <address className="not-italic">
                {order.shippingName}
                <br />
                {address.line1}
                {address.line2 && (
                  <>
                    <br />
                    {address.line2}
                  </>
                )}
                <br />
                {address.postalCode} {address.city}
              </address>
            </Row>
          )}
          {order.email && <Row label="Email">{order.email}</Row>}
          <Row label="Order reference">{order.id}</Row>
        </dl>
      </section>
    </div>
  );
}

function OrderLine({ item }: { item: OrderDetailsProps["items"][number] }) {
  const { name, slug, photos, quantity, unitPriceCents } = item;

  return (
    <li className="flex gap-4 border-b border-line py-6 sm:gap-6">
      <div className="relative aspect-3/4 w-24 shrink-0 self-start bg-surface">
        {/* Twice the box's width, because wide photos are cropped to fit. */}
        {photos && (
          <PhotoFill photo={{ ...photos[0], alt: "" }} sizes="12rem" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-medium wrap-anywhere">
          {slug ? (
            <Link
              href={`/products/${slug}`}
              className="underline-offset-4 hover:underline"
            >
              {name}
            </Link>
          ) : (
            name
          )}
        </h3>
        <p className="mt-1 text-muted">Quantity: {quantity}</p>
        {quantity > 1 && (
          <p className="text-muted">{formatPrice(unitPriceCents)} each</p>
        )}
      </div>
      <p className="shrink-0 font-medium tabular-nums">
        {formatPrice(unitPriceCents * quantity)}
      </p>
    </li>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-6 border-b border-line py-3">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 text-right wrap-anywhere">{children}</dd>
    </div>
  );
}
