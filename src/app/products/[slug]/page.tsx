import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductInfo } from "@/components/product/product-info";
import { RelatedProducts } from "@/components/product/related-products";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { getProduct, getProductSlugs } from "@/lib/catalog";

type Props = PageProps<"/products/[slug]">;

const layout = "grid lg:grid-cols-[minmax(0,16fr)_minmax(0,9fr)]";

/** The build fails if this is empty, so seed the database first. */
export function generateStaticParams() {
  return getProductSlugs();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return {};
  return {
    title: `${product.name} | Atelier`,
    description: product.description,
  };
}

export default function ProductPage({ params }: Props) {
  return (
    <>
      <Header />
      <main className="flex-1">
        {/* Keeps the slug out of the shell that all product links prefetch. */}
        <Suspense fallback={<ProductFallback />}>
          <ProductContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function ProductContent({ params }: Pick<Props, "params">) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  return (
    <>
      <div className={layout}>
        <ProductGallery product={product} />
        <ProductInfo product={product} />
      </div>
      <RelatedProducts product={product} />
    </>
  );
}

function ProductFallback() {
  return (
    <div className={layout}>
      <div className="aspect-3/4 bg-surface" />
      <p role="status" className="sr-only">
        Loading product
      </p>
    </div>
  );
}
