"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import ParticleText from "@/components/ParticleText";
import SpecularButton from "@/components/SpecularButton";
import Threads from "@/components/Threads";
import { TypingText } from "@/components/ui/TypingText";

const SUPPORTING_DESCRIPTION =
  "Manage suppliers, compare quotations, control purchasing approvals, and track every purchase — all from one intelligent platform.";

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const heroBgRef = useRef<HTMLDivElement | null>(null);
  const threadsLayerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const heroInView = useInView(contentRef, { once: true, amount: 0.15 });

  useEffect(() => {
    const layer = threadsLayerRef.current;
    const container = heroBgRef.current;
    if (!layer || !container) return;

    if (prefersReducedMotion) {
      layer.style.opacity = "1";
      return;
    }

    let rafId = 0;

    const applyFade = () => {
      rafId = 0;
      const rect = container.getBoundingClientRect();
      const fadeSpan = Math.max(1, rect.height * 0.85);
      const progress = Math.min(1, Math.max(0, -rect.top / fadeSpan));
      const nextOpacity = Math.pow(1 - progress, 1.45);
      layer.style.opacity = nextOpacity.toFixed(3);
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = window.requestAnimationFrame(applyFade);
    };

    applyFade();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [prefersReducedMotion]);

  const [isMobile, setIsMobile] = useState(false);
  const [typingDone, setTypingDone] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const handleTypingComplete = useCallback(() => {
    setTypingDone(true);
  }, []);

  const showCtas = Boolean(prefersReducedMotion) || typingDone;

  return (
    <>
      {/* Atmospheric React Bits Threads Background (fades smoothly on scroll beyond Hero) */}
      <div
        ref={heroBgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[var(--section-hero-bg)]"
      >
        <div
          ref={threadsLayerRef}
          className="absolute inset-0 will-change-[opacity]"
        >
          <Threads
            color="#A1A1AA"
            lineCount={isMobile ? 54 : 90}
            thickness={0.6}
            softness={1.3}
            amplitude={1.7}
            distance={0.4}
            waves={1.05}
            speed={0.6}
            split={0.04}
            fray={0.5}
            angle={25}
            taper={0.85}
            brightness={0.7}
            parting={0}
            enableMouseInteraction={!isMobile && !prefersReducedMotion}
            fade={0}
            opacity={0.4}
            paused={Boolean(prefersReducedMotion)}
          />
        </div>

        {/* Subtle contrast vignette keeping ParticleText and copy crisp */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_28%_50%,rgba(5,5,5,0.56)_0%,rgba(5,5,5,0.16)_60%,rgba(5,5,5,0.72)_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050505]/70 via-transparent to-[#050505]" />
      </div>

      {/* Single-column, left-aligned hero composition */}
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div ref={contentRef} className="max-w-4xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#A1A1AA]">
            INTELLIGENT PROCUREMENT PLATFORM
          </p>

          {/* Accessible semantic H1 paired with the interactive ParticleText canvas */}
          <h1 className="sr-only">Procurement, without the chaos.</h1>
          <div
            aria-hidden="true"
            className="mt-4 h-[195px] w-full text-[#FFFFFF] sm:h-[215px] lg:h-[235px]"
          >
            <ParticleText
              text="Procurement, without the chaos."
              particleSize={2.2}
              density={4}
              color="currentColor"
              highlightColor="#ff5a36"
              highlightMode="motion"
              shape="circle"
              intro="gather"
              scatter={190}
              gatherDuration={1600}
              stagger={420}
              clickBurst
              burstStrength={1}
              pointerRepel={42}
              repelRadius={120}
              idleDrift={0.8}
              trigger="mount"
              fontSize="clamp(2.5rem, 5.5vw, 4.5rem)"
              fontWeight={800}
              fontFamily="inherit"
              textAlign="left"
              lineHeight={1.08}
              waitUntilVisible
              glow
            />
          </div>

          {/* Stage 2: Typing description after headline gathers */}
          <TypingText
            text={SUPPORTING_DESCRIPTION}
            start={heroInView}
            startDelayMs={1250}
            charIntervalMs={13}
            cursorHideDelayMs={650}
            onComplete={handleTypingComplete}
            className="mt-5 max-w-2xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg"
          />

          {/* Stage 3: CTA buttons fade up after description finishes (always functional) */}
          <motion.div
            initial={false}
            animate={
              showCtas
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 10 }
            }
            transition={{ duration: 0.42, ease: "easeOut" }}
            className="mt-10 flex flex-col gap-3.5 sm:flex-row sm:items-center"
          >
            <SpecularButton
              href="/#solutions"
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
              Explore the Platform
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </SpecularButton>
            <Link
              href="/#ai-intelligence"
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/15 bg-[#111114] px-6 py-3 text-sm font-medium text-[#FFFFFF] transition-colors hover:border-white/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#08080B]"
            >
              Discover AI Intelligence
            </Link>
          </motion.div>
        </div>
      </div>
    </>
  );
}
