"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { authClient } from "@/lib/auth-client";
import { signInPath } from "@/lib/auth-paths";
import { FormAlert } from "./form-alert";
import { TextField, TextFieldPlaceholder } from "./text-field";

type Status = "idle" | "saving" | "saved";

const emailHint = "The email you sign in with. It can't be changed yet.";

export function DetailsForm({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [nameError, setNameError] = useState<string>();
  const [problem, setProblem] = useState("");
  const saving = status === "saving";

  // Next.js keeps this page alive after leaving it. Start clean next time.
  useLayoutEffect(() => {
    const element = form.current;
    return () => {
      element?.reset();
      setStatus("idle");
      setNameError(undefined);
      setProblem("");
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const input = event.currentTarget.elements.namedItem(
      "name",
    ) as HTMLInputElement;
    const newName = input.value.trim();

    // Rendered before moving focus, so screen readers read the message too.
    flushSync(() => {
      setNameError(newName ? undefined : "Enter your name.");
      setProblem("");
      setStatus(newName ? "saving" : "idle");
    });
    if (!newName) return input.focus();

    try {
      const { error } = await authClient.updateUser({ name: newName });
      if (error?.status === 401) {
        // The session ended while the page was open.
        window.location.assign(signInPath("/account/details"));
        return;
      }
      if (error) {
        setStatus("idle");
        setProblem("We couldn't save your details. Please try again.");
        return;
      }
      input.value = newName;
      setStatus("saved");
      router.refresh();
    } catch {
      setStatus("idle");
      setProblem(
        "We couldn't reach the store. Check your connection and try again.",
      );
    }
  }

  return (
    <form
      ref={form}
      method="post"
      noValidate
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <TextField
        label="Name"
        name="name"
        defaultValue={name}
        autoComplete="name"
        required
        maxLength={100}
        readOnly={saving}
        error={nameError}
        onInput={() => {
          setNameError(undefined);
          if (status === "saved") setStatus("idle");
        }}
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        value={email}
        readOnly
        hint={emailHint}
      />
      <FormAlert>{problem}</FormAlert>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="submit"
          aria-disabled={saving}
          className="button button-black min-w-40 cursor-pointer aria-disabled:pointer-events-none aria-disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
        <p role="status" className="text-sm font-medium">
          {status === "saved" && "Your details are saved."}
          {saving && <span className="sr-only">Saving…</span>}
        </p>
      </div>
    </form>
  );
}

/** Same outline as the form, shown while the session is checked. */
export function DetailsFormFallback() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading your details
      </p>
      <div aria-hidden="true" className="space-y-6">
        <TextFieldPlaceholder label="Name" />
        <TextFieldPlaceholder label="Email" hint={emailHint} />
        <div className="button button-black pointer-events-none min-w-40 opacity-60">
          Save changes
        </div>
      </div>
    </>
  );
}
