import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "Get Started | VENOW",
  description:
    "Early access and workspace overview for the VENOW procurement management platform.",
};

export default function GetStartedPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#08080B] text-[#FFFFFF]">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-5 pt-28 pb-20 sm:px-8">
        <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-[#111114] p-8 sm:p-10">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#A1A1AA]">
            EARLY ACCESS PREVIEW
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#FFFFFF]">
            Start with VENOW
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
            This public showcase demonstrates VENOW&apos;s procurement platform
            and AI Quotation Intelligence workflow. Account registration and
            workspace provisioning are not active on this marketing preview.
          </p>

          <ul className="mt-6 space-y-2.5 text-sm text-[#FFFFFF]">
            <li className="flex items-center gap-2.5">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#FFFFFF]"
                aria-hidden="true"
              />
              <span>Centralized supplier records, requests, and approvals</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#FFFFFF]"
                aria-hidden="true"
              />
              <span>AI Quotation Intelligence with human validation</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#FFFFFF]"
                aria-hidden="true"
              />
              <span>Purchase orders, goods receipts, and invoice verification</span>
            </li>
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/#ai-intelligence"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#08080B] transition-colors hover:bg-zinc-200"
            >
              Explore AI Intelligence
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#18181B] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:border-white/35"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to homepage
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
