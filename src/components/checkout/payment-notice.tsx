import { FormAlert } from "@/components/account/form-alert";
import type { getOpenOrder } from "@/lib/checkout";
import { minutesHeld } from "@/lib/orders";
import { ForgetPaymentResult } from "./forget-payment-result";

const expired =
  "Your payment wasn't completed in time, so we're no longer holding your pieces. You haven't been charged, and you can check out again.";

type PaymentNoticeProps = {
  /** From the URL, where the checkout routes put how the visit to Stripe ended. */
  result: string | string[] | undefined;
  openOrder: Awaited<ReturnType<typeof getOpenOrder>>;
};

/** Explains, above the bag, a payment that was cancelled or not finished. */
export function PaymentNotice({ result, openOrder }: PaymentNoticeProps) {
  const notice = noticeFor(result, openOrder);
  if (!notice) return null;
  return (
    <div className="mt-6 max-w-2xl px-gutter">
      <FormAlert tone={notice.tone}>{notice.text}</FormAlert>
      {result && <ForgetPaymentResult />}
    </div>
  );
}

function noticeFor(
  result: PaymentNoticeProps["result"],
  openOrder: PaymentNoticeProps["openOrder"],
): { tone: "problem" | "info"; text: string } | null {
  // What the database says comes before what the URL says.
  if (openOrder?.paymentStatus === "pending") {
    if (result === "not-cancelled") {
      return {
        tone: "problem",
        text: "We couldn't cancel your payment just now. Try again below, or leave it and it will expire by itself.",
      };
    }
    const left = minutesHeld(openOrder);
    if (left === 0) return { tone: "problem", text: expired };
    return {
      tone: "problem",
      text: `Your payment isn't finished. We're holding your pieces for ${left} more ${left === 1 ? "minute" : "minutes"}.`,
    };
  }
  if (openOrder?.paymentStatus === "expired" || result === "expired") {
    return { tone: "problem", text: expired };
  }
  if (result === "cancelled" && !openOrder) {
    return {
      tone: "info",
      text: "Payment cancelled. You haven't been charged, and your bag is as you left it.",
    };
  }
  return null;
}
