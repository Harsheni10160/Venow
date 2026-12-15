"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import MagicRings from "@/components/MagicRings";
import { Navbar } from "@/components/layout/Navbar";

interface TravelMetrics {
  deltaX: number;
  deltaY: number;
  endScale: number;
}

export function IntroExperience() {
  const introRef = useRef<HTMLDivElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const wordmarkInnerRef = useRef<HTMLSpanElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const [navInteractive, setNavInteractive] = useState(false);
  const [metrics, setMetrics] = useState<TravelMetrics>({
    deltaX: 0,
    deltaY: 0,
    endScale: 0.25,
  });

  const measure = useCallback(() => {
    const slot = slotRef.current;
    const wordmark = wordmarkInnerRef.current;
    if (!slot || !wordmark) return;

    const slotRect = slot.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w0 = wordmark.offsetWidth;
    const computedSize = parseFloat(getComputedStyle(wordmark).fontSize) || 72;
    const endScale = Math.min(1, 18 / computedSize);

    const endCenterX = slotRect.left + (w0 * endScale) / 2;
    const endCenterY = slotRect.top + slotRect.height / 2;

    setMetrics({
      deltaX: endCenterX - vw / 2,
      deltaY: endCenterY - vh / 2,
      endScale,
    });
  }, []);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    const slot = slotRef.current;
    const onResize = () => measure();
    window.addEventListener("resize", onResize, { passive: true });

    let ro: ResizeObserver | null = null;
    if (slot && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(measure);
      ro.observe(slot);
    }

    return () => {
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
    };
  }, [measure]);

  const { scrollYProgress } = useScroll({
    target: introRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    mass: 0.45,
  });

  const effectiveProgress = prefersReducedMotion ? scrollYProgress : smoothProgress;

  useMotionValueEvent(effectiveProgress, "change", (latest) => {
    const ready = latest >= 0.68;
    setNavInteractive((prev) => (prev !== ready ? ready : prev));
  });

  // Synchronized scroll-linked transforms
  const wordmarkX = useTransform(
    effectiveProgress,
    [0.06, 0.9],
    [0, metrics.deltaX]
  );
  const wordmarkY = useTransform(
    effectiveProgress,
    [0.06, 0.9],
    [0, metrics.deltaY]
  );
  const wordmarkScale = useTransform(
    effectiveProgress,
    [0.06, 0.9],
    [1, metrics.endScale]
  );

  const ringsOpacity = useTransform(effectiveProgress, [0, 0.82], [1, 0]);
  const ringsScale = useTransform(
    effectiveProgress,
    [0, 0.85],
    [1, prefersReducedMotion ? 1 : 0.86]
  );

  const supportingOpacity = useTransform(effectiveProgress, [0, 0.28], [1, 0]);
  const supportingY = useTransform(
    effectiveProgress,
    [0, 0.28],
    [0, prefersReducedMotion ? 0 : -14]
  );

  const scrollCueOpacity = useTransform(effectiveProgress, [0, 0.2], [1, 0]);
  const navVisibility = useTransform(effectiveProgress, [0.58, 0.94], [0, 1]);

  const handleWordmarkClick = () => {
    if (navInteractive) {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  };

  return (
    <>
      <Navbar
        ref={slotRef}
        useSharedBrandSlot
        visibilityProgress={navVisibility}
        isInteractive={navInteractive}
      />

      {/* Single continuous shared VENOW wordmark travelling from center to top-left navbar */}
      <div
        className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center"
        aria-hidden={!navInteractive}
      >
        <motion.div
          style={{
            x: wordmarkX,
            y: wordmarkY,
            scale: wordmarkScale,
          }}
          className="origin-center will-change-transform"
        >
          <button
            type="button"
            onClick={handleWordmarkClick}
            tabIndex={navInteractive ? 0 : -1}
            aria-label={navInteractive ? "VENOW — scroll to top" : "VENOW"}
            className={`block bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded ${
              navInteractive ? "pointer-events-auto cursor-pointer" : "pointer-events-none"
            }`}
          >
            <span
              ref={wordmarkInnerRef}
              className="block select-none text-[clamp(2.75rem,8vw,5.5rem)] font-bold leading-none tracking-[0.22em] text-[#FFFFFF]"
            >
              VENOW
            </span>
          </button>
        </motion.div>
      </div>

      {/* Full-viewport Introduction Stage with Sticky 100svh Canvas */}
      <div
        ref={introRef}
        className="relative h-[150svh] bg-[var(--section-intro-bg)]"
      >
        <div className="sticky top-0 flex h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-[var(--section-intro-bg)]">
          {/* React Bits MagicRings WebGL Background */}
          <motion.div
            style={{ opacity: ringsOpacity, scale: ringsScale }}
            className="absolute inset-0 will-change-transform"
          >
            <div className="relative h-full w-full">
              <MagicRings
                color="#ffffff"
                colorTwo="#a1a1aa"
                motion="breathe"
                ringCount={6}
                speed={prefersReducedMotion ? 0 : 1}
                lineThickness={2}
                glow={1}
                intro={false}
                hoverScale={1.2}
                clickBurst={!prefersReducedMotion}
              />
            </div>

            {/* Restrained vignette keeping wordmark as undisputed focal point */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(8,8,11,0.2)_0%,transparent_48%,rgba(8,8,11,0.72)_100%)]"
            />
          </motion.div>

          {/* Supporting Brand Line below central wordmark */}
          <motion.p
            style={{ opacity: supportingOpacity, y: supportingY }}
            className="pointer-events-none relative z-10 mt-28 px-4 text-center font-mono text-[11px] uppercase tracking-[0.28em] text-[#A1A1AA] sm:mt-36 sm:text-xs"
          >
            INTELLIGENCE BEHIND EVERY PURCHASE
          </motion.p>

          {/* Minimal Scroll Invitation */}
          <motion.div
            style={{ opacity: scrollCueOpacity }}
            className="pointer-events-none absolute inset-x-0 bottom-8 z-10 flex flex-col items-center gap-2 text-center"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#A1A1AA]">
              SCROLL TO EXPLORE
            </span>
            <motion.span
              animate={
                prefersReducedMotion ? undefined : { y: [0, 5, 0] }
              }
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <ArrowDown
                className="h-3.5 w-3.5 text-[#FFFFFF]/75"
                aria-hidden="true"
              />
            </motion.span>
          </motion.div>
        </div>
      </div>
    </>
  );
}
