import Link from "next/link";
import { Suspense } from "react";
import { PhotoFill } from "@/components/photo-fill";
import { getAdminProducts, type AdminProduct } from "@/lib/admin-catalog";
import { formatPrice } from "@/lib/format";
import { adminMetadata, requireAdmin } from "@/lib/session";

export const generateMetadata = () => adminMetadata("Products");

export default function AdminProductsPage() {
  return (
    <Suspense>
      <Products />
    </Suspense>
  );
}

async function Products() {
  await requireAdmin("/admin/products");
  const products = await getAdminProducts();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div>
          <h1 className="section-title">Products</h1>
          <p className="mt-2 text-base text-muted">
            {products.length} {products.length === 1 ? "product" : "products"},
            newest first
          </p>
        </div>
        <Link href="/admin/products/new" className="button button-black">
          New product
        </Link>
      </div>
      <ul className="mt-8 border-t border-line text-sm">
        {products.map((product) => (
          <ProductRow key={product.id} product={product} />
        ))}
      </ul>
    </>
  );
}

function ProductRow({ product }: { product: AdminProduct }) {
  const { id, name, detail, category, priceCents, stock, photos } = product;

  return (
    <li className="flex gap-4 border-b border-line py-4 sm:gap-6">
      <div className="relative aspect-3/4 w-16 shrink-0 self-start bg-surface">
        {/* Twice the box's width, because wide photos are cropped to fit. */}
        <PhotoFill photo={{ ...photos[0], alt: "" }} sizes="8rem" />
      </div>
      <div className="flex min-w-0 flex-1 flex-wrap justify-between gap-x-8 gap-y-4">
        <div className="min-w-0 sm:w-64">
          <h2 className="font-medium wrap-anywhere">
            <Link
              href={`/admin/products/${id}`}
              className="underline-offset-4 hover:underline"
            >
              {name}
            </Link>
          </h2>
          <p className="mt-1 wrap-anywhere text-muted">{detail}</p>
          <p className="text-muted">{category.name}</p>
          <p className="mt-1 font-medium tabular-nums">
            {formatPrice(priceCents)}
          </p>
          <p className="text-muted tabular-nums">
            {stock === 0 ? "Sold out" : `${stock} available`}
          </p>
        </div>
        <Link
          href={`/admin/products/${id}`}
          aria-label={`Edit ${name}`}
          className="text-link self-start py-2 font-medium"
        >
          Edit
        </Link>
      </div>
    </li>
  );
}
