import Link from "next/link";
import { PhotoFill } from "@/components/photo-fill";
import { StockStatus } from "@/components/product/stock-status";
import { Icon } from "@/components/site/icons";
import type { BagLine } from "@/lib/bag";
import { formatPrice } from "@/lib/format";
import { BagLineControls } from "./bag-line-controls";

export function BagLineItem({ line }: { line: BagLine }) {
  const { product, wanted, quantity, totalCents } = line;
  const { id, slug, name, detail, priceCents, stock, photos } = product;
  const href = `/products/${slug}`;
  const soldOut = stock === 0;
  const lowered = !soldOut && wanted > stock;

  return (
    <li className="flex gap-4 border-b border-line py-6 transition-opacity duration-200 has-data-removing:opacity-40 sm:gap-6">
      {/* The name below is the same link, so keyboards and readers skip this. */}
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative aspect-3/4 w-24 shrink-0 self-start bg-surface sm:w-32"
      >
        {/* Twice the box's width, because wide photos are cropped to fit. */}
        <PhotoFill
          photo={{ ...photos[0], alt: "" }}
          sizes="(min-width: 640px) 16rem, 12rem"
          className={`object-cover ${soldOut ? "opacity-50" : ""}`}
        />
      </Link>
      <div className="min-w-0 flex-1 text-sm">
        <div className="flex justify-between gap-4">
          <h2 className="min-w-0 font-medium wrap-anywhere">
            <Link href={href} className="underline-offset-4 hover:underline">
              {name}
            </Link>
          </h2>
          {!soldOut && (
            <p className="shrink-0 font-medium tabular-nums">
              {formatPrice(totalCents)}
            </p>
          )}
        </div>
        <p className="text-muted">{detail}</p>
        {quantity > 1 && (
          <p className="mt-1 text-muted">{formatPrice(priceCents)} each</p>
        )}
        {soldOut && (
          <div className="mt-3">
            <StockStatus stock={stock} />
            <p className="mt-1 text-muted">Not included in your subtotal.</p>
          </div>
        )}
        {lowered && (
          <p className="mt-3 flex gap-2 font-medium">
            <Icon name="alert" />
            Only {stock} left, so we lowered your quantity from {wanted}.
          </p>
        )}
        <BagLineControls
          productId={id}
          name={name}
          quantity={quantity}
          stock={stock}
          hideLimit={lowered}
        />
      </div>
    </li>
  );
}
