import { formatPrice } from "@/lib/format";

const row = "flex justify-between gap-6 border-b border-line py-3";

type OrderTotalsProps = {
  count: number;
  /** Also the total: shipping is free and no tax is added. */
  subtotalCents: number;
};

/** Rows for a `<dl>` with a top border, in the bag and on the confirmation. */
export function OrderTotals({ count, subtotalCents }: OrderTotalsProps) {
  return (
    <>
      <div className={row}>
        <dt className="text-muted">
          Subtotal ({count} {count === 1 ? "item" : "items"})
        </dt>
        <dd>{formatPrice(subtotalCents)}</dd>
      </div>
      <div className={row}>
        <dt className="text-muted">Shipping</dt>
        <dd>Complimentary</dd>
      </div>
      <div className={`${row} text-base font-medium`}>
        <dt>Total</dt>
        <dd>{formatPrice(subtotalCents)}</dd>
      </div>
    </>
  );
}

/** The same rows, before the amounts are known. */
export function OrderTotalsFallback() {
  return (
    <>
      <p className="border-b border-line py-3 text-muted">Subtotal</p>
      <p className="border-b border-line py-3 text-muted">Shipping</p>
      <p className="border-b border-line py-3 text-base font-medium">Total</p>
    </>
  );
}
