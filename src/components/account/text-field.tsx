"use client";

import { useId, useState, type ComponentProps } from "react";
import { Icon } from "@/components/site/icons";

type TextFieldProps = Omit<ComponentProps<"input">, "id" | "className"> & {
  label: string;
  name: string;
  hint?: string;
  error?: string;
};

/** Same size as a TextField, for loading states. */
export function TextFieldPlaceholder({
  label,
  hint,
}: Pick<TextFieldProps, "label" | "hint">) {
  return (
    <div>
      <p className="text-sm font-medium">{label}</p>
      <div className="mt-2 h-12 border border-line bg-surface" />
      {hint && <p className="mt-2 text-sm text-muted">{hint}</p>}
    </div>
  );
}

/** Labelled input with a hint, an error and, for passwords, a show button. */
export function TextField({
  label,
  hint,
  error,
  type,
  ...props
}: TextFieldProps) {
  // Not the name: sign-in and sign-up can both be in the document at once.
  const id = useId();
  const [visible, setVisible] = useState(false);
  const password = type === "password";
  const note = error ?? hint;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          type={password && visible ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
          className={`block h-12 w-full border border-muted px-4 text-base read-only:text-muted aria-invalid:border-black aria-invalid:inset-ring aria-invalid:inset-ring-black ${
            password ? "pr-18" : ""
          }`}
          {...props}
        />
        {password && (
          <button
            type="button"
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible(!visible)}
            className="absolute inset-y-0 right-0 flex w-18 cursor-pointer items-center justify-center text-xs font-bold uppercase underline-offset-4 hover:underline focus-visible:-outline-offset-4"
          >
            {visible ? "Hide" : "Show"}
          </button>
        )}
      </div>
      <FieldNote id={`${id}-note`} hint={hint} error={error} />
    </div>
  );
}

/** The hint under a field, or its error if it has one. */
export function FieldNote({
  id,
  hint,
  error,
}: Pick<TextFieldProps, "hint" | "error"> & { id: string }) {
  const note = error ?? hint;
  if (!note) return null;
  return (
    <p
      id={id}
      className={`mt-2 flex gap-2 text-sm ${error ? "font-medium" : "text-muted"}`}
    >
      {error && <Icon name="alert" />}
      {note}
    </p>
  );
}
