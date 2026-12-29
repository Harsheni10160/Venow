import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Building2 } from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { AuthShell } from "@/components/auth/AuthShell";
import { requireVerifiedAuthSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Welcome Back | VENOW",
  description: "Return to your VENOW procurement workspace.",
};

async function WelcomeBackContent() {
  const auth = await requireVerifiedAuthSession("/welcome-back");

  if (!auth.user.onboardingCompletedAt) {
    redirect("/welcome");
  }

  return (
    <AuthShell
      eyebrow="SESSION VERIFIED"
      title={`Welcome back, ${auth.user.firstName}.`}
      description="Your procurement workspace is ready."
      maxWidth="md"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/12 bg-[#151518] px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <Building2
              className="h-4 w-4 text-[#A1A1AA]"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-[#FFFFFF]">
                {auth.company.name}
              </p>
              <p className="text-xs text-[#71717A]">{auth.user.email}</p>
            </div>
          </div>
          <span className="rounded-full border border-white/15 bg-[#111114] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
            {auth.role}
          </span>
        </div>

        <Link
          href="/workspace"
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#08080B] transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114]"
        >
          <span>Enter Workspace</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>

        <form action={signOutAction} className="text-center">
          <button
            type="submit"
            className="cursor-pointer text-xs text-[#71717A] underline underline-offset-4 transition-colors hover:text-[#A1A1AA]"
          >
            Sign out of {auth.user.email}
          </button>
        </form>
      </div>
    </AuthShell>
  );
}

export default function WelcomeBackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#050505] font-mono text-xs uppercase tracking-[0.2em] text-[#A1A1AA]">
          Loading workspace…
        </div>
      }
    >
      <WelcomeBackContent />
    </Suspense>
  );
}

