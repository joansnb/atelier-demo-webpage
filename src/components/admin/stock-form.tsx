"use client";

import { unstable_rethrow } from "next/navigation";
import {
  startTransition,
  useId,
  useLayoutEffect,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { setStock, type StockResult } from "@/app/admin/inventory/actions";
import { StockMessage } from "./stock-message";

type StockFormProps = {
  productId: number;
  name: string;
  stock: number;
};

/** Sets the total that can be bought. 0 shows the product as sold out. */
export function StockForm({ productId, name, stock }: StockFormProps) {
  const id = useId();
  // `from` is the stock that was on screen when the admin started typing.
  const [draft, setDraft] = useState<{ value: string; from: number }>();
  const [result, setResult] = useState<StockResult>();
  const [saving, startSaving] = useTransition();

  // Next.js keeps this page alive after leaving it. Start clean next time.
  useLayoutEffect(
    () => () => {
      setDraft(undefined);
      setResult(undefined);
    },
    [],
  );

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (saving || !draft) return;
    setResult(undefined);
    startSaving(async () => {
      try {
        const answer = await setStock(productId, draft.from, draft.value);
        // Shows the message together with the page's new number.
        startTransition(() => {
          setResult(answer);
          // Also when stock changed meanwhile: a second Save would otherwise
          // put back a number that was counted before the sale.
          if (answer.ok || answer.stale) setDraft(undefined);
        });
      } catch (error) {
        // Lets the action send people who are no longer admins elsewhere.
        unstable_rethrow(error);
        setResult({
          ok: false,
          message: "We couldn't reach the store. Please try again.",
        });
      }
    });
  }

  return (
    <form method="post" noValidate onSubmit={handleSubmit} className="text-sm">
      <label htmlFor={id} className="block text-muted">
        Units available<span className="sr-only"> of {name}</span>
      </label>
      <div className="mt-1 flex">
        <input
          id={id}
          name="stock"
          inputMode="numeric"
          autoComplete="off"
          maxLength={6}
          readOnly={saving}
          value={draft?.value ?? stock}
          aria-invalid={result?.ok === false || undefined}
          aria-describedby={`${id}-note`}
          onChange={(event) => {
            setResult(undefined);
            setDraft({
              value: event.target.value,
              from: draft?.from ?? stock,
            });
          }}
          className="h-11 w-24 border border-muted px-3 text-base tabular-nums aria-invalid:border-black"
        />
        <button
          type="submit"
          aria-disabled={saving || !draft}
          className="-ml-px h-11 cursor-pointer border border-black bg-black px-4 text-xs font-bold text-white uppercase transition-colors duration-200 hover:bg-white hover:text-black aria-disabled:pointer-events-none aria-disabled:border-muted aria-disabled:bg-white aria-disabled:text-muted"
        >
          {saving ? "Saving…" : "Save"}
          <span className="sr-only"> units of {name}</span>
        </button>
      </div>
      <StockMessage id={`${id}-note`} result={result} />
    </form>
  );
}
