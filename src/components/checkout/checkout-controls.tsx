"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  cancelCheckout,
  checkout,
  type CheckoutResult,
} from "@/app/checkout/actions";
import { FormAlert } from "@/components/account/form-alert";
import { refreshBagCount } from "@/components/bag/bag-count";

type CheckoutControlsProps = {
  /** Nothing in the bag can be bought. */
  disabled: boolean;
  /** An earlier payment was started and not finished. */
  unfinished: boolean;
};

type Step = "reserving" | "leaving" | "cancelling";

const stepText: Record<Step, string> = {
  reserving: "Reserving your pieces…",
  leaving: "Opening secure payment…",
  cancelling: "Cancelling…",
};

/** Sets `data-busy` while it works, so the page can fade the bag's lines. */
export function CheckoutControls({
  disabled,
  unfinished,
}: CheckoutControlsProps) {
  const [, startTransition] = useTransition();
  const [step, setStep] = useState<Step>();
  const [result, setResult] = useState<{
    message: string;
    tone?: "problem" | "info";
  }>();
  const checkoutButton = useRef<HTMLButtonElement>(null);

  // Browsers can bring back this page as it was when the customer left for
  // Stripe. Load it again, so the bag and this button are up to date.
  useEffect(() => {
    const reload = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", reload);
    return () => window.removeEventListener("pageshow", reload);
  }, []);

  // If the payment page never opens, let the customer try again.
  useEffect(() => {
    if (step !== "leaving") return;
    const timer = setTimeout(() => {
      setStep(undefined);
      setResult({
        message: "The payment page is taking too long to open. Please try again.",
      });
    }, 20_000);
    return () => clearTimeout(timer);
  }, [step]);

  function run(first: Step, action: () => Promise<CheckoutResult>) {
    if (step) return;
    setResult(undefined);
    setStep(first);
    startTransition(async () => {
      const next = await action().catch(
        (): CheckoutResult => ({
          message: "Something went wrong. Please try again.",
        }),
      );
      if ("url" in next) {
        window.location.assign(next.url);
        setStep("leaving");
        return;
      }
      void refreshBagCount();
      // React needs this again after an await. It shows the message together
      // with the updated bag.
      startTransition(() => {
        setStep(undefined);
        setResult(next);
      });
      // The cancel button is about to disappear, so give focus a place to go.
      if (first === "cancelling") checkoutButton.current?.focus();
    });
  }

  return (
    <div data-busy={step ? true : undefined}>
      {!(disabled && unfinished) && (
        <button
          ref={checkoutButton}
          type="button"
          aria-disabled={Boolean(step) || disabled}
          onClick={() => {
            if (!disabled) run("reserving", checkout);
          }}
          className="button button-black w-full cursor-pointer aria-disabled:pointer-events-none aria-disabled:opacity-60"
        >
          {step && step !== "cancelling"
            ? stepText[step]
            : unfinished
              ? "Continue payment"
              : "Checkout"}
        </button>
      )}
      {unfinished && (
        <button
          type="button"
          aria-disabled={Boolean(step)}
          onClick={() => run("cancelling", cancelCheckout)}
          className="text-link mt-1 block cursor-pointer py-3 text-sm font-medium aria-disabled:pointer-events-none aria-disabled:opacity-60"
        >
          {step === "cancelling" ? stepText.cancelling : "Cancel payment"}
        </button>
      )}
      {/* Changed button labels aren't read out by themselves. */}
      <p role="status" className="sr-only">
        {step && stepText[step]}
      </p>
      <div className="mt-4 has-[>:empty]:hidden">
        <FormAlert tone={result?.tone}>{result?.message}</FormAlert>
      </div>
    </div>
  );
}
