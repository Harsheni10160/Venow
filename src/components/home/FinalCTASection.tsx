"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import ShapeGrid from "@/components/ShapeGrid";
import SpecularButton from "@/components/SpecularButton";

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => { };
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    () =>
      typeof window !== "undefined" ? window.matchMedia(query).matches : false,
    () => false
  );
}

export function FinalCTASection() {
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const isMobile = useMediaQuery("(max-width: 767px)");
  const isTablet = useMediaQuery("(min-width: 768px) and (max-width: 1023px)");

  const cellSize = isMobile ? 48 : isTablet ? 36 : 40;

  return (
    <>
      {/* ShapeGrid interactive canvas layer scoped strictly to Final CTA */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[var(--section-cta-bg)]"
      >
        <ShapeGrid
          shape="square"
          direction="diagonal"
          lineColor="#2a2734"
          hoverColor="#ffffff"
          hoverFillColor="#ffffff"
          fillOpacity={0.15}
          cellSize={cellSize}
          speed={prefersReducedMotion ? 0 : isMobile ? 0.25 : 0.5}
          tiltX={0}
          tiltY={0}
          rainbow={false}
          glow={isMobile ? 0 : 0.25}
          fade={1}
          intro={!isMobile && !prefersReducedMotion}
          clickCascade={!isMobile && !prefersReducedMotion}
          paused={prefersReducedMotion}
          dpr={isMobile ? 1 : undefined}
        />

        {/* Smooth top melt from About (#0C0C0E) into #050505 */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-28"
          style={{
            background:
              "linear-gradient(to bottom, var(--section-about-bg), rgba(5, 5, 5, 0.7), transparent)",
          }}
        />

        {/* Soft contrast vignette around center copy & footer boundary */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(5, 5, 5, 0.58) 0%, rgba(5, 5, 5, 0.16) 58%, rgba(5, 5, 5, 0.88) 100%)",
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[var(--section-cta-bg)] to-transparent" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 mx-auto max-w-3xl px-5 text-center sm:px-8"
      >
        <p className="font-mono text-xs font-medium uppercase tracking-[0.22em] text-[#A1A1AA]">
          PROCUREMENT, WITHOUT THE CHAOS
        </p>
        <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#FFFFFF] sm:text-4xl lg:text-5xl lg:leading-[1.08]">
          Bring intelligence to every purchase.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
          Make procurement more organized, transparent, and manageable with
          VENOW.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
          <SpecularButton
            href="/get-started"
            size="lg"
            radius={18}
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
            followMouse={!prefersReducedMotion && !isMobile}
            proximity={250}
            className="w-full sm:w-auto"
          >
            Get Started
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </SpecularButton>
          <Link
            href="/#platform"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-lg border border-white/15 bg-[#111114] px-7 py-3 text-sm font-medium text-[#FFFFFF] transition-colors hover:border-white/35 sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#08080B]"
          >
            Explore the Platform
          </Link>
        </div>
      </motion.div>
    </>
  );
}
