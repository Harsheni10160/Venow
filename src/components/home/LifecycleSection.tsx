"use client";

import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import { LIFECYCLE_STAGES } from "@/lib/homepage-data";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    () =>
      typeof window !== "undefined" ? window.matchMedia(query).matches : false,
    () => false
  );
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function LifecycleSection() {
  const pinTriggerRef = useRef<HTMLDivElement | null>(null);
  const timelineWrapRef = useRef<HTMLDivElement | null>(null);
  const trackWrapRef = useRef<HTMLDivElement | null>(null);
  const beamLineRef = useRef<HTMLDivElement | null>(null);
  const beamHeadRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);

  const trackLengthRef = useRef<number>(0);
  const thresholdsRef = useRef<number[]>(
    LIFECYCLE_STAGES.map((_, idx) =>
      LIFECYCLE_STAGES.length > 1 ? idx / (LIFECYCLE_STAGES.length - 1) : 0
    )
  );
  const progressRef = useRef<number>(0);

  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  useLayoutEffect(() => {
    const stageEl = pinTriggerRef.current;
    const timelineWrap = timelineWrapRef.current;
    const trackWrap = trackWrapRef.current;
    const beamLine = beamLineRef.current;
    const beamHead = beamHeadRef.current;

    if (!stageEl || !timelineWrap || !trackWrap || !beamLine || !beamHead) {
      return undefined;
    }

    const applyProgress = (rawProgress: number) => {
      const p = clamp01(rawProgress);
      progressRef.current = p;

      stageEl.dataset.beamProgress = p.toFixed(4);
      beamLine.style.transform = `scaleX(${p})`;
      beamHead.style.transform = `translate3d(${p * trackLengthRef.current}px, 0, 0)`;

      const isEdgeVisible = p > 0.002 && p < 0.998;
      beamHead.style.opacity = isEdgeVisible ? "1" : p >= 0.998 ? "0.7" : "0";

      const thresholds = thresholdsRef.current;
      const lastIndex = thresholds.length - 1;

      nodeRefs.current.forEach((nodeEl, index) => {
        if (!nodeEl) return;
        const threshold = thresholds[index] ?? 0;

        let start = Math.max(0, threshold - 0.045);
        let end = threshold;
        if (index === 0) {
          start = 0.005;
          end = 0.04;
        } else if (index === lastIndex) {
          start = 0.935;
          end = 0.98;
        }

        const span = Math.max(0.01, end - start);
        const lit = clamp01((p - start) / span);

        const borderAlpha = (0.14 + 0.78 * lit).toFixed(3);
        const textAlpha = (0.42 + 0.58 * lit).toFixed(3);
        const glowRadius = Math.round(14 * lit);
        const glowAlpha = (0.24 * lit).toFixed(3);

        nodeEl.style.borderColor = `rgba(255, 255, 255, ${borderAlpha})`;
        nodeEl.style.color = `rgba(255, 255, 255, ${textAlpha})`;
        nodeEl.style.boxShadow =
          lit > 0.02
            ? `0 0 ${glowRadius}px rgba(255, 255, 255, ${glowAlpha})`
            : "none";
        nodeEl.dataset.illuminated = lit >= 0.85 ? "true" : "false";
        nodeEl.dataset.threshold = threshold.toFixed(4);
      });
    };

    const measureGeometry = () => {
      const wrapRect = timelineWrap.getBoundingClientRect();
      const firstNode = nodeRefs.current[0];
      const lastNode = nodeRefs.current[LIFECYCLE_STAGES.length - 1];
      if (!wrapRect.width || !firstNode || !lastNode) return;

      const firstRect = firstNode.getBoundingClientRect();
      const lastRect = lastNode.getBoundingClientRect();

      const firstCenterX = firstRect.left - wrapRect.left + firstRect.width / 2;
      const lastCenterX = lastRect.left - wrapRect.left + lastRect.width / 2;
      const trackLen = Math.max(1, lastCenterX - firstCenterX);

      trackWrap.style.left = `${firstCenterX}px`;
      trackWrap.style.width = `${trackLen}px`;
      trackLengthRef.current = trackLen;

      thresholdsRef.current = nodeRefs.current.map((nodeEl, index) => {
        if (!nodeEl) {
          return LIFECYCLE_STAGES.length > 1
            ? index / (LIFECYCLE_STAGES.length - 1)
            : 0;
        }
        const rect = nodeEl.getBoundingClientRect();
        const centerX = rect.left - wrapRect.left + rect.width / 2;
        return clamp01((centerX - firstCenterX) / trackLen);
      });

      applyProgress(progressRef.current);
    };

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        measureGeometry();
        applyProgress(0);

        const trigger = ScrollTrigger.create({
          trigger: stageEl,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 2)}`,
          pin: true,
          pinSpacing: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            applyProgress(self.progress);
          },
        });

        let resizeFrame = 0;
        const observer =
          typeof ResizeObserver === "undefined"
            ? null
            : new ResizeObserver(() => {
                window.cancelAnimationFrame(resizeFrame);
                resizeFrame = window.requestAnimationFrame(() => {
                  measureGeometry();
                  ScrollTrigger.refresh();
                });
              });
        observer?.observe(timelineWrap);

        const rafId = window.requestAnimationFrame(() => {
          measureGeometry();
          ScrollTrigger.refresh();
        });
        document.fonts
          ?.ready?.then(() => {
            measureGeometry();
            ScrollTrigger.refresh();
          })
          .catch(() => {});

        return () => {
          window.cancelAnimationFrame(rafId);
          window.cancelAnimationFrame(resizeFrame);
          observer?.disconnect();
          trigger.kill();
        };
      }
    );

    if (prefersReducedMotion) {
      measureGeometry();
      applyProgress(1);
    }

    return () => {
      mm.revert();
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={pinTriggerRef}
      id="lifecycle-stage"
      data-beam-progress={prefersReducedMotion ? "1.0000" : "0.0000"}
      className="mx-auto max-w-7xl px-5 sm:px-8 lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:pb-12 lg:pt-20"
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="max-w-2xl"
      >
        <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#A1A1AA]">
          COMPLETE PROCUREMENT VISIBILITY
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-[#FFFFFF] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
          From purchase request to invoice verification.
        </h2>
        <p className="mt-4 text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
          VENOW keeps procurement activities connected, giving teams better
          visibility into every stage of purchasing.
        </p>
      </motion.div>

      {/* Desktop 7-stage horizontal timeline (Phase 1: scroll-driven light beam + node illumination) */}
      <div
        ref={timelineWrapRef}
        data-testid="lifecycle-desktop-timeline"
        className="relative mt-14 hidden lg:block"
      >
        {/* Base dim wire + white scrubbed beam + 12px glowing leading head */}
        <div
          ref={trackWrapRef}
          aria-hidden="true"
          data-testid="lifecycle-beam-track"
          className="pointer-events-none absolute top-5 h-px bg-white/15"
        >
          <div
            ref={beamLineRef}
            data-testid="lifecycle-beam-line"
            style={{
              transformOrigin: "left center",
              transform: prefersReducedMotion ? "scaleX(1)" : "scaleX(0)",
            }}
            className="h-full w-full bg-white/90"
          />

          <div
            ref={beamHeadRef}
            data-testid="lifecycle-beam-head"
            style={{
              opacity: prefersReducedMotion ? 0 : 0,
              transform: "translate3d(0px, 0, 0)",
            }}
            className="pointer-events-none absolute -left-[6px] top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-white shadow-[0_0_12px_3px_rgba(255,255,255,0.75)] blur-[0.5px]"
          />
        </div>

        <ol className="grid grid-cols-7 gap-3">
          {LIFECYCLE_STAGES.map((stage, index) => (
            <li key={stage.step} className="relative flex flex-col">
              <div
                ref={(el) => {
                  nodeRefs.current[index] = el;
                }}
                data-testid={`lifecycle-node-${stage.step}`}
                data-illuminated={prefersReducedMotion ? "true" : "false"}
                style={
                  prefersReducedMotion
                    ? {
                        borderColor: "rgba(255, 255, 255, 0.92)",
                        color: "rgba(255, 255, 255, 1)",
                        boxShadow: "0 0 14px rgba(255, 255, 255, 0.24)",
                      }
                    : {
                        borderColor: "rgba(255, 255, 255, 0.14)",
                        color: "rgba(255, 255, 255, 0.42)",
                        boxShadow: "none",
                      }
                }
                className="relative z-10 flex h-10 w-10 items-center justify-center rounded-lg border bg-[var(--surface-card-alt)] font-mono text-xs font-semibold"
              >
                {stage.step}
              </div>
              <div className="mt-4 flex-1 rounded-xl border border-[var(--line-border)] bg-[var(--surface-card-alt)] p-4">
                <h3 className="text-sm font-semibold text-[#FFFFFF]">
                  {stage.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                  {stage.summary}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Tablet & Mobile vertical timeline (preserved for Phase 3) */}
      <div className="relative mt-12 lg:hidden">
        <div
          aria-hidden="true"
          className="absolute bottom-4 left-4 top-4 w-px bg-white/15"
        >
          <motion.div
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.85, ease: "easeOut" }}
            style={{ transformOrigin: "top" }}
            className="h-full w-full bg-white/60"
          />
        </div>

        <ol className="space-y-4">
          {LIFECYCLE_STAGES.map((stage, index) => (
            <motion.li
              key={stage.step}
              initial={{ opacity: 0, x: -8 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.35,
                delay: index * 0.05,
                ease: "easeOut",
              }}
              className="flex items-start gap-4"
            >
              <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--line-border-strong)] bg-[var(--surface-card-alt)] font-mono text-xs font-semibold text-[#FFFFFF]">
                {stage.step}
              </div>
              <div className="flex-1 rounded-xl border border-[var(--line-border)] bg-[var(--surface-card-alt)] p-4">
                <h3 className="text-sm font-semibold text-[#FFFFFF]">
                  {stage.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                  {stage.summary}
                </p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </div>
  );
}
