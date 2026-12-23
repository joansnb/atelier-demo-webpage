import { AccountLink } from "@/components/account/account-link";
import { KeepSession } from "@/components/account/keep-session";
import { SignOutButton } from "@/components/account/sign-out-button";
import { getSession } from "@/lib/session";

/**
 * Renders nothing for anyone who isn't an admin. That only hides the links:
 * the pages check the role themselves.
 */
export async function AdminNav() {
  const session = await getSession();
  if (session?.user.role !== "admin") return null;

  return (
    <nav
      aria-label="Admin"
      className="max-md:border-b max-md:border-line md:row-start-1"
    >
      {/* Lines up the first link with the page title on wide screens. */}
      <ul className="flex flex-wrap gap-x-6 md:-mt-1.5 md:flex-col">
        <li>
          <AccountLink href="/admin" label="Overview" />
        </li>
        <li>
          <AccountLink href="/admin/products" label="Products" section />
        </li>
        <li>
          <AccountLink href="/admin/inventory" label="Inventory" />
        </li>
        <li>
          <AccountLink href="/admin/categories" label="Categories" section />
        </li>
        <li>
          <AccountLink href="/admin/orders" label="Orders" section />
        </li>
        <li>
          <SignOutButton />
        </li>
      </ul>
      <KeepSession />
    </nav>
  );
}
