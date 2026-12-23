import Link from "next/link";
import { AddToBag } from "@/components/bag/add-to-bag";
import type { Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { StockStatus } from "./stock-status";

export function ProductInfo({ product }: { product: Product }) {
  const {
    id,
    name,
    detail,
    category,
    priceCents,
    stock,
    description,
    details,
  } = product;

  return (
    <div className="px-gutter py-10 lg:sticky lg:top-header lg:self-start lg:px-12 lg:py-16">
      <Link
        href={`/collections/${category.slug}`}
        className="text-link inline-block py-1 text-sm"
      >
        {category.name}
      </Link>
      <h1 className="section-title mt-3">{name}</h1>
      <p className="mt-1 text-sm text-muted">{detail}</p>
      <p className="mt-4 text-base font-medium">{formatPrice(priceCents)}</p>
      <div className="mt-4">
        <StockStatus stock={stock} />
      </div>
      <div className="mt-6">
        <AddToBag productId={id} soldOut={stock === 0} />
        {stock === 0 && (
          <Link
            href={`/collections/${category.slug}`}
            className="text-link mt-3 inline-block py-1 text-sm font-medium"
          >
            See more from {category.name}
          </Link>
        )}
      </div>
      <p className="mt-8 max-w-md text-base leading-relaxed">{description}</p>
      <h2 className="mt-8 text-sm font-medium">Details</h2>
      <ul className="mt-3 max-w-md border-t border-line text-sm">
        {details.map((item) => (
          <li key={item} className="border-b border-line py-3">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
