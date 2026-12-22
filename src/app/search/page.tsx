import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoryTiles } from "@/components/home/category-tiles";
import { NewArrivals } from "@/components/home/new-arrivals";
import { ProductGrid } from "@/components/product-grid";
import { SearchField, SearchForm } from "@/components/search/search-form";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { searchProducts } from "@/lib/catalog";

type Props = PageProps<"/search">;

export const metadata: Metadata = {
  title: "Search | Atelier",
  description: "Search coats, leather goods, shoes and jewelry from Atelier.",
  robots: { index: false },
};

export default function SearchPage({ searchParams }: Props) {
  return (
    <>
      <Header />
      <main className="flex-1 pt-10 lg:pt-16">
        <div className="px-gutter">
          <h1 className="section-title">Search</h1>
          <div className="mt-6">
            <Suspense fallback={<SearchField />}>
              <SearchForm />
            </Suspense>
          </div>
        </div>
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <SearchResults searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function SearchResults({ searchParams }: Pick<Props, "searchParams">) {
  const { q } = await searchParams;
  const query = ((Array.isArray(q) ? q[0] : q) ?? "").trim();
  const products = query ? await searchProducts(query) : [];

  return (
    <>
      {/* Always present, so screen readers announce each new result. */}
      <div role="status" className="px-gutter">
        {query && (
          <p className="mt-10 text-sm wrap-anywhere text-muted">
            {products.length > 0
              ? `${products.length} ${products.length === 1 ? "item" : "items"} for “${query}”`
              : `Nothing matches “${query}”. Check the spelling or try a broader word, such as a color or material.`}
          </p>
        )}
      </div>
      {products.length > 0 ? (
        <div className="pb-16 lg:pb-24">
          <ProductGrid products={products} main />
        </div>
      ) : query ? (
        <NewArrivals />
      ) : (
        <CategoryTiles />
      )}
    </>
  );
}
