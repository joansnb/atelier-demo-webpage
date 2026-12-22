import Link from "next/link";
import { PhotoFill } from "@/components/photo-fill";
import { services } from "@/lib/sample-data";

export function Services() {
  return (
    <section
      aria-labelledby="services-title"
      className="px-gutter py-16 lg:py-24"
    >
      <h2 id="services-title" className="section-title text-center">
        At your service
      </h2>
      <ul className="mt-8 grid gap-x-8 gap-y-12 md:grid-cols-3 lg:mt-12">
        {services.map(({ title, description, link, photo }) => (
          <li key={title} className="text-center">
            <div className="relative aspect-4/3 overflow-hidden bg-surface md:aspect-square">
              <PhotoFill
                photo={photo}
                sizes="(min-width: 768px) 33vw, 100vw"
              />
            </div>
            <h3 className="mt-5 text-base font-medium">{title}</h3>
            <p className="mt-1 text-sm text-muted">{description}</p>
            <Link
              href={link.href}
              prefetch={false}
              className="text-link mt-3 inline-block py-1 text-sm font-medium"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
