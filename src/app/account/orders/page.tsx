import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { paymentStatus } from "@/components/account/payment-status";
import { formatOrderDate, formatPrice } from "@/lib/format";
import { getCustomerOrders } from "@/lib/orders";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Your orders | Atelier",
};

export default function OrdersPage() {
  return (
    <>
      <h1 className="section-title">Your orders</h1>
      <Suspense fallback={<OrdersFallback />}>
        <Orders />
      </Suspense>
    </>
  );
}

async function Orders() {
  const user = await requireUser("/account/orders");
  const orders = await getCustomerOrders(user.id);

  if (orders.length === 0) {
    return (
      <>
        <p className="mt-2 text-base text-muted">
          You have no orders yet. Orders you place while signed in appear here.
        </p>
        <Link href="/collections/new-in" className="button button-black mt-8">
          Shop new arrivals
        </Link>
      </>
    );
  }

  return (
    <ul className="mt-8 border-t border-line text-sm">
      {orders.map((order) => (
        <li key={order.id} className="border-b border-line">
          <Link
            href={`/account/orders/${order.id}`}
            className="group flex justify-between gap-6 py-4"
          >
            <span className="min-w-0">
              <span className="block font-medium">
                {formatOrderDate(order.createdAt)}
              </span>{" "}
              <span className="mt-1 block text-muted">
                {paymentStatus[order.paymentStatus].label}
              </span>
            </span>{" "}
            <span className="shrink-0 text-right">
              <span className="block font-medium tabular-nums">
                {formatPrice(order.totalCents)}
              </span>{" "}
              <span className="mt-1 block underline decoration-1 underline-offset-4 group-hover:decoration-2">
                View order
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Same outline as two orders. */
function OrdersFallback() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading your orders
      </p>
      <div aria-hidden="true" className="mt-8 border-t border-line">
        {[1, 2].map((row) => (
          <div key={row} className="border-b border-line py-4">
            <div className="h-11 w-40 bg-line/50" />
          </div>
        ))}
      </div>
    </>
  );
}
