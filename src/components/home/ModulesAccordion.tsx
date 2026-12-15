"use client";

import Image from "next/image";
import { ArrowUpRight, Plus } from "lucide-react";
import { useInView, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { WorkflowStageItem } from "@/types/homepage";

interface ModulesAccordionProps {
  items: WorkflowStageItem[];
  initialActiveId?: string;
}

type TypingPhase = "waiting" | "title" | "pause" | "description" | "done";

interface TypingState {
  phase: TypingPhase;
  titleCount: number;
  descCount: number;
}

function TypingCursor() {
  return (
    <span
      aria-hidden="true"
      data-testid="accordion-typing-cursor"
      className="ml-0.5 inline-block h-[0.92em] w-[2px] translate-y-[0.12em] bg-white/90 animate-pulse"
    />
  );
}

interface TypedModuleCopyProps {
  step: string;
  title: string;
  description: string;
  reducedMotion: boolean;
}

function TypedModuleCopy({
  step,
  title,
  description,
  reducedMotion,
}: TypedModuleCopyProps) {
  const [state, setState] = useState<TypingState>({
    phase: "waiting",
    titleCount: 0,
    descCount: 0,
  });

  useEffect(() => {
    if (reducedMotion) return;

    let cancelled = false;
    let timerId: number | undefined;

    const isMobile =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 767px)").matches;

    const titleCharMs = isMobile ? 32 : 38;
    const pauseMs = isMobile ? 240 : 280;
    const baseDescMs = Math.min(
      22,
      Math.max(15, Math.round(1080 / Math.max(1, description.length)))
    );
    const descCharMs = isMobile
      ? Math.max(12, Math.round(baseDescMs * 0.8))
      : baseDescMs;

    const schedule = (fn: () => void, ms: number) => {
      timerId = window.setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
    };

    const typeDescription = (nextCount: number) => {
      if (nextCount > description.length) {
        schedule(() => {
          setState({
            phase: "done",
            titleCount: title.length,
            descCount: description.length,
          });
        }, 180);
        return;
      }

      setState({
        phase: "description",
        titleCount: title.length,
        descCount: nextCount,
      });
      schedule(() => typeDescription(nextCount + 1), descCharMs);
    };

    const typeTitle = (nextCount: number) => {
      if (nextCount > title.length) {
        setState({ phase: "pause", titleCount: title.length, descCount: 0 });
        schedule(() => typeDescription(1), pauseMs);
        return;
      }

      setState({ phase: "title", titleCount: nextCount, descCount: 0 });
      schedule(() => typeTitle(nextCount + 1), titleCharMs);
    };

    // Brief settle so the expanding panel opens visibly before character 1 appears.
    schedule(() => typeTitle(1), 110);

    return () => {
      cancelled = true;
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [description, reducedMotion, title]);

  const displayedTitle = reducedMotion ? title : title.slice(0, state.titleCount);
  const displayedDescription = reducedMotion
    ? description
    : description.slice(0, state.descCount);

  const showTitleCursor =
    !reducedMotion && (state.phase === "title" || state.phase === "pause");
  const showDescCursor = !reducedMotion && state.phase === "description";

  return (
    <div className="w-full max-w-[320px] md:w-[250px] lg:w-[290px]">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#10B981]">
        Module {step}
      </p>

      <h3 className="relative mt-1.5 text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl">
        {/* Invisible full text reserves wrapped heading height to prevent layout shifts */}
        <span aria-hidden="true" className="invisible block select-none">
          {title}
        </span>
        <span className="sr-only">{title}</span>
        <span
          aria-hidden="true"
          data-testid="accordion-typed-title"
          className="absolute inset-0 block"
        >
          {displayedTitle}
          {showTitleCursor ? <TypingCursor /> : null}
        </span>
      </h3>

      <p className="relative mt-2 text-sm leading-relaxed text-[#D4D4D8]">
        {/* Invisible full text reserves wrapped description height to prevent layout shifts */}
        <span aria-hidden="true" className="invisible block select-none">
          {description}
        </span>
        <span className="sr-only">{description}</span>
        <span
          aria-hidden="true"
          data-testid="accordion-typed-description"
          className="absolute inset-0 block"
        >
          {displayedDescription}
          {showDescCursor ? <TypingCursor /> : null}
        </span>
      </p>
    </div>
  );
}

export function ModulesAccordion({
  items,
  initialActiveId,
}: ModulesAccordionProps) {
  const defaultId = initialActiveId ?? items[0]?.id ?? "";
  const [activeId, setActiveId] = useState<string>(defaultId);
  const [hasInteracted, setHasInteracted] = useState(false);
  const regionRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const hasEnteredView = useInView(regionRef, { once: true, amount: 0.25 });

  const shouldShowCopy = prefersReducedMotion || hasEnteredView || hasInteracted;

  const activatePanel = useCallback((id: string) => {
    setHasInteracted(true);
    setActiveId(id);
  }, []);

  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeId)
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
      let nextIndex: number | null = null;

      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        nextIndex = (index + 1) % items.length;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        nextIndex = (index - 1 + items.length) % items.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = items.length - 1;
      }

      if (nextIndex !== null && items[nextIndex]) {
        event.preventDefault();
        activatePanel(items[nextIndex].id);
        buttonRefs.current[nextIndex]?.focus();
      }
    },
    [activatePanel, items]
  );

  return (
    <div className="w-full">
      <div
        ref={regionRef}
        role="region"
        aria-label="VENOW platform modules"
        className="flex flex-col gap-2.5 md:h-[460px] md:flex-row md:gap-2.5 lg:h-[520px] lg:gap-3"
      >
        {items.map((item, index) => {
          const isActive = item.id === activeId;

          return (
            <button
              key={item.id}
              ref={(el) => {
                buttonRefs.current[index] = el;
              }}
              type="button"
              aria-expanded={isActive}
              aria-label={`${item.step} ${item.title}: ${item.description}`}
              onClick={() => activatePanel(item.id)}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") {
                  activatePanel(item.id);
                }
              }}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`group relative isolate flex w-full shrink-0 cursor-pointer overflow-hidden rounded-2xl border text-left outline-none transition-[height,flex-grow,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-[#10B981]/75 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114] md:h-full md:w-auto md:min-w-0 md:shrink md:basis-0 ${
                isActive
                  ? "h-[360px] sm:h-[400px] md:grow-[4.6] border-white/25 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]"
                  : "h-[74px] sm:h-[78px] md:grow border-white/10 hover:border-white/20"
              }`}
            >
              {/* Background editorial photography */}
              <Image
                src={item.imageSrc}
                alt={item.imageAlt}
                fill
                loading="lazy"
                sizes="(max-width: 767px) 94vw, (max-width: 1023px) 46vw, 440px"
                className={`object-cover object-center transition-[transform,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  isActive
                    ? "scale-100 brightness-[0.86] contrast-[1.04] grayscale-0"
                    : "scale-[1.08] brightness-[0.34] contrast-[1.05] grayscale-[45%] group-hover:brightness-[0.46]"
                }`}
              />

              {/* Dark gradient scrim for consistent text legibility */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none ${
                  isActive
                    ? "bg-gradient-to-t from-[#09090B]/95 via-[#09090B]/45 to-[#09090B]/20 opacity-100"
                    : "bg-gradient-to-t from-[#09090B]/90 via-[#09090B]/70 to-[#09090B]/75 opacity-95"
                }`}
              />

              {/* Subtle top active hairline accent */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] transition-opacity duration-300 motion-reduce:transition-none ${
                  isActive
                    ? "bg-gradient-to-r from-[#10B981]/80 via-[#10B981]/40 to-transparent opacity-100"
                    : "opacity-0"
                }`}
              />

              {/* Top row: sequential step badge + subtle active / expand indicator */}
              <div
                className={`relative z-10 flex w-full items-start justify-between p-4 ${
                  isActive ? "md:p-5" : "md:justify-center md:px-2 md:py-4 lg:py-5"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 font-mono text-[11px] font-medium tracking-[0.12em] transition-colors duration-300 motion-reduce:transition-none md:px-2.5 ${
                      isActive
                        ? "border-white/25 bg-[#09090B]/75 text-white backdrop-blur-sm"
                        : "border-white/10 bg-[#09090B]/60 text-[#A1A1AA]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                        isActive ? "bg-[#10B981]" : "bg-white/30"
                      }`}
                    />
                    {item.step}
                  </span>

                  {/* Mobile-only collapsed title inline next to number */}
                  {!isActive && (
                    <span className="text-sm font-medium tracking-tight text-white/85 md:hidden">
                      {item.title}
                    </span>
                  )}
                </div>

                {/* Mobile collapsed expand icon */}
                {!isActive && (
                  <span
                    aria-hidden="true"
                    className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/70 md:hidden"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </span>
                )}

                {/* Desktop active arrow indicator */}
                <span
                  aria-hidden="true"
                  className={`hidden h-8 w-8 items-center justify-center rounded-full border transition-all duration-300 motion-reduce:transition-none ${
                    isActive
                      ? "md:inline-flex scale-100 border-white/20 bg-white/10 text-white opacity-100 backdrop-blur-sm"
                      : "scale-90 border-transparent bg-transparent text-white/0 opacity-0"
                  }`}
                >
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>

              {/* Desktop / tablet vertical rotated label for inactive panels */}
              <div
                aria-hidden={isActive}
                className={`pointer-events-none absolute inset-x-0 bottom-5 hidden justify-center transition-opacity duration-200 motion-reduce:delay-0 motion-reduce:transition-none md:flex ${
                  isActive ? "opacity-0" : "opacity-100 delay-100"
                }`}
              >
                <span className="[writing-mode:vertical-rl] rotate-180 whitespace-nowrap text-xs font-medium tracking-[0.06em] text-[#E4E4E7] transition-colors group-hover:text-white lg:text-[13px]">
                  {item.title}
                </span>
              </div>

              {/* Expanded active content panel */}
              <div
                aria-hidden={!isActive}
                className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 p-5 lg:p-6 ${
                  isActive ? "opacity-100" : "opacity-0"
                }`}
              >
                {isActive && shouldShowCopy ? (
                  <TypedModuleCopy
                    key={item.id}
                    step={item.step}
                    title={item.title}
                    description={item.description}
                    reducedMotion={prefersReducedMotion}
                  />
                ) : null}
              </div>
            </button>
          );
        })}
      </div>

      {/* Subtle module step progress bar / quick-select controls */}
      <div className="mt-4 flex items-center justify-between gap-4 border-t border-white/[0.08] pt-3.5">
        <span className="font-mono text-xs tracking-[0.16em] text-[#71717A]">
          <span className="text-white">
            {items[activeIndex]?.step ?? "01"}
          </span>{" "}
          / {String(items.length).padStart(2, "0")}
        </span>

        <div
          className="flex items-center gap-1.5"
          aria-label="Module quick selector"
        >
          {items.map((item) => {
            const isSelected = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={`Show ${item.title}`}
                aria-pressed={isSelected}
                onClick={() => activatePanel(item.id)}
                className={`h-1.5 rounded-full transition-all duration-300 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${
                  isSelected
                    ? "w-7 bg-[#10B981]"
                    : "w-2.5 bg-white/20 hover:bg-white/40"
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
