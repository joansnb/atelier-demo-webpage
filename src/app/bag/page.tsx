import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BagLineItem } from "@/components/bag/bag-line-item";
import { NewArrivals } from "@/components/home/new-arrivals";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { getBag } from "@/lib/bag";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "Shopping bag | Atelier",
  robots: { index: false },
};

const layout =
  "mt-8 grid gap-x-16 gap-y-10 px-gutter pb-16 lg:grid-cols-[minmax(0,1fr)_22rem] lg:pb-24";

export default function BagPage() {
  return (
    <>
      <Header />
      <main className="flex-1 pt-10 lg:pt-16">
        {/* Receives focus after a line is removed. */}
        <h1
          id="bag-title"
          tabIndex={-1}
          className="section-title mx-gutter w-fit"
        >
          Shopping bag
        </h1>
        <Suspense fallback={<BagFallback />}>
          <BagContents />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function BagContents() {
  const { lines, count, subtotalCents } = await getBag();
  const items = `${count} ${count === 1 ? "item" : "items"}`;

  return (
    <>
      {/* Always present, so screen readers announce each change. */}
      <p role="status" className="sr-only">
        {lines.length > 0
          ? `${items}, subtotal ${formatPrice(subtotalCents)}`
          : "Your bag is empty."}
      </p>
      {lines.length > 0 ? (
        <div className={`group ${layout}`}>
          <ul className="border-t border-line">
            {lines.map((line) => (
              <BagLineItem key={line.product.id} line={line} />
            ))}
          </ul>
          <section
            aria-labelledby="summary-title"
            className="lg:sticky lg:top-header lg:self-start lg:pt-6"
          >
            <h2 id="summary-title" className="text-base font-medium">
              Summary
            </h2>
            {/* Fades while a change is saved, because the totals are old. */}
            <dl className="mt-3 border-t border-line text-sm tabular-nums transition-opacity duration-200 group-has-data-pending:opacity-40">
              <div className="flex justify-between gap-6 border-b border-line py-3">
                <dt className="text-muted">Items</dt>
                <dd>{count}</dd>
              </div>
              <div className="flex justify-between gap-6 border-b border-line py-3 text-base font-medium">
                <dt>Subtotal</dt>
                <dd>{formatPrice(subtotalCents)}</dd>
              </div>
            </dl>
            <p className="mt-3 text-sm text-muted">
              Checkout isn&apos;t open yet. Pieces in your bag aren&apos;t
              reserved.
            </p>
            <Link
              href="/collections/new-in"
              className="text-link mt-3 inline-block py-3 text-sm font-medium"
            >
              Continue shopping
            </Link>
          </section>
        </div>
      ) : (
        <>
          <p className="mt-2 px-gutter text-base text-muted">
            Your bag is empty. Pieces you add will wait here for 30 days.
          </p>
          <NewArrivals />
        </>
      )}
    </>
  );
}

/** Same outline as one line and the summary. */
function BagFallback() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading your bag
      </p>
      <div aria-hidden="true" className={layout}>
        <div className="border-t border-line">
          <div className="border-b border-line py-6">
            <div className="aspect-3/4 w-24 bg-line/50 sm:w-32" />
          </div>
        </div>
        <div className="lg:pt-6">
          <p className="text-base font-medium">Summary</p>
          <div className="mt-3 border-t border-line text-sm">
            <p className="border-b border-line py-3 text-muted">Items</p>
            <p className="border-b border-line py-3 text-base font-medium">
              Subtotal
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
