import Link from "next/link";
import { PhotoFill } from "@/components/photo-fill";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/sample-data";

const sizes = "(min-width: 1024px) 25vw, 50vw";

export function ProductCard({ product }: { product: Product }) {
  const { slug, name, detail, price, label, photo, alternate } = product;

  return (
    <Link href={`/products/${slug}`} prefetch={false} className="group block">
      <div className="relative aspect-3/4 overflow-hidden bg-surface">
        <PhotoFill photo={photo} sizes={sizes} />
        {alternate && (
          <PhotoFill
            photo={alternate}
            sizes={sizes}
            className="object-cover opacity-0 transition-opacity duration-500 group-focus-visible:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
          />
        )}
        {label && (
          <span className="absolute top-3 left-3 bg-white px-2 py-1 text-xs font-medium">
            {label}
          </span>
        )}
      </div>
      <div className="px-3 pt-3 pb-10 text-sm lg:px-4">
        <h3 className="font-medium underline-offset-4 group-hover:underline">
          {name}
        </h3>
        <p className="text-muted">{detail}</p>
        <p className="mt-2 font-medium">{formatPrice(price)}</p>
      </div>
    </Link>
  );
}
