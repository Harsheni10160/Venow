import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Building2,
  ClipboardCheck,
  FileSearch,
  FileText,
  LogOut,
  PackageCheck,
  Receipt,
  ShieldCheck,
  Users,
} from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { requireWorkspaceAuth } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Workspace | VENOW",
  description: "Authenticated VENOW procurement operations workspace.",
};

const WORKSPACE_MODULES = [
  {
    code: "01",
    title: "Supplier Management",
    description:
      "Centralized supplier profiles, qualification status, and contact directories.",
    icon: Users,
  },
  {
    code: "02",
    title: "Purchase Requests",
    description:
      "Structured internal purchasing requisitions linked to production demand.",
    icon: FileText,
  },
  {
    code: "03",
    title: "AI Quotation Intelligence",
    description:
      "Automated quotation extraction with deterministic field checks and human decision control.",
    icon: FileSearch,
  },
  {
    code: "04",
    title: "Purchase Approvals",
    description:
      "Threshold-based sign-off rules and traceable purchasing authorization.",
    icon: ClipboardCheck,
  },
  {
    code: "05",
    title: "Orders & Goods Receipts",
    description:
      "Purchase order tracking matched against inbound manufacturing deliveries.",
    icon: PackageCheck,
  },
  {
    code: "06",
    title: "Invoice Verification",
    description:
      "Three-way alignment across purchase order, delivery receipt, and supplier invoice.",
    icon: Receipt,
  },
] as const;

async function WorkspaceContent() {
  const auth = await requireWorkspaceAuth();

  return (
    <div className="flex min-h-screen flex-col bg-[#050505] text-[#FFFFFF]">
      <header className="border-b border-white/10 bg-[#08080B]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <BrandLogo href="/" />
            <span
              aria-hidden="true"
              className="hidden h-4 w-px bg-white/15 sm:block"
            />
            <span className="hidden items-center gap-1.5 font-mono text-xs text-[#A1A1AA] sm:inline-flex">
              <Building2 className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
              <span>{auth.company.name}</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right md:block">
              <p className="text-xs font-medium text-[#FFFFFF]">
                {auth.user.fullName}
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
                {auth.role}
                {auth.user.jobRole ? ` · ${auth.user.jobRole}` : ""}
              </p>
            </div>

            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-[#111114] px-3 py-1.5 text-xs font-medium text-[#E4E4E7] transition-colors hover:border-white/35 hover:text-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log out</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8 sm:py-12">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#A1A1AA]">
              PROCUREMENT WORKSPACE · {auth.company.slug.toUpperCase()}
            </p>
            <h1 className="mt-2.5 text-3xl font-semibold tracking-[-0.025em] text-[#FFFFFF] sm:text-4xl">
              {auth.company.name}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A1A1AA]">
              Signed in as{" "}
              <span className="text-[#FFFFFF]">{auth.user.email}</span>. Your
              authenticated procurement workspace is active and isolated to your
              organization.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-[#10B981]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Verified Session · {auth.role}</span>
            </span>
            <Link
              href="/"
              className="inline-flex min-h-9 items-center rounded-lg border border-white/12 bg-[#111114] px-3.5 py-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-white/30 hover:text-[#FFFFFF]"
            >
              Public homepage
            </Link>
          </div>
        </div>

        <section
          aria-label="Workspace procurement capabilities"
          className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {WORKSPACE_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.code}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111114] p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#151518] text-[#FFFFFF]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs tracking-[0.16em] text-[#71717A]">
                      {mod.code}
                    </span>
                  </div>
                  <h2 className="mt-5 text-base font-semibold text-[#FFFFFF]">
                    {mod.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                    {mod.description}
                  </p>
                </div>

                <p className="mt-5 border-t border-white/8 pt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
                  Workspace module ready
                </p>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}

export default function WorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#050505] font-mono text-xs uppercase tracking-[0.2em] text-[#A1A1AA]">
          Verifying workspace session…
        </div>
      }
    >
      <WorkspaceContent />
    </Suspense>
  );
}

