"use client";

import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { PhotoFill } from "@/components/photo-fill";
import { StockStatus } from "@/components/product/stock-status";
import type { AdminProduct } from "@/lib/admin-catalog";
import { StockChangeForm } from "./stock-change-form";
import { StockForm } from "./stock-form";

type InventoryProduct = Pick<
  AdminProduct,
  "id" | "name" | "stock" | "held" | "photos" | "category"
>;

type InventoryListProps = {
  products: InventoryProduct[];
  /** Ids of the products to show, in order. */
  shown: number[];
  emptyMessage: string;
};

/**
 * Keeps the same rows in the same order while the admin works, even when a
 * change means that a product no longer fits the filter. Otherwise a row would
 * vanish or jump before its result could be read. Give it a new `key` when the
 * filter or search changes.
 */
export function InventoryList(props: InventoryListProps) {
  // Next.js keeps this page alive after leaving it. A new key picks the rows
  // again for the next visit.
  const [visit, setVisit] = useState(0);
  useLayoutEffect(() => () => setVisit((count) => count + 1), []);
  return <Rows key={visit} {...props} />;
}

function Rows({ products, shown, emptyMessage }: InventoryListProps) {
  const [ids] = useState(shown);
  const byId = new Map(products.map((product) => [product.id, product]));

  if (ids.length === 0) {
    return <p className="mt-6 text-base text-muted">{emptyMessage}</p>;
  }

  return (
    <ul className="mt-6 border-t border-line text-sm">
      {ids.map((id) => {
        const product = byId.get(id);
        return product && <Row key={id} product={product} />;
      })}
    </ul>
  );
}

function Row({ product }: { product: InventoryProduct }) {
  const { id, name, stock, held, photos, category } = product;

  return (
    <li className="flex gap-4 border-b border-line py-4 sm:gap-6">
      <div className="relative aspect-3/4 w-16 shrink-0 self-start bg-surface">
        {/* Twice the box's width, because wide photos are cropped to fit. */}
        <PhotoFill photo={{ ...photos[0], alt: "" }} sizes="8rem" />
      </div>
      <div className="grid min-w-0 flex-1 gap-x-8 gap-y-4 lg:grid-cols-[minmax(0,1fr)_9rem_18rem]">
        <div className="min-w-0">
          <h2 className="font-medium wrap-anywhere">
            <Link
              href={`/admin/products/${id}`}
              className="underline-offset-4 hover:underline"
            >
              {name}
            </Link>
          </h2>
          <p className="mt-1 text-muted">{category.name}</p>
        </div>
        <div>
          <p>
            <span className="text-2xl font-medium tracking-tight tabular-nums">
              {stock}
            </span>{" "}
            <span className="text-muted">available</span>
          </p>
          <div className="mt-1">
            <StockStatus stock={stock} />
          </div>
          {held > 0 && (
            <p className="mt-1 text-muted">{held} more held by unpaid orders</p>
          )}
        </div>
        <div>
          <StockChangeForm productId={id} name={name} />
          <details className="mt-2">
            <summary className="w-fit cursor-pointer py-2 underline-offset-4 hover:underline">
              Set the total instead
            </summary>
            <div className="mt-1">
              <StockForm productId={id} name={name} stock={stock} />
            </div>
          </details>
        </div>
      </div>
    </li>
  );
}
