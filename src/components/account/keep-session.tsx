"use client";

import { useEffect } from "react";
import { authClient } from "@/lib/auth-client";

/**
 * Renews the session, at most once a day, when a protected page is opened.
 * Server Components can't, because they can't write the cookie.
 */
export function KeepSession() {
  useEffect(() => {
    authClient.getSession().catch(() => {});
  }, []);

  return null;
}
