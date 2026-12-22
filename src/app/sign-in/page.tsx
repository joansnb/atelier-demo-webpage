import type { Metadata } from "next";
import { AuthPage } from "@/components/account/auth-page";

export const metadata: Metadata = {
  title: "Sign in | Atelier",
  description: "Sign in to your Atelier account.",
};

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return <AuthPage mode="sign-in" title="Sign in" searchParams={searchParams} />;
}
