import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, LogIn, ShieldCheck, UserPlus } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { getCurrentAuthSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Get Started | VENOW",
  description:
    "Create your VENOW procurement workspace or log in to an existing account.",
};

async function ActiveSessionBanner() {
  const auth = await getCurrentAuthSession();
  if (!auth) return null;

  const destination = auth.user.onboardingCompletedAt
    ? "/workspace"
    : "/welcome";

  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm">
      <div className="flex items-center gap-2 text-emerald-100">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#10B981]" aria-hidden="true" />
        <span>
          Signed in as{" "}
          <strong className="font-semibold text-[#FFFFFF]">
            {auth.user.firstName}
          </strong>{" "}
          ({auth.company.name})
        </span>
      </div>
      <Link
        href={destination}
        className="inline-flex items-center gap-1.5 font-semibold text-[#FFFFFF] underline decoration-white/30 underline-offset-4 hover:decoration-white"
      >
        <span>Continue to workspace</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}

export default function GetStartedPage() {
  return (
    <AuthShell
      eyebrow="WORKSPACE ACCESS"
      title="Get started with VENOW"
      description="Intelligence behind every purchase. Choose how you would like to continue."
      maxWidth="lg"
    >
      <Suspense fallback={null}>
        <ActiveSessionBanner />
      </Suspense>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/signup"
          className="group flex flex-col justify-between rounded-2xl border border-white/15 bg-[#151518] p-6 transition-colors hover:border-white/35 hover:bg-[#19191E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <div>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-[#111114] text-[#FFFFFF]">
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#A1A1AA]">
              NEW TO VENOW?
            </p>
            <h2 className="mt-1.5 text-lg font-semibold text-[#FFFFFF]">
              Create an account
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
              Register your work profile and provision a dedicated procurement
              workspace for your company.
            </p>
          </div>

          <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#FFFFFF]">
            <span>Create workspace account</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </Link>

        <Link
          href="/login"
          className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0C0C0E] p-6 transition-colors hover:border-white/30 hover:bg-[#141418] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <div>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-[#151518] text-[#FFFFFF]">
              <LogIn className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#A1A1AA]">
              ALREADY HAVE AN ACCOUNT?
            </p>
            <h2 className="mt-1.5 text-lg font-semibold text-[#FFFFFF]">
              Log in
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
              Sign in with your work email and password to return to your
              procurement workspace.
            </p>
          </div>

          <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#FFFFFF]">
            <span>Sign in to workspace</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </Link>
      </div>
    </AuthShell>
  );
}
