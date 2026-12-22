import type { getCustomerOrders } from "@/lib/orders";

type PaymentStatus = Awaited<
  ReturnType<typeof getCustomerOrders>
>[number]["paymentStatus"];

/** How the account pages describe where an order's payment stands. */
export const paymentStatus: Record<
  PaymentStatus,
  { label: string; text: string }
> = {
  paid: {
    label: "Paid",
    text: "Your payment is confirmed.",
  },
  processing: {
    label: "Payment processing",
    text: "Your bank is still processing the payment, which can take a few days. We're holding your pieces until then.",
  },
  pending: {
    label: "Awaiting payment",
    text: "We haven't received your payment yet. Unpaid orders close by themselves after about 30 minutes.",
  },
  failed: {
    label: "Payment failed",
    text: "Your bank declined the payment, so this order wasn't placed.",
  },
  // Also the status after a customer cancels the payment.
  expired: {
    label: "Payment not completed",
    text: "This order wasn't placed, and you haven't been charged.",
  },
};
