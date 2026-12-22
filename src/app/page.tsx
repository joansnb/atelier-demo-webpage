import { Campaign } from "@/components/home/campaign";
import { CategoryTiles } from "@/components/home/category-tiles";
import { FeaturedCollections } from "@/components/home/featured-collections";
import { Hero } from "@/components/home/hero";
import { NewArrivals } from "@/components/home/new-arrivals";
import { ProductSpotlight } from "@/components/home/product-spotlight";
import { Services } from "@/components/home/services";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";

export default function Home() {
  return (
    <>
      <Header overlay />
      <main>
        <Hero />
        <CategoryTiles />
        <FeaturedCollections />
        <NewArrivals />
        <Campaign />
        <ProductSpotlight />
        <Services />
      </main>
      <Footer />
    </>
  );
}
