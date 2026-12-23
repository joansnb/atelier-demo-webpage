import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { OrderDetails } from "@/components/checkout/order-details";
import { OrderPhotos } from "@/components/checkout/order-photos";
import { OrderTotalsFallback } from "@/components/checkout/order-totals";
import { SettleBag } from "@/components/checkout/settle-bag";
import { WaitForPayment } from "@/components/checkout/wait-for-payment";
import { NewArrivals } from "@/components/home/new-arrivals";
import { RelatedProducts } from "@/components/product/related-products";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { getProduct } from "@/lib/catalog";
import { isPlaced } from "@/lib/checkout";
import { readOrderCookie } from "@/lib/order-cookie";
import { getOrder, getOrderItems } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Your order | Atelier",
  robots: { index: false },
};

type PaymentStatus = NonNullable<
  Awaited<ReturnType<typeof getOrder>>
>["paymentStatus"];

const messages: Record<PaymentStatus, { title: string; text: string }> = {
  paid: {
    title: "Thank you for your order",
    text: "Your payment is confirmed, and your pieces are reserved for you.",
  },
  processing: {
    title: "Your order is almost confirmed",
    text: "Your bank is still processing the payment, which can take a few days. We're holding your pieces until then, and you don't need to do anything.",
  },
  pending: {
    title: "We're confirming your payment",
    text: "This usually takes a few seconds. If you've already paid, please don't pay again.",
  },
  failed: {
    title: "Your payment didn't go through",
    text: "Your bank declined the payment, so this order wasn't placed and we've released your pieces. If they're still available, you can order them again.",
  },
  expired: {
    title: "Your payment didn't go through",
    text: "The payment wasn't completed in time, so this order wasn't placed. You haven't been charged.",
  },
};

const titleClass =
  "text-3xl font-medium tracking-tight text-balance lg:text-4xl";

/** On small screens: message, photos, order. On wide ones, photos on the left. */
const layout = {
  grid: "grid md:grid-cols-2 md:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]",
  message: "px-gutter pt-10 pb-10 md:col-start-2 md:pb-0 lg:px-12 lg:pt-16",
  photos: "md:col-start-1 md:row-span-2 md:row-start-1",
  order: "px-gutter pb-16 md:col-start-2 lg:px-12 lg:pb-24",
};

export default function CompletePage() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <Suspense fallback={<OrderFallback />}>
          <OrderResult />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

/** Shows what our database says. Opening this page never confirms an order. */
async function OrderResult() {
  await connection();
  // The cookie is what makes this order the visitor's own.
  const saved = await readOrderCookie();
  const order = saved && (await getOrder(saved.id));

  if (!order) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-gutter py-24 text-center">
        <h1 className={titleClass}>No recent order</h1>
        <p className="mt-3 max-w-md text-base text-muted">
          We couldn&apos;t find an order from the last day in this browser.
        </p>
        <Link href="/collections/new-in" className="button button-black mt-8">
          Shop new arrivals
        </Link>
      </div>
    );
  }

  const items = await getOrderItems(order.id);
  const status = order.paymentStatus;
  const { title, text } = messages[status];

  if (status === "failed" || status === "expired") {
    return (
      <div className="mx-auto max-w-2xl px-gutter py-10 lg:py-16">
        <h1 className={titleClass}>{title}</h1>
        <p className="mt-3 text-base leading-relaxed text-muted">{text}</p>
        {status === "expired" ? (
          <Link href="/bag" className="button button-black mt-8">
            View bag
          </Link>
        ) : (
          <Link href="/collections/new-in" className="button button-black mt-8">
            Continue shopping
          </Link>
        )}
        <OrderDetails order={order} items={items} />
      </div>
    );
  }

  const placed = isPlaced(order);
  // Pieces that have since left the catalog have no photo.
  const photos = items.flatMap((item) => (item.photos ? [item.photos[0]] : []));

  return (
    <>
      {/* Announces the change when a pending payment is confirmed. */}
      <p role="status" className="sr-only">
        {title}
      </p>
      <div className={photos.length > 0 ? layout.grid : "mx-auto max-w-2xl"}>
        <div className={layout.message}>
          <h1 className={titleClass}>{title}</h1>
          <p className="mt-3 max-w-md text-base leading-relaxed text-pretty text-muted">
            {text}
          </p>
          {status === "pending" && <WaitForPayment />}
        </div>
        {photos.length > 0 && (
          <div className={layout.photos}>
            <OrderPhotos photos={photos} />
          </div>
        )}
        <div className={layout.order}>
          <OrderDetails order={order} items={items} />
          {placed && (
            <>
              <KeepOrder orderId={order.id} hasAccount={order.userId !== null} />
              <Link
                href="/collections/new-in"
                className="button button-black mt-8 w-full"
              >
                Continue shopping
              </Link>
            </>
          )}
        </div>
      </div>
      {placed && !saved.settled && <SettleBag />}
      {placed && (
        <MoreToSee
          ordered={items.flatMap((item) => (item.slug ? [item.slug] : []))}
        />
      )}
    </>
  );
}

/** How to find the order again, because we don't send emails yet. */
function KeepOrder({
  orderId,
  hasAccount,
}: {
  orderId: string;
  hasAccount: boolean;
}) {
  return (
    <p className="mt-6 text-sm leading-relaxed text-muted">
      {hasAccount ? (
        <>
          We don&apos;t send emails yet, but this order is saved{" "}
          <Link
            href={`/account/orders/${orderId}`}
            className="text-link font-medium text-black"
          >
            in your account
          </Link>
          .
        </>
      ) : (
        "We don't send emails yet, so please keep your order reference. This page stays available in this browser for a day."
      )}
    </p>
  );
}

/** Pieces that go with the first one ordered, or new ones if it's gone. */
async function MoreToSee({ ordered }: { ordered: string[] }) {
  const product = ordered.length > 0 ? await getProduct(ordered[0]) : null;
  return product ? (
    <RelatedProducts product={product} exclude={ordered} />
  ) : (
    <NewArrivals />
  );
}

/** Same outline as an order with one piece. */
function OrderFallback() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading your order
      </p>
      <div aria-hidden="true" className={layout.grid}>
        <div className={layout.message}>
          <div className="h-9 w-72 max-w-full bg-line/50 lg:h-10" />
          <div className="mt-3 h-6 w-96 max-w-full bg-line/50" />
        </div>
        <div className={layout.photos}>
          <div className="aspect-4/5 bg-surface md:aspect-auto md:h-[calc(100svh-4.5rem)] md:min-h-[34rem]" />
        </div>
        <div className={layout.order}>
          <p className="mt-10 text-base font-medium">Your pieces</p>
          <div className="mt-3 border-y border-line py-6">
            <div className="aspect-3/4 w-24 bg-line/50" />
          </div>
          <p className="mt-10 text-base font-medium">Summary</p>
          <div className="mt-3 border-t border-line text-sm">
            <OrderTotalsFallback />
          </div>
        </div>
      </div>
    </>
  );
}
