import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountLink } from "@/components/account/account-link";
import { KeepSession } from "@/components/account/keep-session";
import { SignOutButton } from "@/components/account/sign-out-button";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { robots: { index: false } };

/** Shared frame only. Each page must call requireUser itself. */
export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <>
      <Header />
      <main className="grid flex-1 content-start gap-x-12 gap-y-6 px-gutter pt-6 pb-16 md:grid-cols-[10rem_minmax(0,1fr)] md:pt-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:pt-16 lg:pb-24">
        <nav aria-label="Account" className="max-md:border-b max-md:border-line">
          {/* Lines up the first link with the page title on wide screens. */}
          <ul className="flex flex-wrap gap-x-6 md:-mt-1.5 md:flex-col">
            <li>
              <AccountLink href="/account" label="Overview" />
            </li>
            <li>
              <AccountLink href="/account/orders" label="Orders" section />
            </li>
            <li>
              <AccountLink href="/account/details" label="Details" />
            </li>
            <Suspense>
              <AdminItem />
            </Suspense>
            <li>
              <SignOutButton />
            </li>
          </ul>
        </nav>
        <div className="min-h-80 max-w-xl">{children}</div>
      </main>
      <Footer />
      <KeepSession />
    </>
  );
}

/** Only a shortcut: /admin checks the role itself. */
async function AdminItem() {
  const session = await getSession();
  if (session?.user.role !== "admin") return null;
  return (
    <li>
      <AccountLink href="/admin" label="Admin" />
    </li>
  );
}
