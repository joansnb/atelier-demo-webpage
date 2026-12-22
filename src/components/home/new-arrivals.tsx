import Link from "next/link";
import { ProductCard } from "@/components/product-card";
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
          prefetch={false}
          className="text-link shrink-0 text-sm font-medium"
        >
          View all
        </Link>
      </div>
      <ul className="mt-8 grid grid-cols-2 gap-x-px lg:grid-cols-4">
        {newArrivals.map((product) => (
          <li key={product.slug}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
