import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "Privacy Policy | VENOW",
  description: "VENOW privacy notice for the public marketing website.",
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#08080B] text-[#FFFFFF]">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 pt-32 pb-20 sm:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#A1A1AA]">
          LEGAL
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-[#FFFFFF]">
          Privacy Policy
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
          This public VENOW homepage operates without user accounts, backend
          APIs, or personal data collection.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center rounded-lg border border-white/15 bg-[#111114] px-4 py-2 text-sm font-medium text-[#FFFFFF] transition-colors hover:border-white/35"
        >
          Return to VENOW
        </Link>
      </main>
      <Footer />
    </div>
  );
}
