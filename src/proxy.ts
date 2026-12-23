import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { signInPath } from "@/lib/auth-paths";

/**
 * Quick redirect for visitors without a session cookie. It doesn't check that
 * the cookie is valid: requireUser and requireAdmin do that in each page.
 */
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();
  return NextResponse.redirect(
    new URL(signInPath(request.nextUrl.pathname), request.url),
  );
}

export const config = {
  matcher: ["/account/:path*", "/admin/:path*"],
};
