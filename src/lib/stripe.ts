import Stripe from "stripe";
import { env } from "@/lib/env";

/** Server-only. Uses the API version that the installed SDK is pinned to. */
export const stripe = new Stripe(env.STRIPE_SECRET_KEY, { timeout: 20_000 });
