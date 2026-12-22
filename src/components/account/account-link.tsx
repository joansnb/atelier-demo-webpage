"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type AccountLinkProps = { href: string; label: string };

/** Account navigation link that marks the page being shown. */
export function AccountLink({ href, label }: AccountLinkProps) {
  return (
    <Link
      href={href}
      aria-current={usePathname() === href ? "page" : undefined}
      className="inline-block py-3 text-sm font-medium underline-offset-8 hover:underline aria-[current=page]:underline"
    >
      {label}
    </Link>
  );
}
