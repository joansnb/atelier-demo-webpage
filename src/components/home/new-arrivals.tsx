import Link from "next/link";
import { ProductGrid } from "@/components/product-grid";
import { getNewArrivals } from "@/lib/catalog";

export async function NewArrivals() {
  const newArrivals = await getNewArrivals();

  return (
    <section aria-labelledby="new-arrivals-title" className="pt-16 lg:pt-24">
      <div className="flex items-baseline justify-between gap-6 px-gutter">
        <h2 id="new-arrivals-title" className="section-title">
          New arrivals
        </h2>
        <Link
          href="/collections/new-in"
          className="text-link shrink-0 text-sm font-medium"
        >
          View all
        </Link>
      </div>
      <ProductGrid products={newArrivals} />
    </section>
  );
}
