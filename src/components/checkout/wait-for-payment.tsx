"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const SECONDS = 3;
const MAX_CHECKS = 20;

/**
 * Reloads the order from our database every few seconds for a minute, so the
 * page changes by itself once the webhook has confirmed the payment.
 */
export function WaitForPayment() {
  const router = useRouter();
  const [checks, setChecks] = useState(0);
  const waiting = checks < MAX_CHECKS;

  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => {
      router.refresh();
      setChecks(checks + 1);
    }, SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [checks, waiting, router]);

  return (
    <>
      <p role="status" className="mt-4 text-sm font-medium">
        {waiting
          ? "This page updates by itself."
          : "This is taking longer than usual. If you've paid, your order is safe and will be confirmed soon."}
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        {/* A route that asks Stripe directly, so it needs a full page load. */}
        <a href="/checkout/return" className="button button-black">
          Check now
        </a>
        <Link href="/bag" className="text-link py-3 text-sm font-medium">
          I haven&apos;t paid yet
        </Link>
      </div>
    </>
  );
}
