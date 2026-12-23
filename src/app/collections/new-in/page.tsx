import type { Metadata } from "next";
import { Collection } from "@/components/collection";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { getNewArrivals } from "@/lib/catalog";

const MAX_PRODUCTS = 24;

export const metadata: Metadata = {
  title: "New arrivals | Atelier",
  description:
    "The latest pieces from Atelier: outerwear, leather goods, shoes and jewelry.",
};

export default async function NewInPage() {
  const products = await getNewArrivals(MAX_PRODUCTS);

  return (
    <>
      <Header />
      <main className="flex-1 pt-10 pb-16 lg:pt-16 lg:pb-24">
        <Collection
          title="New arrivals"
          products={products}
          emptyMessage="New pieces are on their way. Please check back soon."
        />
      </main>
      <Footer />
    </>
  );
}
