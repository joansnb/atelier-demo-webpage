import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { returnPath } from "@/lib/auth-paths";
import { getSession } from "@/lib/session";
import { AuthForm, AuthFormFallback, type AuthMode } from "./auth-form";

type AuthPageProps = {
  mode: AuthMode;
  title: string;
  searchParams: Promise<{ next?: string | string[] }>;
};

/** Shared by the sign-in and sign-up pages. */
export function AuthPage({ title, ...props }: AuthPageProps) {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-lg flex-1 px-gutter pt-10 pb-16 lg:pt-16 lg:pb-24">
        <h1 className="section-title">{title}</h1>
        <div className="mt-8 min-h-96">
          <Suspense fallback={<AuthFormFallback mode={props.mode} />}>
            <SignedOutForm {...props} />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}

async function SignedOutForm({
  mode,
  searchParams,
}: Omit<AuthPageProps, "title">) {
  const next = returnPath((await searchParams).next);
  if (await getSession()) redirect(next);
  return <AuthForm mode={mode} next={next} />;
}
