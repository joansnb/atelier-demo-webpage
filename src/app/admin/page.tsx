import type { Metadata } from "next";
import { Suspense } from "react";
import { KeepSession } from "@/components/account/keep-session";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Atelier",
  robots: { index: false },
};

export default function AdminPage() {
  return (
    <>
      <Header />
      <main className="min-h-[60vh] flex-1 px-gutter pt-10 pb-16 lg:pt-16 lg:pb-24">
        {/* Everything is inside, so others learn nothing about this page. */}
        <Suspense>
          <AdminContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function AdminContent() {
  const user = await requireAdmin("/admin");

  return (
    <>
      <KeepSession />
      <h1 className="section-title">Admin</h1>
      <p className="mt-4 max-w-md text-base leading-relaxed wrap-anywhere">
        Signed in as {user.email}. There are no store tools here yet.
      </p>
    </>
  );
}
