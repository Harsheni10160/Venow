import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { VerifyEmailClient } from "@/components/auth/VerifyEmailClient";

export const metadata: Metadata = {
  title: "Verify Work Email | VENOW",
  description: "Confirm your work email address to activate your VENOW workspace.",
};

async function VerifyEmailContent({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; email?: string }>;
}) {
  const params = await searchParams;
  return (
    <VerifyEmailClient
      token={typeof params.token === "string" ? params.token : ""}
      initialEmail={typeof params.email === "string" ? params.email : ""}
    />
  );
}

export default function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; email?: string }>;
}) {
  return (
    <AuthShell
      eyebrow="EMAIL VERIFICATION"
      title="Verify your work email"
      description="Email verification protects your company's procurement workspace before granting access."
      maxWidth="sm"
      footerLink={{
        prompt: "Ready to sign in?",
        label: "Go to login",
        href: "/login",
      }}
    >
      <Suspense fallback={<VerifyEmailClient token="" />}>
        <VerifyEmailContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

