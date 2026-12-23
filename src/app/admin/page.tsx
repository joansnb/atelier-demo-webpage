import Link from "next/link";
import { Suspense } from "react";
import { adminMetadata, requireAdmin } from "@/lib/session";

export const generateMetadata = () => adminMetadata("Overview");

const sections = [
  {
    href: "/admin/products",
    title: "Products",
    description: "Pieces, prices and photos",
  },
  {
    href: "/admin/inventory",
    title: "Inventory",
    description: "Units that can still be bought",
  },
  {
    href: "/admin/categories",
    title: "Categories",
    description: "How pieces are grouped in the store",
  },
  {
    href: "/admin/orders",
    title: "Orders",
    description: "What customers have bought",
  },
];

export default function AdminPage() {
  return (
    // Everything is inside, so others learn nothing about this page.
    <Suspense>
      <Overview />
    </Suspense>
  );
}

async function Overview() {
  const user = await requireAdmin("/admin");

  return (
    <>
      <h1 className="section-title">Admin</h1>
      <p className="mt-2 text-base wrap-anywhere text-muted">
        Signed in as {user.email}.
      </p>
      <ul className="mt-8 max-w-xl border-t border-line text-sm">
        {sections.map(({ href, title, description }) => (
          <li key={href} className="border-b border-line">
            <Link href={href} className="group block py-4">
              <span className="block font-medium underline-offset-4 group-hover:underline">
                {title}
              </span>{" "}
              <span className="mt-1 block text-muted">{description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
