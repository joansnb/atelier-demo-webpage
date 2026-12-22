"use client";

import Link from "next/link";
import { useRef } from "react";
import { navigation } from "@/lib/sample-data";
import { Icon } from "./icons";

const secondaryLinks = [
  { label: "Account", href: "/account" },
  { label: "Services", href: "/services/appointments" },
  { label: "Stores", href: "/stores" },
  { label: "Contact", href: "/help/contact" },
];

export function MenuPanel() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 text-xs font-bold uppercase"
      >
        <Icon name="menu" />
        <span className="max-lg:sr-only">Menu</span>
      </button>

      <dialog
        ref={dialog}
        aria-label="Menu"
        className="side-panel"
        onClick={(event) => {
          // The content covers the panel, so this only fires on the backdrop.
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="min-h-full px-8 pt-20 pb-12 sm:px-20">
          <button
            type="button"
            aria-label="Close menu"
            onClick={close}
            className="absolute top-4 right-4 flex size-12 cursor-pointer items-center justify-center rounded-full bg-black text-white"
          >
            <Icon name="close" />
          </button>
          <nav aria-label="All categories">
            <ul className="space-y-2">
              {navigation.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    prefetch={false}
                    onClick={close}
                    className="inline-block py-1.5 text-xl font-medium tracking-tight underline-offset-4 hover:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-10 space-y-1 border-t border-line pt-8">
              {secondaryLinks.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    prefetch={false}
                    onClick={close}
                    className="inline-block py-2 text-sm underline-offset-4 hover:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </dialog>
    </>
  );
}
