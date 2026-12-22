"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signOut() {
    if (pending) return;
    setPending(true);
    setFailed(false);
    const error = await authClient.signOut().then(
      (result) => result.error,
      () => true,
    );
    if (error) {
      setFailed(true);
      setPending(false);
      return;
    }
    // A full load, so no account page stays in memory.
    window.location.replace("/");
  }

  return (
    <>
      <button
        type="button"
        aria-disabled={pending}
        onClick={signOut}
        className="cursor-pointer py-3 text-sm text-muted underline-offset-8 hover:underline aria-disabled:cursor-default"
      >
        {pending ? "Signing out…" : "Sign out"}
      </button>
      <p role="alert" className="text-sm font-medium empty:hidden">
        {failed && "We couldn't sign you out. Try again."}
      </p>
    </>
  );
}
