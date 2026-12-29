import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Set New Password | VENOW",
  description: "Choose a new password for your VENOW account.",
};

async function ResetPasswordContent({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;
  return (
    <ResetPasswordForm
      token={typeof params.token === "string" ? params.token : ""}
    />
  );
}

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <AuthShell
      eyebrow="CREATE NEW PASSWORD"
      title="Choose a new password"
      description="Your new password must meet VENOW security requirements. All active sessions will be signed out."
      maxWidth="sm"
      footerLink={{
        prompt: "Need another reset email?",
        label: "Request reset link",
        href: "/forgot-password",
      }}
    >
      <Suspense fallback={<ResetPasswordForm token="" />}>
        <ResetPasswordContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

