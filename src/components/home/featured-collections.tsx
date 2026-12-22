import Link from "next/link";
import { PhotoFill } from "@/components/photo-fill";
import { collections } from "@/lib/sample-data";

export function FeaturedCollections() {
  return (
    <section aria-label="Featured collections" className="grid md:grid-cols-2">
      {collections.map(({ name, description, href, photo }) => (
        <Link
          key={href}
          href={href}
          prefetch={false}
          className="group relative flex aspect-4/5 items-end overflow-hidden text-white"
        >
          <PhotoFill
            photo={photo}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-102"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/70 to-transparent"
          />
          <div className="relative p-gutter">
            <h2 className="section-title">{name}</h2>
            <p className="mt-1 text-sm">{description}</p>
            <span className="text-link mt-4 inline-block text-sm font-medium group-hover:decoration-2">
              Discover the collection
            </span>
          </div>
        </Link>
      ))}
    </section>
  );
}
