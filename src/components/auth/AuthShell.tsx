import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

interface AuthShellProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footerLink?: {
    prompt: string;
    label: string;
    href: string;
  };
  maxWidth?: "sm" | "md" | "lg";
}

const WIDTH_CLASS = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
} as const;

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footerLink,
  maxWidth = "md",
}: AuthShellProps) {
  return (
    <div className="relative flex min-h-screen flex-col bg-transparent text-[#FFFFFF]">
      <header className="relative z-10 border-b border-white/10 bg-[#050505]/75 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <BrandLogo href="/" />
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-[#111114] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-white/25 hover:text-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to homepage</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-12 sm:px-8 sm:py-16">
        <div className={`w-full ${WIDTH_CLASS[maxWidth]}`}>
          <div className="rounded-2xl border border-white/12 bg-[#111114]/95 p-6 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.92)] backdrop-blur-sm sm:p-9">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#A1A1AA]">
                {eyebrow}
              </p>
              <h1 className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-[#FFFFFF] sm:text-3xl">
                {title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                {description}
              </p>
            </div>

            <div className="mt-7">{children}</div>

            {footerLink ? (
              <p className="mt-6 border-t border-white/10 pt-5 text-center text-sm text-[#A1A1AA]">
                {footerLink.prompt}{" "}
                <Link
                  href={footerLink.href}
                  className="font-medium text-[#FFFFFF] underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
                >
                  {footerLink.label}
                </Link>
              </p>
            ) : null}
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-[#050505]/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-5 py-5 text-xs text-[#71717A] sm:flex-row sm:items-center sm:px-8">
          <span>Procurement, without the chaos.</span>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-[#A1A1AA]">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-[#A1A1AA]">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

