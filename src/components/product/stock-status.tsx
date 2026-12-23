/** From 1 to this many units, a product counts as low. */
export const LOW_STOCK = 3;

export function StockStatus({ stock }: { stock: number }) {
  const soldOut = stock <= 0;
  const text = soldOut
    ? "Sold out"
    : stock <= LOW_STOCK
      ? `Only ${stock} left`
      : "In stock";

  return (
    <p
      className={`flex items-center gap-2 text-sm font-medium ${
        soldOut ? "text-muted" : ""
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-2 rounded-full border border-current ${
          soldOut ? "" : "bg-current"
        }`}
      />
      {text}
    </p>
  );
}
