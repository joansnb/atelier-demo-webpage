import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { paymentStatus } from "@/components/account/payment-status";
import { OrderDetails } from "@/components/checkout/order-details";
import { getCustomerOrder, getOrderItems } from "@/lib/orders";
import { requireUser } from "@/lib/session";

type Props = PageProps<"/account/orders/[id]">;

export const metadata: Metadata = {
  title: "Order details | Atelier",
};

export default function OrderPage({ params }: Props) {
  return (
    <>
      <Link
        href="/account/orders"
        className="text-link inline-block py-1 text-sm font-medium"
      >
        All orders
      </Link>
      <h1 className="section-title mt-4">Order details</h1>
      <Suspense fallback={<OrderFallback />}>
        <Order params={params} />
      </Suspense>
    </>
  );
}

async function Order({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const user = await requireUser(`/account/orders/${id}`);
  // Someone else's order gets the same page as one that doesn't exist.
  const order = await getCustomerOrder(id, user.id);
  if (!order) notFound();

  const { label, text } = paymentStatus[order.paymentStatus];

  return (
    <>
      <p className="mt-2 text-base font-medium">{label}</p>
      <p className="text-base text-muted">{text}</p>
      <OrderDetails
        order={order}
        items={await getOrderItems(order.id)}
        stacked
      />
    </>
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
        <div className="mt-2 h-12 w-64 max-w-full bg-line/50" />
        <p className="mt-10 text-base font-medium">Your pieces</p>
        <div className="mt-3 border-y border-line py-6">
          <div className="aspect-3/4 w-24 bg-line/50" />
        </div>
      </div>
    </>
  );
}
