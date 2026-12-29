import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrowRight, Building2, CheckCircle2, ShieldCheck } from "lucide-react";
import { completeWelcomeAction, signOutAction } from "@/app/actions/auth";
import { AuthShell } from "@/components/auth/AuthShell";
import { requireVerifiedAuthSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Welcome to VENOW",
  description: "Initialize your VENOW procurement workspace.",
};

async function WelcomeContent() {
  const auth = await requireVerifiedAuthSession("/welcome");

  // Never show the new-user welcome screen repeatedly to returning users.
  if (auth.user.onboardingCompletedAt) {
    redirect("/workspace");
  }

  return (
    <AuthShell
      eyebrow="WORKSPACE INITIALIZED"
      title={`Welcome to VENOW, ${auth.user.firstName}.`}
      description="Your procurement workspace starts here."
      maxWidth="md"
    >
      <div className="space-y-6">
        <div className="rounded-xl border border-white/12 bg-[#151518] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
            <div className="flex items-center gap-2.5">
              <Building2
                className="h-4 w-4 text-[#10B981]"
                aria-hidden="true"
              />
              <span className="text-sm font-semibold text-[#FFFFFF]">
                {auth.company.name}
              </span>
            </div>
            <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#10B981]">
              {auth.role}
            </span>
          </div>

          <ul className="mt-4 space-y-2.5 text-xs text-[#A1A1AA] sm:text-sm">
            <li className="flex items-center gap-2.5">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#10B981]"
                aria-hidden="true"
              />
              <span>
                {auth.user.emailVerifiedAt
                  ? `Work email verified (${auth.user.email})`
                  : `Account active (${auth.user.email})`}
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-[#10B981]"
                aria-hidden="true"
              />
              <span>
                Organization workspace provisioned with Owner permissions
              </span>
            </li>
          </ul>
        </div>

        <form action={completeWelcomeAction}>
          <button
            type="submit"
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#08080B] transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114]"
          >
            <span>Continue to workspace setup</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        <form action={signOutAction} className="text-center">
          <button
            type="submit"
            className="cursor-pointer text-xs text-[#71717A] underline underline-offset-4 transition-colors hover:text-[#A1A1AA]"
          >
            Sign out
          </button>
        </form>
      </div>
    </AuthShell>
  );
}

export default function WelcomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#050505] font-mono text-xs uppercase tracking-[0.2em] text-[#A1A1AA]">
          Loading workspace…
        </div>
      }
    >
      <WelcomeContent />
    </Suspense>
  );
}

