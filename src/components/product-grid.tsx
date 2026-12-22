import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/catalog";

type ProductGridProps = {
  products: Product[];
  /** Set when the grid is the page's main content, directly under its h1. */
  main?: boolean;
};

export function ProductGrid({ products, main = false }: ProductGridProps) {
  return (
    <ul className="mt-8 grid grid-cols-2 gap-x-px lg:grid-cols-4">
      {products.map((product, index) => (
        <li key={product.slug}>
          <ProductCard
            product={product}
            heading={main ? "h2" : "h3"}
            preload={main && index === 0}
          />
        </li>
      ))}
    </ul>
  );
}
