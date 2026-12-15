"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { motion, useInView } from "motion/react";
import { CentralizedVisual } from "@/components/home/why-venow/CentralizedVisual";
import { ControlledVisual } from "@/components/home/why-venow/ControlledVisual";
import { DecisionsVisual } from "@/components/home/why-venow/DecisionsVisual";
import { TraceabilityVisual } from "@/components/home/why-venow/TraceabilityVisual";
import { WHY_VENOW_BENEFITS } from "@/lib/homepage-data";
import type { BenefitCardItem } from "@/types/homepage";

const HEADING_WORDS = [
  "Operational",
  "clarity",
  "across",
  "every",
  "order.",
] as const;

const BENTO_CARD_CLASSES: Record<string, string> = {
  centralized:
    "md:col-span-2 lg:col-span-1 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:min-h-[396px]",
  decisions:
    "md:col-span-1 lg:col-span-1 lg:col-start-2 lg:row-start-1",
  controlled:
    "md:col-span-1 lg:col-span-1 lg:col-start-3 lg:row-start-1",
  traceability:
    "md:col-span-2 lg:col-span-2 lg:col-start-2 lg:row-start-2",
};

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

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

function renderCardVisual(
  id: string,
  active: boolean,
  reducedMotion: boolean
) {
  switch (id) {
    case "centralized":
      return <CentralizedVisual active={active} reducedMotion={reducedMotion} />;
    case "decisions":
      return <DecisionsVisual active={active} reducedMotion={reducedMotion} />;
    case "controlled":
      return <ControlledVisual active={active} reducedMotion={reducedMotion} />;
    case "traceability":
    default:
      return <TraceabilityVisual active={active} reducedMotion={reducedMotion} />;
  }
}

interface BentoCardProps {
  item: BenefitCardItem;
  index: number;
  animateCards: boolean;
  reducedMotion: boolean;
}

function WhyVenowBentoCard({
  item,
  index,
  animateCards,
  reducedMotion,
}: BentoCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const lastReplayAtRef = useRef<number>(0);
  const [replayCount, setReplayCount] = useState(0);

  const isInView = useInView(cardRef, { once: true, amount: 0.28 });
  const visualActive = reducedMotion || isInView;
  const spanClasses = BENTO_CARD_CLASSES[item.id] ?? "";
  const isHeroBentoCard = item.id === "centralized";

  const handlePointerEnter = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.pointerType !== "mouse" || reducedMotion || !isInView) return;
      const now = Date.now();
      if (now - lastReplayAtRef.current < 1100) return;
      lastReplayAtRef.current = now;
      setReplayCount((prev) => prev + 1);
    },
    [isInView, reducedMotion]
  );

  return (
    <motion.article
      ref={cardRef}
      data-testid={`why-venow-card-${item.number}`}
      onPointerEnter={handlePointerEnter}
      initial={animateCards ? { opacity: 0, y: 16 } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        duration: 0.45,
        delay: animateCards ? index * 0.08 : 0,
        ease: EASE_OUT_EXPO,
      }}
      className={`flex flex-col justify-between rounded-2xl border border-[var(--line-border)] bg-[var(--surface-card)] p-6 sm:p-7 transition-colors duration-200 hover:border-white/20 ${spanClasses}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div
          key={replayCount}
          className={isHeroBentoCard ? "w-full max-w-[270px]" : "min-w-0 flex-1"}
        >
          {renderCardVisual(item.id, visualActive, reducedMotion)}
        </div>
        <span className="shrink-0 font-mono text-xl font-semibold tracking-tight text-zinc-700 sm:text-2xl">
          {item.number}
        </span>
      </div>

      <div className={isHeroBentoCard ? "mt-8 lg:mt-10" : "mt-7"}>
        <h3 className="text-xl font-semibold tracking-tight text-[#FFFFFF]">
          {item.title}
        </h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
          {item.description}
        </p>
      </div>
    </motion.article>
  );
}

export function WhyVenowSection() {
  const isDesktopOrTablet = useMediaQuery("(min-width: 768px)");
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const animateHeading = !prefersReducedMotion;
  const animateCards = isDesktopOrTablet && !prefersReducedMotion;

  return (
    <>
      {/* Restrained static emerald radial glow behind About cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 50% 62%, rgba(16, 185, 129, 0.065) 0%, rgba(16, 185, 129, 0.02) 48%, transparent 78%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <motion.p
            initial={animateHeading ? { opacity: 0, y: 10 } : false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
            className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#A1A1AA]"
          >
            ABOUT VENOW
          </motion.p>

          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-[#FFFFFF] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
            {animateHeading ? (
              <>
                <span className="sr-only">
                  Operational clarity across every order.
                </span>
                <span aria-hidden="true" className="inline">
                  {HEADING_WORDS.map((word, index) => (
                    <span key={word} className="inline-block align-baseline">
                      <motion.span
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{
                          duration: 0.4,
                          delay: 0.04 + index * 0.055,
                          ease: EASE_OUT_EXPO,
                        }}
                        className="inline-block will-change-[transform,opacity]"
                      >
                        {word}
                      </motion.span>
                      {index < HEADING_WORDS.length - 1 ? "\u00A0" : ""}
                    </span>
                  ))}
                </span>
              </>
            ) : (
              "Operational clarity across every order."
            )}
          </h2>
        </div>

        {/* Asymmetric Bento Grid */}
        <div
          data-testid="why-venow-bento-grid"
          className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-[1.15fr_1fr_1fr] lg:gap-6"
        >
          {WHY_VENOW_BENEFITS.map((item, index) => (
            <WhyVenowBentoCard
              key={item.id}
              item={item}
              index={index}
              animateCards={animateCards}
              reducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </div>
    </>
  );
}
