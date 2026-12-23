import { after } from "next/server";
import { env } from "@/lib/env";
import {
  applySession,
  isEventHandled,
  settleOverdueOrders,
} from "@/lib/orders";
import { stripe } from "@/lib/stripe";

/**
 * Receives Stripe's "thin" events, which only say what changed. The session is
 * always fetched, so late, repeated or out-of-order events do no harm.
 */
export async function POST(request: Request) {
  // The signature covers the exact text, so don't parse it first.
  const payload = await request.text();
  const signature = request.headers.get("stripe-signature") ?? "";

  let event;
  try {
    event = stripe.parseEventNotification(
      payload,
      signature,
      env.STRIPE_WEBHOOK_SECRET,
    );
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  switch (event.type) {
    case "v1.checkout.session.completed":
    case "v1.checkout.session.async_payment_succeeded":
    case "v1.checkout.session.async_payment_failed":
    case "v1.checkout.session.expired":
      break;
    default:
      return new Response("Ignored");
  }

  try {
    if (!(await isEventHandled(event.id))) {
      const session = await stripe.checkout.sessions.retrieve(
        event.related_object.id,
      );
      await applySession(session, { id: event.id, type: event.type });
    }
  } catch (error) {
    console.error(`Couldn't handle Stripe event ${event.id}`, error);
    // Stripe sends the event again later.
    return new Response("Not handled", { status: 500 });
  }

  after(settleOverdueOrders);
  return new Response("OK");
}
