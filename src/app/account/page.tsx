import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Your account | Atelier",
};

export default function AccountPage() {
  return (
    <>
      <h1 className="section-title">Your account</h1>
      <Suspense fallback={<OverviewFallback />}>
        <Overview />
      </Suspense>
    </>
  );
}

async function Overview() {
  const user = await requireUser("/account");

  return (
    <>
      <p className="mt-2 text-base wrap-anywhere text-muted">
        Welcome, {user.name}.
      </p>
      <section aria-labelledby="information-title" className="mt-10">
        <div className="flex items-baseline justify-between gap-6">
          <h2 id="information-title" className="text-base font-medium">
            Account information
          </h2>
          <Link
            href="/account/details"
            className="text-link shrink-0 py-1 text-sm font-medium"
          >
            Edit details
          </Link>
        </div>
        <dl className="mt-3 border-t border-line text-sm">
          <Row label="Name" value={user.name} />
          <Row label="Email" value={user.email} />
          <Row label="Member since" value={formatDate(user.createdAt)} />
        </dl>
      </section>
      <Link href="/collections/new-in" className="button button-black mt-10">
        Shop new arrivals
      </Link>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-6 border-b border-line py-3">
      <dt className="w-24 shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 wrap-anywhere">{value}</dd>
    </div>
  );
}

/** Same rows as the overview, without the customer's data. */
function OverviewFallback() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading your account
      </p>
      <div aria-hidden="true" className="mt-2 h-6" />
      <div aria-hidden="true" className="mt-10">
        <p className="py-0.5 text-base font-medium">Account information</p>
        <div className="mt-3 border-t border-line text-sm text-muted">
          {["Name", "Email", "Member since"].map((label) => (
            <p key={label} className="border-b border-line py-3">
              {label}
            </p>
          ))}
        </div>
      </div>
    </>
  );
}
