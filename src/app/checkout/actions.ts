"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { getBag, keepAvailable } from "@/lib/bag";
import { cancelOpenOrder, settleOpenOrder } from "@/lib/checkout";
import { saveOrderCookie } from "@/lib/order-cookie";
import { settleOverdueOrders, startOrder } from "@/lib/orders";
import { getSession } from "@/lib/session";

// Anyone can call these. They take no arguments: what to buy comes from the bag
// cookie, and prices and stock from the database.

/** Either where to go next, or what to tell the customer on the bag page. */
export type CheckoutResult =
  | { url: string }
  | { message: string; tone?: "problem" | "info" };

const alreadyPaid: CheckoutResult = { url: "/checkout/return" };

export async function checkout(): Promise<CheckoutResult> {
  after(settleOverdueOrders);

  try {
    // First, so that an earlier attempt doesn't hold stock from this one.
    if (await cancelOpenOrder()) return alreadyPaid;

    const { lines, count } = await getBag();
    if (count === 0) {
      refresh();
      return { message: "Nothing in your bag is available right now." };
    }
    if (lines.some((line) => line.quantity < line.wanted)) {
      await keepAvailable(lines);
      return {
        message:
          "Some pieces are no longer available in the quantity you chose. We've updated your bag. Please check it, then continue.",
      };
    }

    const session = await getSession();
    const started = await startOrder(lines, session?.user ?? null);
    if (!started) {
      refresh();
      return {
        message:
          "A piece in your bag has just sold out. Please check your bag, then try again.",
      };
    }
    await saveOrderCookie({ id: started.orderId, settled: false });
    return { url: started.url };
  } catch (error) {
    console.error("Couldn't start checkout", error);
    return {
      message:
        "We couldn't open the payment page. You haven't been charged. Please try again.",
    };
  }
}

/** Takes the pieces of a placed order out of the bag, if they're still in it. */
export async function settleBag() {
  try {
    await settleOpenOrder();
  } catch (error) {
    // The bag page points to the order instead, and tries again from there.
    console.error("Couldn't update the bag after an order", error);
  }
}

export async function cancelCheckout(): Promise<CheckoutResult> {
  try {
    if (await cancelOpenOrder()) return alreadyPaid;
    refresh();
    return {
      message: "Payment cancelled. You haven't been charged.",
      tone: "info",
    };
  } catch (error) {
    console.error("Couldn't cancel checkout", error);
    return { message: "We couldn't cancel the payment. Please try again." };
  }
}
