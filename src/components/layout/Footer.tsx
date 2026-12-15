import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { FOOTER_LINKS } from "@/lib/homepage-data";

export function Footer() {
  return (
    <footer className="theme-dark border-t border-[var(--line-border)] bg-[var(--section-footer-bg)] text-[var(--ink-secondary)]">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-14">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <BrandLogo href="/" />
            <p className="mt-3 text-sm text-[#A1A1AA]">
              Procurement, without the chaos.
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap gap-x-6 gap-y-2.5 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[#A1A1AA] transition-colors hover:text-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© 2026 VENOW. All rights reserved.</p>
          <p className="font-mono uppercase tracking-[0.14em]">
            Intelligence behind every purchase.
          </p>
        </div>
      </div>
    </footer>
  );
}
