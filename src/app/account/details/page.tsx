import type { Metadata } from "next";
import { Suspense } from "react";
import {
  DetailsForm,
  DetailsFormFallback,
} from "@/components/account/details-form";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Your details | Atelier",
};

export default function DetailsPage() {
  return (
    <>
      <h1 className="section-title">Your details</h1>
      <div className="mt-8 max-w-md">
        <Suspense fallback={<DetailsFormFallback />}>
          <Details />
        </Suspense>
      </div>
    </>
  );
}

async function Details() {
  const { name, email } = await requireUser("/account/details");
  return <DetailsForm name={name} email={email} />;
}
