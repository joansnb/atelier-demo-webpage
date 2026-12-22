"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

type AccountLinkProps = {
  href: string;
  label: string;
  /** Also marks the link on the pages below `href`. */
  section?: boolean;
};

/** Account navigation link that marks the page being shown. */
export function AccountLink(props: AccountLinkProps) {
  return (
    // The path isn't known in advance on pages with an id in their URL.
    <Suspense fallback={<NavLink {...props} />}>
      <CurrentLink {...props} />
    </Suspense>
  );
}

function CurrentLink(props: AccountLinkProps) {
  const path = usePathname();
  const inside = props.section && path.startsWith(`${props.href}/`);
  return (
    <NavLink
      {...props}
      current={path === props.href ? "page" : inside ? "true" : undefined}
    />
  );
}

function NavLink({
  href,
  label,
  current,
}: AccountLinkProps & { current?: "page" | "true" }) {
  return (
    <Link
      href={href}
      aria-current={current}
      className="inline-block py-3 text-sm font-medium underline-offset-8 hover:underline aria-[current]:underline"
    >
      {label}
    </Link>
  );
}
