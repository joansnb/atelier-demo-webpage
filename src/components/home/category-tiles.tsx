import Link from "next/link";
import { PhotoFill } from "@/components/photo-fill";
import { getCategoryTiles } from "@/lib/catalog";

export async function CategoryTiles() {
  const categories = await getCategoryTiles();

  return (
    <section aria-labelledby="categories-title" className="py-16 lg:py-24">
      <h2 id="categories-title" className="section-title px-gutter text-center">
        Shop by category
      </h2>
      <ul className="mt-8 grid grid-cols-2 gap-px lg:mt-12 lg:grid-cols-4">
        {categories.map(({ slug, name, photo }) => (
          <li key={slug}>
            <Link href={`/collections/${slug}`} prefetch={false} className="group block">
              <div className="relative aspect-square overflow-hidden bg-surface">
                <PhotoFill
                  photo={photo}
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-cover mix-blend-multiply transition-transform duration-500 group-hover:scale-103"
                />
              </div>
              <h3 className="py-4 text-center text-sm font-medium underline-offset-4 group-hover:underline">
                {name}
              </h3>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
