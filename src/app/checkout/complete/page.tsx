import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { OrderDetails, orderLayout } from "@/components/checkout/order-details";
import { OrderTotalsFallback } from "@/components/checkout/order-totals";
import { SettleBag } from "@/components/checkout/settle-bag";
import { WaitForPayment } from "@/components/checkout/wait-for-payment";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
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
    text: "Your payment is confirmed. We don't send emails yet, so please keep your order reference. This page stays available in this browser for a day.",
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

export default function CompletePage() {
  return (
    <>
      <Header />
      <main className="flex-1 px-gutter py-10 lg:py-16">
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
      <>
        <h1 className="section-title">No recent order</h1>
        <p className="mt-2 max-w-xl text-base text-muted">
          We couldn&apos;t find an order from the last day in this browser.
        </p>
        <ShopLink>Shop new arrivals</ShopLink>
      </>
    );
  }

  const status = order.paymentStatus;
  const { title, text } = messages[status];

  return (
    <>
      {/* Announces the change when a pending payment is confirmed. */}
      <p role="status" className="sr-only">
        {title}
      </p>
      <h1 className="section-title">{title}</h1>
      <p className="mt-2 max-w-xl text-base text-muted">{text}</p>
      {status === "pending" && <WaitForPayment />}
      {status === "expired" && (
        <Link href="/bag" className="button button-black mt-8">
          View bag
        </Link>
      )}
      {isPlaced(order) && !saved.settled && <SettleBag />}
      <OrderDetails order={order} items={await getOrderItems(order.id)} />
      {status !== "pending" && status !== "expired" && (
        <ShopLink>Continue shopping</ShopLink>
      )}
    </>
  );
}

function ShopLink({ children }: { children: string }) {
  return (
    <Link href="/collections/new-in" className="button button-black mt-10">
      {children}
    </Link>
  );
}

/** Same outline as an order with one piece. */
function OrderFallback() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading your order
      </p>
      <div aria-hidden="true">
        <div className="h-8 w-64 max-w-full bg-line/50" />
        <div className="mt-2 h-6 w-96 max-w-full bg-line/50" />
        <div className={orderLayout}>
          <div>
            <p className="text-base font-medium">Your pieces</p>
            <div className="mt-3 border-y border-line py-6">
              <div className="aspect-3/4 w-24 bg-line/50" />
            </div>
          </div>
          <div>
            <p className="text-base font-medium">Summary</p>
            <div className="mt-3 border-t border-line text-sm">
              <OrderTotalsFallback />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
