/** Sign-in page that returns to `path` afterwards. */
export const signInPath = (path: string) =>
  `/sign-in?next=${encodeURIComponent(path)}`;

/**
 * Where to go after signing in. `next` comes from the URL, so only our own
 * protected pages are accepted; anything else could lead to another site.
 */
export function returnPath(next: string | string[] | undefined) {
  return typeof next === "string" && /^\/(account|admin)(\/[\w/-]*)?$/.test(next)
    ? next
    : "/account";
}
