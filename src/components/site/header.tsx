"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { BagCount } from "@/components/bag/bag-count";
import { navigation } from "@/lib/sample-data";
import { Icon } from "./icons";
import { MenuPanel } from "./menu-panel";

const SCROLL_THRESHOLD = 48;

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

const actions = [
  { icon: "search", label: "Search", href: "/search" },
  { icon: "account", label: "Account", href: "/account" },
  { icon: "bag", label: "Shopping bag", href: "/bag" },
] as const;

/**
 * With `overlay`, the header sits on top of the section that follows it and
 * stays transparent until the page is scrolled.
 */
export function Header({ overlay = false }: { overlay?: boolean }) {
  const scrolled = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > SCROLL_THRESHOLD,
    () => false,
  );
  const transparent = overlay && !scrolled;

  return (
    <>
      <p className="flex h-10 items-center justify-center bg-black px-4 text-center text-xs text-white">
        Complimentary shipping on every order
      </p>
      <header
        className={`sticky top-0 z-40 h-header transition-colors duration-300 ${
          overlay ? "-mb-header" : ""
        } ${transparent ? "text-white" : "bg-white text-black"}`}
      >
        <div className="flex h-full items-center justify-between px-gutter lg:grid lg:grid-cols-[1fr_auto_1fr]">
          <nav aria-label="Main" className="max-lg:hidden">
            <ul className="flex gap-7">
              {navigation.slice(0, 4).map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="py-3 text-sm font-medium underline-offset-8 hover:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Link
            href="/"
            aria-label="Atelier home"
            className="font-logo text-3xl leading-none font-medium lg:text-4xl"
          >
            atelier
          </Link>
          <div className="-mr-3 flex items-center justify-end lg:gap-1">
            {actions.map(({ icon, label, href }) => (
              <Link
                key={href}
                href={href}
                className={`relative flex size-11 items-center justify-center ${
                  icon === "account" ? "max-sm:hidden" : ""
                }`}
              >
                <Icon name={icon} />
                <span className="sr-only">{label}</span>
                {icon === "bag" && <BagCount />}
              </Link>
            ))}
            <MenuPanel />
          </div>
        </div>
      </header>
    </>
  );
}
