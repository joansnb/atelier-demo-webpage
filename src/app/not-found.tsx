import Link from "next/link";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex min-h-[60vh] flex-1 flex-col items-center justify-center px-gutter py-24 text-center">
        <h1 className="section-title">This page isn&apos;t available</h1>
        <p className="mt-2 text-base text-muted">
          It may have moved, or it hasn&apos;t opened yet.
        </p>
        <Link href="/" className="button button-black mt-8">
          Back to home
        </Link>
      </main>
      <Footer />
    </>
  );
}
