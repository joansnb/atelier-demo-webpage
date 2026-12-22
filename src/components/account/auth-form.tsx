"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { authClient } from "@/lib/auth-client";
import { FormAlert } from "./form-alert";
import { TextField, TextFieldPlaceholder } from "./text-field";

export type AuthMode = "sign-in" | "sign-up";

type AuthFormProps = {
  mode: AuthMode;
  /** Page to open afterwards, already checked by returnPath. */
  next: string;
};

type FieldName = "name" | "email" | "password";
type Problem = {
  message: string;
  /** Field to show the message on. Without it, it goes above the button. */
  field?: FieldName;
  /** Offers the sign-in page next to the message. */
  signIn?: boolean;
};

const text = {
  "sign-in": {
    submit: "Sign in",
    pending: "Signing in…",
    question: "New to Atelier?",
    other: { label: "Create an account", path: "/sign-up" },
  },
  "sign-up": {
    submit: "Create account",
    pending: "Creating account…",
    question: "Already have an account?",
    other: { label: "Sign in", path: "/sign-in" },
  },
};

const invalidEmail = "Enter an email address like name@example.com.";
const shortPassword = "Use at least 8 characters.";

/** Better Auth error codes we can explain. */
const problems: Record<string, Problem> = {
  INVALID_EMAIL_OR_PASSWORD: {
    message: "That email and password don't match an account.",
  },
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: {
    message: "An account with this email already exists.",
    signIn: true,
  },
  INVALID_EMAIL: { field: "email", message: invalidEmail },
  PASSWORD_TOO_SHORT: { field: "password", message: shortPassword },
};

function validate(field: FieldName, value: string, mode: AuthMode) {
  if (field === "name") return value.trim() ? undefined : "Enter your name.";
  if (field === "email") {
    if (!value.trim()) return "Enter your email.";
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
      ? undefined
      : invalidEmail;
  }
  if (!value) {
    return mode === "sign-up" ? "Choose a password." : "Enter your password.";
  }
  // Only new passwords: an existing one is either right or wrong.
  return mode === "sign-up" && value.length < 8 ? shortPassword : undefined;
}

async function authenticate(
  mode: AuthMode,
  values: Record<FieldName, string>,
): Promise<Problem | null> {
  const { name, email, password } = values;
  let retryAfter: string | null = null;
  const fetchOptions = {
    onError: ({ response }: { response: Response }) => {
      retryAfter = response.headers.get("X-Retry-After");
    },
  };

  try {
    const { error } =
      mode === "sign-up"
        ? await authClient.signUp.email({ name, email, password, fetchOptions })
        : await authClient.signIn.email({ email, password, fetchOptions });
    if (!error) return null;
    if (error.status === 429) {
      const wait = Number(retryAfter);
      return {
        message: `Too many attempts. Try again in ${
          wait > 1 ? `${wait} seconds` : "a moment"
        }.`,
      };
    }
    return (
      problems[error.code ?? ""] ?? {
        message: "Something went wrong on our side. Please try again.",
      }
    );
  } catch {
    return {
      message:
        "We couldn't reach the store. Check your connection and try again.",
    };
  }
}

export function AuthForm({ mode, next }: AuthFormProps) {
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [problem, setProblem] = useState<Problem | null>(null);
  const { submit, pending: pendingLabel, question, other } = text[mode];
  const signUp = mode === "sign-up";
  const link = (path: string) => `${path}?next=${encodeURIComponent(next)}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (field: FieldName) => String(data.get(field) ?? "");
    const fields: FieldName[] = signUp
      ? ["name", "email", "password"]
      : ["email", "password"];
    const focus = (field: FieldName) =>
      form.querySelector<HTMLInputElement>(`[name="${field}"]`)?.focus();

    const found = Object.fromEntries(
      fields.map((field) => [field, validate(field, value(field), mode)]),
    );
    const firstInvalid = fields.find((field) => found[field]);
    // Rendered before moving focus, so screen readers read the message too.
    flushSync(() => {
      setErrors(found);
      setProblem(null);
      setPending(!firstInvalid);
    });
    if (firstInvalid) return focus(firstInvalid);

    const result = await authenticate(mode, {
      name: value("name").trim(),
      email: value("email").trim(),
      password: value("password"),
    });
    if (!result) {
      // A full load, because Next.js keeps earlier pages, and what was typed
      // in them, alive during client navigation.
      window.location.replace(next);
      return;
    }
    const { field, message } = result;
    flushSync(() => {
      setPending(false);
      if (field) setErrors({ [field]: message });
      else setProblem(result);
    });
    if (field) focus(field);
  }

  const fieldProps = (field: FieldName) => ({
    name: field,
    error: errors[field],
    readOnly: pending,
    // Clears an error as soon as it is fixed. New errors wait for submit:
    // raising them on blur would move the button while it is being clicked.
    onInput: ({ currentTarget }: FormEvent<HTMLInputElement>) => {
      if (errors[field] && !validate(field, currentTarget.value, mode)) {
        setErrors((current) => ({ ...current, [field]: undefined }));
      }
    },
  });

  return (
    <>
      <form
        // Only used before the page is interactive. Keeps passwords out of URLs.
        method="post"
        noValidate
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        {signUp && (
          <TextField
            label="Name"
            autoComplete="name"
            required
            maxLength={100}
            {...fieldProps("name")}
          />
        )}
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          required
          {...fieldProps("email")}
        />
        <TextField
          label="Password"
          type="password"
          hint={signUp ? "At least 8 characters" : undefined}
          autoComplete={signUp ? "new-password" : "current-password"}
          required
          maxLength={128}
          {...fieldProps("password")}
        />
        <FormAlert>
          {problem && (
            <>
              {problem.message}
              {problem.signIn && (
                <>
                  {" "}
                  <Link href={link("/sign-in")} className="text-link">
                    Sign in instead
                  </Link>
                </>
              )}
            </>
          )}
        </FormAlert>
        <button
          type="submit"
          aria-disabled={pending}
          className="button button-black w-full cursor-pointer aria-disabled:pointer-events-none aria-disabled:opacity-60"
        >
          {pending ? pendingLabel : submit}
        </button>
      </form>
      <p role="status" className="sr-only">
        {pending && pendingLabel}
      </p>
      <p className="mt-8 text-sm">
        {question}{" "}
        <Link href={link(other.path)} className="text-link font-medium">
          {other.label}
        </Link>
      </p>
    </>
  );
}

/** Same outline as the form, shown while the session is checked. */
export function AuthFormFallback({ mode }: { mode: AuthMode }) {
  const signUp = mode === "sign-up";

  return (
    <>
      <p role="status" className="sr-only">
        Loading form
      </p>
      <div aria-hidden="true" className="space-y-6">
        {signUp && <TextFieldPlaceholder label="Name" />}
        <TextFieldPlaceholder label="Email" />
        <TextFieldPlaceholder
          label="Password"
          hint={signUp ? "At least 8 characters" : undefined}
        />
        <div className="button button-black pointer-events-none w-full opacity-60">
          {text[mode].submit}
        </div>
      </div>
      {/* Room for the link to the other page. */}
      <div className="mt-8 h-5" />
    </>
  );
}
