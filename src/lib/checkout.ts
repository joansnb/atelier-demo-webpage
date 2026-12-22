import { removeBought } from "@/lib/bag";
import {
  clearOrderCookie,
  readOrderCookie,
  saveOrderCookie,
} from "@/lib/order-cookie";
import {
  cancelOrder,
  getOrder,
  getOrderItems,
  syncOrder,
} from "@/lib/orders";

// Server-only. Connects this browser's cookies to its order. An order is "open"
// until the browser has seen its result and its pieces have left the bag.

type Order = NonNullable<Awaited<ReturnType<typeof getOrder>>>;

/** Paid, or a bank payment is on its way. */
export const isPlaced = (order: Order) =>
  order.paymentStatus === "paid" || order.paymentStatus === "processing";

export async function getOpenOrder() {
  const saved = await readOrderCookie();
  return saved && !saved.settled ? getOrder(saved.id) : null;
}

/**
 * Cancels the open order, if there is one, and returns its stock. Returns true
 * if the customer had already paid, so nothing was cancelled.
 */
export async function cancelOpenOrder() {
  const open = await getOpenOrder();
  if (!open) return false;
  const order = await cancelOrder(open);
  if (isPlaced(order)) return true;
  await clearOrderCookie();
  return false;
}

/**
 * Checks the open order with Stripe. If it was placed, its pieces leave the
 * bag, once.
 */
export async function settleOpenOrder(): Promise<
  "placed" | "unfinished" | "expired" | "none"
> {
  const saved = await readOrderCookie();
  if (!saved) return "none";
  if (saved.settled) return "placed";

  const found = await getOrder(saved.id);
  const order = found && (await syncOrder(found));
  if (!order) return "none";
  if (order.paymentStatus === "pending") return "unfinished";
  if (!isPlaced(order)) {
    await clearOrderCookie();
    return "expired";
  }

  await removeBought(await getOrderItems(order.id));
  await saveOrderCookie({ id: order.id, settled: true });
  return "placed";
}
