import Link from "next/link";
import { PhotoFill } from "@/components/photo-fill";
import { LOW_STOCK, StockStatus } from "@/components/product/stock-status";
import type { Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

const sizes = "(min-width: 1024px) 25vw, 50vw";

type ProductCardProps = {
  product: Product;
  /** Level that follows the heading above the card. */
  heading?: "h2" | "h3";
  /** Set on the one card that is visible first. */
  preload?: boolean;
};

export function ProductCard({
  product,
  heading: Heading = "h3",
  preload,
}: ProductCardProps) {
  const { slug, name, detail, priceCents, stock, photos } = product;
  const [photo, alternate] = photos;
  const soldOut = stock === 0;
  const label = soldOut ? "Sold out" : product.label;

  return (
    <Link href={`/products/${slug}`} className="group block">
      <div className="relative aspect-3/4 overflow-hidden bg-surface">
        {/* Faded like a sold-out piece in the bag. The label stays solid. */}
        <div className={`absolute inset-0 ${soldOut ? "opacity-50" : ""}`}>
          <PhotoFill photo={photo} sizes={sizes} preload={preload} />
          {alternate && (
            <PhotoFill
              photo={{ ...alternate, alt: "" }}
              sizes={sizes}
              className="object-cover opacity-0 transition-opacity duration-500 group-focus-visible:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
            />
          )}
        </div>
        {label && (
          <span className="absolute top-3 left-3 bg-white px-2 py-1 text-xs font-medium">
            {label}
          </span>
        )}
      </div>
      <div className="px-3 pt-3 pb-10 text-sm lg:px-4">
        <Heading className="font-medium underline-offset-4 group-hover:underline">
          {name}
        </Heading>
        <p className="text-muted">{detail}</p>
        <p className={`mt-2 font-medium ${soldOut ? "text-muted" : ""}`}>
          {formatPrice(priceCents)}
        </p>
        {/* Not on the photo, where the product's own label goes. */}
        {!soldOut && stock <= LOW_STOCK && (
          <div className="mt-1">
            <StockStatus stock={stock} />
          </div>
        )}
      </div>
    </Link>
  );
}
