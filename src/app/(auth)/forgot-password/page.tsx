import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password | VENOW",
  description: "Request a secure password reset link for your VENOW account.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      eyebrow="PASSWORD RECOVERY"
      title="Reset your password"
      description="Enter the work email associated with your VENOW account and we will send a single-use recovery link."
      maxWidth="sm"
      footerLink={{
        prompt: "Remembered your password?",
        label: "Back to login",
        href: "/login",
      }}
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}

