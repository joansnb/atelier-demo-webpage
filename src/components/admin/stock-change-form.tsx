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
import { changeUnits, type StockResult } from "@/app/admin/inventory/actions";
import { StockMessage } from "./stock-message";

type Direction = "add" | "remove";

const buttonClass =
  "-ml-px h-11 cursor-pointer border border-black px-4 text-xs font-bold uppercase transition-colors duration-200 aria-disabled:pointer-events-none aria-disabled:border-muted aria-disabled:bg-white aria-disabled:text-muted";

/** Adds a delivery, or removes lost and damaged pieces. */
export function StockChangeForm({
  productId,
  name,
}: {
  productId: number;
  name: string;
}) {
  const id = useId();
  const [units, setUnits] = useState("");
  const [result, setResult] = useState<StockResult>();
  const [saving, startSaving] = useTransition();
  const [direction, setDirection] = useState<Direction>("add");
  const idle = saving || !units.trim();

  // Next.js keeps this page alive after leaving it. Start clean next time.
  useLayoutEffect(
    () => () => {
      setUnits("");
      setResult(undefined);
    },
    [],
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (idle) return;
    // Enter uses the first button, which adds.
    const { submitter } = event.nativeEvent as SubmitEvent;
    const chosen: Direction =
      submitter?.getAttribute("value") === "remove" ? "remove" : "add";
    setDirection(chosen);
    setResult(undefined);
    startSaving(async () => {
      try {
        const answer = await changeUnits(productId, chosen, units);
        // Shows the message together with the page's new number.
        startTransition(() => {
          setResult(answer);
          if (answer.ok) setUnits("");
        });
      } catch (error) {
        // Lets the action send people who are no longer admins elsewhere.
        unstable_rethrow(error);
        // It may have been saved before the connection dropped, and sending it
        // again would count it twice.
        setUnits("");
        setResult({
          ok: false,
          message:
            "The connection dropped, so this may or may not be saved. Reload the page and check the number before trying again.",
        });
      }
    });
  }

  return (
    <form method="post" noValidate onSubmit={handleSubmit} className="text-sm">
      <label htmlFor={id} className="block text-muted">
        Add or remove<span className="sr-only"> units of {name}</span>
      </label>
      <div className="mt-1 flex">
        <input
          id={id}
          name="units"
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          placeholder="0"
          readOnly={saving}
          value={units}
          aria-invalid={result?.ok === false || undefined}
          aria-describedby={`${id}-note`}
          onChange={(event) => {
            setResult(undefined);
            setUnits(event.target.value);
          }}
          className="h-11 w-20 border border-muted px-3 text-base tabular-nums placeholder:text-muted aria-invalid:border-black"
        />
        <button
          type="submit"
          value="add"
          aria-disabled={idle}
          className={`${buttonClass} bg-black text-white hover:bg-white hover:text-black`}
        >
          {saving && direction === "add" ? "Adding…" : "Add"}
          <span className="sr-only"> units of {name}</span>
        </button>
        <button
          type="submit"
          value="remove"
          aria-disabled={idle}
          className={`${buttonClass} bg-white hover:bg-black hover:text-white`}
        >
          {saving && direction === "remove" ? "Removing…" : "Remove"}
          <span className="sr-only"> units of {name}</span>
        </button>
      </div>
      <StockMessage id={`${id}-note`} result={result} />
    </form>
  );
}
