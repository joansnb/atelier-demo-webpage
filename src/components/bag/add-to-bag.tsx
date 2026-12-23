"use client";

import Link from "next/link";
import { useLayoutEffect, useState, useTransition } from "react";
import { addToBag, type BagResult } from "@/app/bag/actions";
import { refreshBagCount } from "./bag-count";

type AddToBagProps = {
  productId: number;
  /** From the cached page. The server checks the current stock on each add. */
  soldOut: boolean;
};

export function AddToBag({ productId, soldOut }: AddToBagProps) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<BagResult>();

  // Next.js keeps this page alive after leaving it. Start clean next time.
  useLayoutEffect(() => () => setResult(undefined), []);

  if (soldOut) {
    return (
      <button
        type="button"
        disabled
        className="button w-full max-w-md border-line text-muted"
      >
        Sold out
      </button>
    );
  }

  function add() {
    if (pending) return;
    setResult(undefined);
    startTransition(async () => {
      const next = await addToBag(productId).catch(() => ({
        ok: false,
        message: "We couldn't add this to your bag. Please try again.",
      }));
      void refreshBagCount();
      // React needs this again after an await. It shows the message and
      // resets the button together.
      startTransition(() => setResult(next));
    });
  }

  return (
    <div className="max-w-md">
      <button
        type="button"
        aria-disabled={pending}
        onClick={add}
        className="button button-black w-full cursor-pointer aria-disabled:pointer-events-none aria-disabled:opacity-60"
      >
        {pending ? "Adding…" : "Add to bag"}
      </button>
      {/* Keeps its height, so the text below doesn't jump. */}
      <p role="status" className="mt-3 min-h-5 text-sm font-medium">
        {result && (
          <>
            {result.message}{" "}
            <Link href="/bag" className="text-link">
              View bag
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
