import { redirect } from "next/navigation";
import { connection } from "next/server";
import { settleOpenOrder } from "@/lib/checkout";

/**
 * Stripe sends customers here after paying. Arriving proves nothing, so this
 * asks Stripe about the payment. A route and not a page, because pages can't
 * change the bag cookie.
 */
export async function GET() {
  // Outside the try, which would hide from Next.js that this can't be prerendered.
  await connection();

  let result: Awaited<ReturnType<typeof settleOpenOrder>>;
  try {
    result = await settleOpenOrder();
  } catch (error) {
    console.error("Couldn't confirm the payment", error);
    // The page says that we are still confirming it. The webhook will settle it.
    result = "placed";
  }
  if (result === "placed") redirect("/checkout/complete");
  // The bag explains an unfinished payment itself.
  redirect(result === "expired" ? "/bag?payment=expired" : "/bag");
}
