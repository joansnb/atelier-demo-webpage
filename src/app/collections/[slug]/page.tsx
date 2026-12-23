import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Collection } from "@/components/collection";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import {
  getCategory,
  getCategoryProducts,
  getCategorySlugs,
} from "@/lib/catalog";

type Props = PageProps<"/collections/[slug]">;

/** Finishes unknown slugs before responding, so they return a real 404. */
export const ensureStatic = "navigation";

/** The build fails if this is empty, so seed the database first. */
export function generateStaticParams() {
  return getCategorySlugs();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategory((await params).slug);
  if (!category) return {};
  return {
    title: `${category.name} | Atelier`,
    description: `Explore the ${category.name} collection from Atelier.`,
  };
}

export default function CategoryPage({ params }: Props) {
  return (
    <>
      <Header />
      <main className="flex-1 pt-10 pb-16 lg:pt-16 lg:pb-24">
        {/* Keeps the slug out of the shell that all category links prefetch. */}
        <Suspense fallback={<CategoryFallback />}>
          <CategoryContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function CategoryContent({ params }: Pick<Props, "params">) {
  const category = await getCategory((await params).slug);
  if (!category) notFound();

  const products = await getCategoryProducts(category.id);

  return (
    <Collection
      title={category.name}
      products={products}
      emptyMessage="There is nothing here at the moment. Please check back soon."
    />
  );
}

function CategoryFallback() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading collection
      </p>
      {/* Same height as the title, so the grid doesn't move when it loads. */}
      <div className="h-8" />
      <div className="mt-8 grid grid-cols-2 gap-px lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="aspect-3/4 bg-surface" />
        ))}
      </div>
    </>
  );
}
