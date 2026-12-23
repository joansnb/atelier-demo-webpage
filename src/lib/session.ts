import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { auth } from "@/lib/auth";
import { signInPath } from "@/lib/auth-paths";

// Server-only session checks. Call requireUser or requireAdmin in every
// protected page and Server Action: layouts and src/proxy.ts are not enough.
// They read the request, so pages need them inside <Suspense>.

/** The current session and user, or null. Read once per request. */
export const getSession = cache(async () => {
  // Without this, Next.js also starts the query while preparing prefetches,
  // cancels it, and Better Auth logs a database error.
  await connection();
  return auth.api.getSession({
    headers: await headers(),
    // Pages can't write cookies, so <KeepSession /> renews the session instead.
    query: { disableRefresh: true },
  });
});

/** The signed-in user. Sends everyone else to sign in, then back to `path`. */
export async function requireUser(path: string) {
  const session = await getSession();
  if (!session) redirect(signInPath(path));
  return session.user;
}

/** The signed-in admin. Customers get the not-found page. */
export async function requireAdmin(path: string) {
  const user = await requireUser(path);
  if (user.role !== "admin") notFound();
  return user;
}

/**
 * Metadata for an admin page. Only admins see its title. This isn't a check:
 * the page must still call requireAdmin.
 */
export async function adminMetadata(title: string): Promise<Metadata> {
  const session = await getSession();
  return {
    title:
      session?.user.role === "admin" ? `${title} | Atelier admin` : "Atelier",
  };
}
