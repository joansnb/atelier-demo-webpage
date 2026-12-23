import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";

export const metadata: Metadata = { robots: { index: false } };

/**
 * Shared frame only, not a check: each page and action must call requireAdmin
 * itself. Nothing here says that this is the admin area, because the frame is
 * sent before the role is known.
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <Header />
      <main className="grid min-h-[60vh] flex-1 content-start gap-x-12 gap-y-6 px-gutter pt-6 pb-16 md:grid-cols-[10rem_minmax(0,1fr)] md:pt-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:pt-16 lg:pb-24">
        <Suspense>
          <AdminNav />
        </Suspense>
        {/* Keeps its column while the navigation loads. */}
        <div className="min-w-0 md:col-start-2">{children}</div>
      </main>
      <Footer />
    </>
  );
}
