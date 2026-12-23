import { ProductGrid } from "@/components/product-grid";
import { getRelatedProducts, type Product } from "@/lib/catalog";

const COUNT = 4;

type RelatedProductsProps = {
  product: Product;
  /** Slugs of other products to leave out, such as those just ordered. */
  exclude?: string[];
};

export async function RelatedProducts({
  product,
  exclude = [],
}: RelatedProductsProps) {
  const related = await getRelatedProducts(
    product.slug,
    product.category.id,
    COUNT + exclude.length,
  );
  const shown = related
    .filter(({ slug }) => !exclude.includes(slug))
    .slice(0, COUNT);
  if (shown.length === 0) return null;

  return (
    <section aria-labelledby="related-title" className="pt-16 lg:pt-24">
      <h2 id="related-title" className="section-title px-gutter">
        You may also like
      </h2>
      <ProductGrid products={shown} />
    </section>
  );
}
