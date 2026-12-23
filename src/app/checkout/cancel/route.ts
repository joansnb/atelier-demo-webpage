import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cancelOpenOrder } from "@/lib/checkout";

/**
 * Stripe's back link leads here. It can only cancel the unpaid order in the
 * visitor's own cookie.
 */
export async function GET() {
  // Outside the try, which would hide from Next.js that this can't be prerendered.
  await connection();

  let target = "/bag?payment=cancelled";
  try {
    if (await cancelOpenOrder()) target = "/checkout/return";
  } catch (error) {
    // The bag still offers to cancel, and the payment page expires by itself.
    console.error("Couldn't cancel checkout", error);
    target = "/bag?payment=not-cancelled";
  }
  redirect(target);
}
