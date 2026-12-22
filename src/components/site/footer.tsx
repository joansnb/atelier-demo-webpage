import Link from "next/link";
import { footerColumns } from "@/lib/sample-data";

export function Footer() {
  return (
    <footer className="overflow-hidden bg-black px-gutter pt-16 pb-8 text-white lg:pt-24">
      <nav
        aria-label="Footer"
        className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4"
      >
        {footerColumns.map(({ title, links }) => (
          <div key={title}>
            <h2 className="text-sm text-neutral-400">{title}</h2>
            <ul className="mt-4">
              {links.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    prefetch={false}
                    className="inline-block py-2 text-sm underline-offset-4 hover:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <p
        aria-hidden="true"
        className="mt-16 text-center font-logo text-[30vw] leading-[0.95] tracking-tight select-none lg:mt-24"
      >
        atelier
      </p>
      <p className="mt-8 text-xs text-neutral-400">
        Atelier. Sample storefront with photography from Unsplash.
      </p>
    </footer>
  );
}
