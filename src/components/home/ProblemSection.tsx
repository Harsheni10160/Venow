"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { EyeOff, FileSpreadsheet, ShieldAlert, Users } from "lucide-react";
import {
  motion,
  useInView,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import SmokeType from "@/components/ui/SmokeType";
import StaggeredText from "@/components/ui/StaggeredText";
import { PROBLEM_ITEMS } from "@/lib/homepage-data";
import type { ProblemItem } from "@/types/homepage";

const PROBLEM_ICONS = {
  fragmented: Users,
  manual: FileSpreadsheet,
  approvals: ShieldAlert,
  visibility: EyeOff,
} as const;

const SCROLL_STOPS = [0.02, 0.33, 0.63, 0.91] as const;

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

interface StageCardProps {
  item: ProblemItem;
  index: number;
  isActive: boolean;
  stageInView: boolean;
  focusIndex: MotionValue<number>;
  exitScale: MotionValue<number>;
  isTablet: boolean;
}

function ProblemStageCard({
  item,
  index,
  isActive,
  stageInView,
  focusIndex,
  exitScale,
  isTablet,
}: StageCardProps) {
  const Icon = PROBLEM_ICONS[item.id as keyof typeof PROBLEM_ICONS] ?? Users;
  const stepLabel = String(index + 1).padStart(2, "0");

  // Offset relative to current center card (-3 .. +3)
  const offset = useTransform(focusIndex, (current) => index - current);

  const x = useTransform(
    offset,
    [-3, -2, -1, 0, 1, 2, 3],
    isTablet
      ? [-640, -475, -285, 0, 285, 475, 640]
      : [-880, -650, -390, 0, 390, 650, 880]
  );

  const z = useTransform(
    offset,
    [-3, -2, -1, 0, 1, 2, 3],
    isTablet
      ? [-220, -140, -68, 0, -68, -140, -220]
      : [-360, -230, -105, 0, -105, -230, -360]
  );

  const scale = useTransform(
    offset,
    [-3, -2, -1, 0, 1, 2, 3],
    isTablet
      ? [0.64, 0.74, 0.84, 1, 0.84, 0.74, 0.64]
      : [0.62, 0.72, 0.85, 1, 0.85, 0.72, 0.62]
  );

  const rawRotateY = useTransform(
    offset,
    [-3, -2, -1, 0, 1, 2, 3],
    isTablet
      ? [-18, -13, -8, 0, 8, 13, 18]
      : [-30, -22, -13, 0, 13, 22, 30]
  );

  const rotateY = useTransform(
    [rawRotateY, exitScale],
    ([deg, factor]: number[]) => deg * factor
  );

  const opacity = useTransform(
    offset,
    [-3, -2, -1, 0, 1, 2, 3],
    [0.06, 0.3, 0.68, 1, 0.68, 0.3, 0.06]
  );

  const zIndex = useTransform(
    offset,
    (val) => Math.round((4 - Math.min(3.5, Math.abs(val))) * 10)
  );

  const highlightOpacity = useTransform(
    [offset, exitScale],
    ([val, factor]: number[]) => {
      const proximity = Math.max(0, 1 - Math.abs(val) / 0.55);
      return proximity * Math.min(1, factor + 0.35);
    }
  );

  const inactiveDimOpacity = useTransform(
    offset,
    [-3, -2, -1, 0, 1, 2, 3],
    [0.62, 0.48, 0.28, 0, 0.28, 0.48, 0.62]
  );

  const shouldRevealText = isActive && stageInView;

  return (
    <motion.article
      data-active={isActive ? "true" : "false"}
      style={{
        x,
        z,
        scale,
        rotateY,
        opacity,
        zIndex,
        boxShadow: isActive
          ? isTablet
            ? "0 0 0 1px rgba(239, 242, 243, 0.79), 0 0 15px rgba(255, 255, 255, 0.88), 0 16px 44px rgba(0, 0, 0, 0.4)"
            : "0 0 0 1px rgba(184, 160, 160, 0.86), 0 0 15px rgba(219, 209, 209, 1), 0 18px 55px rgba(0, 0, 0, 0.45)"
          : "none",
      }}
      className={`problem-card absolute left-1/2 top-1/2 -ml-[175px] -mt-[126px] flex h-[252px] w-[350px] flex-col justify-between rounded-2xl border bg-[var(--surface-card)] p-6 transition-[border-color,box-shadow] duration-300 ease-out will-change-transform lg:-ml-[215px] lg:-mt-[138px] lg:h-[276px] lg:w-[430px] lg:p-8 ${isActive
        ? "is-active border-[rgba(16,185,129,0.35)]"
        : "border-[var(--line-border-card)]"
        }`}
    >
      {/* Active center card teal/indigo subtle edge wash & border accent */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: highlightOpacity }}
        className="pointer-events-none absolute inset-0 rounded-2xl border border-[rgba(16,185,129,0.22)] bg-[linear-gradient(135deg,rgba(16,185,129,0.065)_0%,rgba(99,102,241,0.035)_52%,rgba(255,255,255,0.02)_100%)]"
      />

      {/* Inactive card dimming layer to heighten depth separation */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: inactiveDimOpacity }}
        className="pointer-events-none absolute inset-0 rounded-2xl bg-[#050507]"
      />

      <div className="relative z-10 flex items-center justify-between">
        <span
          className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-colors duration-300 ${isActive
            ? "border-[rgba(16,185,129,0.28)] bg-[#18181B] text-[#FFFFFF]"
            : "border-white/15 bg-[#18181B] text-[#FFFFFF]"
            }`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="font-mono text-xs tracking-[0.2em] text-[#71717A]">
          {stepLabel}
        </span>
      </div>

      <div className="relative z-10 mt-6">
        <StaggeredText
          key={shouldRevealText ? `title-active-${index}` : `title-idle-${index}`}
          text={item.title}
          as="h3"
          segmentBy="words"
          staggerDirection="forward"
          direction="top"
          duration={0.55}
          delay={65}
          blur={true}
          respectReducedMotion={true}
          animate={shouldRevealText}
          className="text-xl font-semibold tracking-tight text-[#FFFFFF] lg:text-[1.35rem] lg:leading-snug"
        />
        <StaggeredText
          key={shouldRevealText ? `desc-active-${index}` : `desc-idle-${index}`}
          text={item.description}
          as="p"
          segmentBy="words"
          staggerDirection="forward"
          direction="top"
          duration={0.45}
          delay={35}
          initialDelay={110}
          blur={true}
          respectReducedMotion={true}
          animate={shouldRevealText}
          className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA] lg:text-[0.95rem]"
        />
      </div>
    </motion.article>
  );
}

interface ProgressStepProps {
  index: number;
  title: string;
  focusIndex: MotionValue<number>;
  onSelect: (index: number) => void;
}

function ProblemStepButton({
  index,
  title,
  focusIndex,
  onSelect,
}: ProgressStepProps) {
  const stepLabel = String(index + 1).padStart(2, "0");
  const activeOpacity = useTransform(focusIndex, (current) =>
    Math.max(0.35, 1 - Math.abs(index - current) * 0.65)
  );
  const barScale = useTransform(focusIndex, (current) =>
    Math.max(0, 1 - Math.abs(index - current))
  );

  return (
    <button
      type="button"
      onClick={() => onSelect(index)}
      className="group relative flex flex-col items-start gap-1.5 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-sm"
    >
      <motion.span
        style={{ opacity: activeOpacity }}
        className="font-mono text-[11px] tracking-[0.18em] text-[#FFFFFF] transition-opacity group-hover:opacity-100"
      >
        {stepLabel}
      </motion.span>
      <motion.span
        style={{ opacity: activeOpacity }}
        className="hidden text-xs font-medium text-[#A1A1AA] lg:inline"
      >
        {title}
      </motion.span>
      <span className="relative h-px w-full bg-white/10">
        <motion.span
          style={{ scaleX: barScale, transformOrigin: "left" }}
          className="absolute inset-0 block bg-white/80"
        />
      </span>
    </button>
  );
}

export function ProblemSection() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const isDesktopOrTablet = useMediaQuery("(min-width: 768px)");
  const isTablet = useMediaQuery("(min-width: 768px) and (max-width: 1023px)");

  const useInteractiveStage = isDesktopOrTablet && !prefersReducedMotion;
  const stageInView = useInView(stageRef, { amount: 0.25 });

  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    mass: 0.45,
  });

  // Piecewise plateaus give each card a clear spotlight moment while staying scroll-driven
  const focusIndex = useTransform(
    smoothProgress,
    [0, 0.05, 0.3, 0.36, 0.6, 0.66, 0.88, 0.94, 1],
    [0, 0, 1, 1, 2, 2, 3, 3, 3]
  );

  // Stable active-card tracking with hysteresis prevents fast-scroll flicker
  useMotionValueEvent(focusIndex, "change", (latest) => {
    const nearest = Math.min(
      PROBLEM_ITEMS.length - 1,
      Math.max(0, Math.round(latest))
    );
    if (
      nearest !== activeIndexRef.current &&
      Math.abs(latest - nearest) < 0.35
    ) {
      activeIndexRef.current = nearest;
      setActiveIndex(nearest);
    }
  });

  // Soften 3D perspective just before unpinning so the next section enters calmly
  const exitScale = useTransform(smoothProgress, [0, 0.91, 1], [1, 1, 0.45]);
  const stageOpacity = useTransform(smoothProgress, [0, 0.93, 1], [1, 1, 0.9]);

  const handleJumpToCard = useCallback((index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const rect = section.getBoundingClientRect();
    const sectionTop = rect.top + window.scrollY;
    const scrollable = Math.max(0, section.offsetHeight - window.innerHeight);
    const stop = SCROLL_STOPS[index] ?? 0;
    window.scrollTo({
      top: sectionTop + scrollable * stop,
      behavior: "smooth",
    });
  }, []);

  return (
    <div
      ref={sectionRef}
      className={useInteractiveStage ? "relative h-[260vh]" : "relative py-20 sm:py-24"}
    >
      {/* Faint static dot-matrix texture behind Problem section */}
      <div
        aria-hidden="true"
        className="bg-texture-dots pointer-events-none absolute inset-0 z-0"
      />
      {useInteractiveStage ? (
        <div
          ref={stageRef}
          className="sticky top-0 z-10 flex h-screen min-h-[640px] flex-col justify-center pt-20 pb-10 lg:pt-24 lg:pb-12"
        >
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#A1A1AA]">
                THE PROBLEM
              </p>
              <SmokeType
                text="Procurement shouldn't slow your business down."
                as="h2"
                duration={0.58}
                charDelay={22}
                initialDelay={40}
                smokeBlur={10}
                className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-[#FFFFFF] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]"
              />
              <p className="mt-4 text-base leading-relaxed text-[#A1A1AA] lg:text-lg">
                Disconnected spreadsheets, scattered supplier quotations, manual
                approvals, and delayed deliveries make purchasing harder than it
                needs to be.
              </p>
            </div>
          </div>

          {/* 3D center-stage carousel viewport */}
          <motion.div
            style={{
              perspective: isTablet ? "1050px" : "1400px",
              perspectiveOrigin: "50% 50%",
              opacity: stageOpacity,
            }}
            className="relative mt-8 h-[310px] w-full overflow-x-clip sm:mt-10 lg:h-[336px]"
          >
            {/* Restrained subtle center ambient glow behind active card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-[230px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.06)_0%,rgba(99,102,241,0.025)_48%,transparent_75%)]"
            />

            {PROBLEM_ITEMS.map((item, index) => (
              <ProblemStageCard
                key={item.id}
                item={item}
                index={index}
                isActive={activeIndex === index}
                stageInView={stageInView}
                focusIndex={focusIndex}
                exitScale={exitScale}
                isTablet={isTablet}
              />
            ))}
          </motion.div>

          {/* Scroll chapter indicators */}
          <div className="mx-auto mt-6 w-full max-w-3xl px-5 sm:px-8 lg:mt-8">
            <div className="grid grid-cols-4 gap-4 sm:gap-6">
              {PROBLEM_ITEMS.map((item, index) => (
                <ProblemStepButton
                  key={item.id}
                  index={index}
                  title={item.title}
                  focusIndex={focusIndex}
                  onSelect={handleJumpToCard}
                />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#A1A1AA]">
              THE PROBLEM
            </p>
            <SmokeType
              text="Procurement shouldn't slow your business down."
              as="h2"
              duration={0.58}
              charDelay={22}
              initialDelay={40}
              smokeBlur={8}
              className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-[#FFFFFF] sm:text-4xl"
            />
            <p className="mt-4 text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
              Disconnected spreadsheets, scattered supplier quotations, manual
              approvals, and delayed deliveries make purchasing harder than it
              needs to be.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PROBLEM_ITEMS.map((item, index) => {
              const Icon =
                PROBLEM_ICONS[item.id as keyof typeof PROBLEM_ICONS] ?? Users;
              const stepLabel = String(index + 1).padStart(2, "0");
              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-[var(--line-border-card)] bg-[var(--surface-card)] p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#18181B] text-[#FFFFFF]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs tracking-[0.18em] text-[#71717A]">
                      {stepLabel}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-semibold tracking-tight text-[#FFFFFF]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
