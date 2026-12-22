import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BagLineItem } from "@/components/bag/bag-line-item";
import { CheckoutControls } from "@/components/checkout/checkout-controls";
import {
  OrderTotals,
  OrderTotalsFallback,
} from "@/components/checkout/order-totals";
import { PaymentNotice } from "@/components/checkout/payment-notice";
import { NewArrivals } from "@/components/home/new-arrivals";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { getBag } from "@/lib/bag";
import { getOpenOrder, isPlaced } from "@/lib/checkout";
import { formatPrice } from "@/lib/format";

type Props = PageProps<"/bag">;

export const metadata: Metadata = {
  title: "Shopping bag | Atelier",
  robots: { index: false },
};

const layout =
  "mt-8 grid gap-x-16 gap-y-10 px-gutter pb-16 lg:grid-cols-[minmax(0,1fr)_22rem] lg:pb-24";

export default function BagPage({ searchParams }: Props) {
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
          <BagContents searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function BagContents({ searchParams }: Pick<Props, "searchParams">) {
  const { payment } = await searchParams;
  const { lines, count, subtotalCents } = await getBag();
  const openOrder = await getOpenOrder();
  const unfinished = openOrder?.paymentStatus === "pending";
  const placed = openOrder !== null && isPlaced(openOrder);
  const items = `${count} ${count === 1 ? "item" : "items"}`;

  return (
    <>
      {/* Always present, so screen readers announce each change. */}
      <p role="status" className="sr-only">
        {lines.length > 0
          ? `${items}, total ${formatPrice(subtotalCents)}`
          : "Your bag is empty."}
      </p>
      {placed ? (
        <PlacedOrder />
      ) : (
        <PaymentNotice result={payment} openOrder={openOrder} />
      )}
      {lines.length > 0 ? (
        <div className={`group ${layout}`}>
          {/* Fades during checkout, when it's too late to change the bag. */}
          <ul className="self-start border-t border-line transition-opacity duration-200 group-has-data-busy:pointer-events-none group-has-data-busy:opacity-40">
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
              <OrderTotals count={count} subtotalCents={subtotalCents} />
            </dl>
            {!placed && (
              <>
                <div className="mt-6">
                  <CheckoutControls
                    disabled={count === 0}
                    unfinished={unfinished}
                  />
                </div>
                <p className="mt-4 text-sm text-muted">
                  You&apos;ll add your address and pay on Stripe&apos;s secure
                  page. We ship to Spain only, and hold your pieces for 30
                  minutes once you check out.
                </p>
              </>
            )}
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
          {unfinished && (
            <div className="mt-6 max-w-md px-gutter">
              <CheckoutControls disabled unfinished />
            </div>
          )}
          <NewArrivals />
        </>
      )}
    </>
  );
}

/** For customers who paid, but closed the tab before seeing their order. */
function PlacedOrder() {
  return (
    <div className="mt-6 px-gutter">
      <p className="text-base font-medium">Your last order went through.</p>
      <p className="mt-1 text-sm text-muted">
        See it first, and we&apos;ll take those pieces out of your bag.
      </p>
      {/* A route that updates the bag, so it needs a full page load. */}
      <a href="/checkout/return" className="button button-black mt-4">
        View your order
      </a>
    </div>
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
          <div className="flex gap-4 border-b border-line py-6 sm:gap-6">
            <div className="aspect-3/4 w-24 bg-line/50 sm:w-32" />
            <div className="flex-1">
              <div className="h-4 w-2/5 bg-line/50" />
              <div className="mt-2 h-4 w-1/4 bg-line/50" />
            </div>
          </div>
        </div>
        <div className="lg:pt-6">
          <p className="text-base font-medium">Summary</p>
          <div className="mt-3 border-t border-line text-sm">
            <OrderTotalsFallback />
          </div>
          <div className="mt-6 h-12 bg-line/50" />
        </div>
      </div>
    </>
  );
}
