"use client";

import { useOptimistic, useState, useTransition } from "react";
import {
  removeFromBag,
  setBagQuantity,
  type BagResult,
} from "@/app/bag/actions";
import { Icon } from "@/components/site/icons";
import { refreshBagCount } from "./bag-count";

type BagLineControlsProps = {
  productId: number;
  name: string;
  /** 0 when the product is sold out. */
  quantity: number;
  stock: number;
  /** The line already says how many are left. */
  hideLimit: boolean;
};

const stepClass =
  "flex size-11 cursor-pointer items-center justify-center text-base transition-colors duration-200 hover:bg-black hover:text-white aria-disabled:pointer-events-none aria-disabled:text-muted aria-disabled:opacity-50";

/**
 * Sets `data-pending` while a change is saved and `data-removing` while the
 * line is removed, so the page and the line around it can fade.
 */
export function BagLineControls({
  productId,
  name,
  quantity,
  stock,
  hideLimit,
}: BagLineControlsProps) {
  // These change at once. The server's answer replaces them.
  const [shown, setShown] = useOptimistic(quantity);
  const [removing, setRemoving] = useOptimistic(false);
  const [pending, startTransition] = useTransition();
  const [problem, setProblem] = useState("");

  function run(showChange: () => void, action: () => Promise<BagResult>) {
    setProblem("");
    startTransition(async () => {
      showChange();
      try {
        const { message } = await action();
        setProblem(message);
        void refreshBagCount();
      } catch {
        setProblem("We couldn't update your bag. Please try again.");
      }
    });
  }

  function change(next: number) {
    if (removing || next < 1 || next > stock) return;
    run(
      () => setShown(next),
      () => setBagQuantity(productId, next),
    );
  }

  function remove() {
    if (removing) return;
    run(
      () => setRemoving(true),
      async () => {
        const result = await removeFromBag(productId);
        // This button is about to disappear, so give focus a place to go.
        if (result.ok) document.getElementById("bag-title")?.focus();
        return result;
      },
    );
  }

  return (
    <div
      data-pending={pending || undefined}
      data-removing={removing || undefined}
    >
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        {stock > 0 && (
          <div
            role="group"
            aria-label={`Quantity of ${name}`}
            className="flex items-center border border-line"
          >
            <button
              type="button"
              aria-label="Decrease quantity"
              aria-disabled={shown <= 1}
              onClick={() => change(shown - 1)}
              className={stepClass}
            >
              <span aria-hidden="true">−</span>
            </button>
            <span className="min-w-8 text-center tabular-nums">{shown}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              aria-disabled={shown >= stock}
              onClick={() => change(shown + 1)}
              className={stepClass}
            >
              <span aria-hidden="true">+</span>
            </button>
          </div>
        )}
        <button
          type="button"
          aria-label={`Remove ${name}`}
          aria-disabled={removing}
          onClick={remove}
          className="text-link cursor-pointer py-3 aria-disabled:cursor-default"
        >
          {removing ? "Removing…" : "Remove"}
        </button>
      </div>
      <div role="status" className="mt-2 empty:hidden">
        {problem ? (
          <p className="flex gap-2 font-medium">
            <Icon name="alert" />
            {problem}
          </p>
        ) : (
          !pending &&
          !hideLimit &&
          stock > 0 &&
          shown >= stock && (
            <p className="text-muted">Only {stock} available.</p>
          )
        )}
      </div>
    </div>
  );
}
