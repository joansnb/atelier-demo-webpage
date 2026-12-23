import { PhotoFill } from "@/components/photo-fill";
import type { Photo } from "@/lib/sample-data";

const MAX_PHOTOS = 4;

/**
 * The ordered pieces as one large picture: a single photo, a pair, one above
 * two, or four. Stays in view beside the order on wide screens. Decorative,
 * because the list of pieces already names them.
 */
export function OrderPhotos({ photos }: { photos: Photo[] }) {
  const shown = photos.slice(0, MAX_PHOTOS);

  return (
    <div
      aria-hidden="true"
      className={`grid aspect-4/5 auto-rows-fr gap-px md:sticky md:top-header md:aspect-auto md:h-[calc(100svh-4.5rem)] md:min-h-[34rem] ${
        shown.length > 1 ? "grid-cols-2" : ""
      } ${
        // Side by side, a pair would be too narrow on medium screens.
        shown.length === 2 ? "md:grid-cols-1 xl:grid-cols-2" : ""
      }`}
    >
      {shown.map((photo, index) => {
        const wide = shown.length === 3 && index === 0;
        const half = shown.length > 1 && !wide;
        return (
          <div
            key={index}
            className={`relative overflow-hidden bg-surface ${wide ? "col-span-2" : ""}`}
          >
            <PhotoFill
              // Nearer the top than the center, so that faces aren't cut off.
              photo={{ position: "50% 15%", ...photo, alt: "" }}
              sizes={
                half
                  ? "(min-width: 1280px) 30vw, 50vw"
                  : "(min-width: 1280px) 60vw, 100vw"
              }
              preload={index === 0}
              // Settles into place once, when the order appears.
              className="object-cover transition duration-1000 ease-out starting:scale-105 starting:opacity-0"
            />
          </div>
        );
      })}
    </div>
  );
}
