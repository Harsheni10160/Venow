import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { isGoogleOAuthConfigured } from "@/lib/auth/config";
import { getCurrentAuthSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Sign In | VENOW",
  description: "Log in to your VENOW procurement workspace.",
};

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const auth = await getCurrentAuthSession();
  if (auth) {
    redirect(auth.user.onboardingCompletedAt ? "/workspace" : "/welcome");
  }

  const params = await searchParams;
  const googleConfigured = isGoogleOAuthConfigured();

  return (
    <LoginForm
      googleConfigured={googleConfigured}
      initialErrorCode={params.error}
    />
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <AuthShell
      eyebrow="WORKSPACE SIGN IN"
      title="Sign in to VENOW"
      description="Access supplier quotations, purchase approvals, orders, and verified invoices."
      maxWidth="sm"
      footerLink={{
        prompt: "New to VENOW?",
        label: "Create an account",
        href: "/signup",
      }}
    >
      <Suspense fallback={<LoginForm googleConfigured={false} />}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

