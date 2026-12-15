"use client";

import { forwardRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion, type MotionValue } from "motion/react";
import SpecularButton from "@/components/SpecularButton";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { NAV_LINKS } from "@/lib/homepage-data";

interface NavbarProps {
  /**
   * When rendered on the homepage alongside IntroExperience, the shared
   * travelling wordmark settles into the top-left slot, so Navbar renders an
   * empty sizing target instead of a duplicate static wordmark.
   */
  useSharedBrandSlot?: boolean;
  visibilityProgress?: MotionValue<number>;
  isInteractive?: boolean;
}

export const Navbar = forwardRef<HTMLDivElement, NavbarProps>(function Navbar(
  { useSharedBrandSlot = false, visibilityProgress, isInteractive = true },
  slotRef
) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMenu = () => setMobileOpen(false);

  const headerContent = (
    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
      {useSharedBrandSlot ? (
        <div
          ref={slotRef}
          aria-hidden="true"
          className="h-7 w-[104px] shrink-0"
        />
      ) : (
        <BrandLogo href="/" />
      )}

      <div className="hidden items-center gap-8 md:flex">
        <nav aria-label="Primary navigation">
          <ul className="flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  tabIndex={isInteractive ? 0 : -1}
                  className="text-sm font-medium text-[#A1A1AA] transition-colors hover:text-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded px-1 py-0.5"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <SpecularButton
          href="/get-started"
          tabIndex={isInteractive ? 0 : -1}
          size="sm"
          radius={14}
          tint="#ffffff"
          tintOpacity={0.04}
          textColor="#f5f5f5"
          lineColor="#ffffff"
          baseColor="#525252"
          intensity={1}
          idleIntensity={0.35}
          shineSize={10}
          shineFade={34}
          thickness={1.2}
          glow={1}
          followMouse
          proximity={250}
        >
          Get Started
        </SpecularButton>
      </div>

      <button
        type="button"
        onClick={() => setMobileOpen((prev) => !prev)}
        tabIndex={isInteractive ? 0 : -1}
        aria-expanded={mobileOpen}
        aria-controls="venow-mobile-nav"
        aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#111114] text-[#FFFFFF] transition-colors hover:border-white/35 md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
    </div>
  );

  return (
    <motion.header
      style={visibilityProgress ? { opacity: visibilityProgress } : undefined}
      className={`fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#08080B]/85 backdrop-blur-md transition-colors ${isInteractive ? "pointer-events-auto" : "pointer-events-none"
        }`}
    >
      {headerContent}

      <AnimatePresence>
        {mobileOpen && isInteractive ? (
          <motion.nav
            id="venow-mobile-nav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden border-t border-white/10 bg-[#08080B] px-5 py-4 sm:px-8 md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={closeMenu}
                    className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-[#A1A1AA] transition-colors hover:bg-[#111114] hover:text-[#FFFFFF]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-3 border-t border-white/10 pt-3">
              <SpecularButton
                href="/get-started"
                onClick={closeMenu}
                size="sm"
                radius={14}
                tint="#ffffff"
                tintOpacity={0.04}
                textColor="#f5f5f5"
                lineColor="#ffffff"
                baseColor="#525252"
                intensity={1}
                idleIntensity={0.35}
                shineSize={10}
                shineFade={34}
                thickness={1.2}
                glow={1}
                followMouse={false}
                className="min-h-11 w-full"
              >
                Get Started
              </SpecularButton>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </motion.header>
  );
});
