import Link from "next/link";
import { ProductGrid } from "@/components/product-grid";
import type { Product } from "@/lib/catalog";

type CollectionProps = {
  title: string;
  products: Product[];
  /** Shown in place of the grid when there are no products. */
  emptyMessage: string;
};

/** Main content of a collection page: title, item count and products. */
export function Collection({ title, products, emptyMessage }: CollectionProps) {
  return (
    <>
      <div className="flex items-baseline justify-between gap-6 px-gutter">
        <h1 className="section-title">{title}</h1>
        {products.length > 0 && (
          <p className="shrink-0 text-sm text-muted">
            {products.length} {products.length === 1 ? "item" : "items"}
          </p>
        )}
      </div>
      {products.length > 0 ? (
        <ProductGrid products={products} main />
      ) : (
        <div className="px-gutter py-24 text-center">
          <p className="text-base text-muted">{emptyMessage}</p>
          <Link href="/" className="button button-black mt-8">
            Back to home
          </Link>
        </div>
      )}
    </>
  );
}
