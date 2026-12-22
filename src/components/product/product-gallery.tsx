import { PhotoFill } from "@/components/photo-fill";
import type { Product } from "@/lib/catalog";

/** Swipeable row on small screens, stacked beside the details on large ones. */
export function ProductGallery({ product }: { product: Product }) {
  const { photos } = product;
  // Three or more: one large photo, then the rest in pairs.
  const paired = photos.length > 2;

  return (
    <ul
      aria-label="Product photos"
      className={`flex snap-x snap-mandatory gap-px overflow-x-auto lg:grid lg:overflow-visible ${
        paired ? "lg:grid-cols-2" : ""
      }`}
    >
      {photos.map((view, index) => {
        const half = paired && index > 0;
        return (
          <li
            key={view.src}
            className={`relative aspect-3/4 shrink-0 snap-start bg-surface lg:w-auto ${
              // On small screens the next photo peeks in to invite a swipe.
              photos.length > 1 ? "w-[88%]" : "w-full"
            } ${paired && !half ? "lg:col-span-2" : ""}`}
          >
            <PhotoFill
              photo={view}
              sizes={`(min-width: 1024px) ${half ? "32vw" : "64vw"}, 100vw`}
              preload={index === 0}
            />
          </li>
        );
      })}
    </ul>
  );
}
