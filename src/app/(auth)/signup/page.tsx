import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignupForm } from "@/components/auth/SignupForm";
import { getCurrentAuthSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Create Account | VENOW",
  description:
    "Create your VENOW account and provision your company's procurement workspace.",
};

async function SignupSessionGate() {
  const auth = await getCurrentAuthSession();
  if (auth) {
    redirect(auth.user.onboardingCompletedAt ? "/workspace" : "/welcome");
  }
  return <SignupForm />;
}

export default function SignupPage() {
  return (
    <AuthShell
      eyebrow="NEW WORKSPACE REGISTRATION"
      title="Create your VENOW account"
      description="Set up your user profile and company workspace. You will be assigned as workspace owner."
      maxWidth="lg"
      footerLink={{
        prompt: "Already have an account?",
        label: "Log in",
        href: "/login",
      }}
    >
      <Suspense fallback={<SignupForm />}>
        <SignupSessionGate />
      </Suspense>
    </AuthShell>
  );
}

