import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductForm } from "@/components/admin/product-form";
import { StockForm } from "@/components/admin/stock-form";
import { getAdminProduct, getCategoryOptions } from "@/lib/admin-catalog";
import { isId } from "@/lib/product-input";
import { adminMetadata, requireAdmin } from "@/lib/session";

type Props = PageProps<"/admin/products/[id]">;

export const generateMetadata = () => adminMetadata("Edit product");

export default function EditProductPage({ params }: Props) {
  return (
    <Suspense>
      <EditProduct params={params} />
    </Suspense>
  );
}

async function EditProduct({ params }: Pick<Props, "params">) {
  const { id } = await params;
  await requireAdmin(`/admin/products/${id}`);
  // Digits only, because Number() also accepts "1e3" and "0x1".
  if (!/^\d+$/.test(id) || !isId(Number(id))) notFound();

  const [product, categories] = await Promise.all([
    getAdminProduct(Number(id)),
    getCategoryOptions(),
  ]);
  if (!product) notFound();

  return (
    <div className="max-w-xl">
      <Link
        href="/admin/products"
        className="text-link inline-block py-1 text-sm font-medium"
      >
        All products
      </Link>
      <h1 className="section-title mt-4 wrap-anywhere">{product.name}</h1>
      <Link
        href={`/products/${product.slug}`}
        className="text-link mt-1 inline-block py-1 text-sm"
      >
        View in store
      </Link>
      <section aria-labelledby="availability-title" className="mt-8">
        <h2 id="availability-title" className="text-base font-medium">
          Availability
        </h2>
        <p className="mt-1 mb-4 text-sm text-muted">
          Saved separately from the details below. 0 shows the product as sold
          out.
        </p>
        <StockForm
          productId={product.id}
          name={product.name}
          stock={product.stock}
        />
        {product.held > 0 && (
          <p className="mt-2 text-sm text-muted">
            {product.held} more held by unpaid orders
          </p>
        )}
      </section>
      <section
        aria-labelledby="details-title"
        className="mt-10 border-t border-line pt-8"
      >
        <h2 id="details-title" className="mb-6 text-base font-medium">
          Product details
        </h2>
        <ProductForm product={product} categories={categories} />
      </section>
    </div>
  );
}
