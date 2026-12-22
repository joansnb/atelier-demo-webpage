import { ProductGrid } from "@/components/product-grid";
import { getRelatedProducts, type Product } from "@/lib/catalog";

export async function RelatedProducts({ product }: { product: Product }) {
  const related = await getRelatedProducts(product.slug, product.category.id);

  return (
    <section aria-labelledby="related-title" className="pt-16 lg:pt-24">
      <h2 id="related-title" className="section-title px-gutter">
        You may also like
      </h2>
      <ProductGrid products={related} />
    </section>
  );
}
