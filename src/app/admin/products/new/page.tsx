import Link from "next/link";
import { Suspense } from "react";
import { ProductForm } from "@/components/admin/product-form";
import { getCategoryOptions } from "@/lib/admin-catalog";
import { adminMetadata, requireAdmin } from "@/lib/session";

export const generateMetadata = () => adminMetadata("New product");

export default function NewProductPage() {
  return (
    <Suspense>
      <NewProduct />
    </Suspense>
  );
}

async function NewProduct() {
  await requireAdmin("/admin/products/new");
  const categories = await getCategoryOptions();

  return (
    <div className="max-w-xl">
      <Link
        href="/admin/products"
        className="text-link inline-block py-1 text-sm font-medium"
      >
        All products
      </Link>
      <h1 className="section-title mt-4">New product</h1>
      <p className="mt-2 mb-8 text-base text-muted">
        It appears in the store, at the top of New In, as soon as you create it.
      </p>
      <ProductForm categories={categories} />
    </div>
  );
}
