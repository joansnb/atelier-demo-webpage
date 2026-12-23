import Link from "next/link";
import { PhotoFill } from "@/components/photo-fill";
import { LOW_STOCK, StockStatus } from "@/components/product/stock-status";
import { getProduct } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { spotlightSlug } from "@/lib/sample-data";

export async function ProductSpotlight() {
  const spotlight = await getProduct(spotlightSlug);
  if (!spotlight) return null;

  return (
    <section
      aria-labelledby="spotlight-title"
      className="grid bg-surface md:grid-cols-2"
    >
      <div className="relative aspect-4/5 md:aspect-auto md:min-h-[44rem]">
        <PhotoFill
          photo={spotlight.photos[0]}
          sizes="(min-width: 768px) 50vw, 100vw"
        />
      </div>
      <div className="flex flex-col justify-center px-gutter py-14 lg:px-24">
        <h2 id="spotlight-title" className="section-title">
          {spotlight.name}
        </h2>
        <p className="mt-2 text-base font-medium">
          {formatPrice(spotlight.priceCents)}
        </p>
        {spotlight.stock <= LOW_STOCK && (
          <div className="mt-3">
            <StockStatus stock={spotlight.stock} />
          </div>
        )}
        <p className="mt-6 max-w-md text-base leading-relaxed">
          {spotlight.description}
        </p>
        <ul className="mt-8 max-w-md border-t border-line text-sm">
          {spotlight.details.map((detail) => (
            <li key={detail} className="border-b border-line py-3">
              {detail}
            </li>
          ))}
        </ul>
        <Link
          href={`/products/${spotlight.slug}`}
          className="button button-black mt-10 w-full max-w-md"
        >
          View the tote
        </Link>
      </div>
    </section>
  );
}
