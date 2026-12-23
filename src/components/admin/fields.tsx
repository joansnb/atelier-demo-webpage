"use client";

import { useId, type ComponentProps } from "react";
import { FieldNote } from "@/components/account/text-field";

type FieldProps = { label: string; name: string; hint?: string; error?: string };

// Matches TextField.
const controlClass =
  "mt-2 block w-full border border-muted bg-white px-4 text-base aria-invalid:border-black aria-invalid:inset-ring aria-invalid:inset-ring-black";

/** Labelled text area with the same look as TextField. */
export function TextAreaField({
  label,
  hint,
  error,
  ...props
}: Omit<ComponentProps<"textarea">, "id" | "className"> & FieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        className={`${controlClass} py-3`}
        {...props}
      />
      <FieldNote id={`${id}-note`} hint={hint} error={error} />
    </div>
  );
}

/** Labelled native select with the same look as TextField. */
export function SelectField({
  label,
  hint,
  error,
  ...props
}: Omit<ComponentProps<"select">, "id" | "className"> & FieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        className={`${controlClass} h-12`}
        {...props}
      />
      <FieldNote id={`${id}-note`} hint={hint} error={error} />
    </div>
  );
}
