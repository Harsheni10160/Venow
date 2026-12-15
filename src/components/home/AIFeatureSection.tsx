"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  AlertTriangle,
  Columns3,
  FileSearch,
  FileText,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import { AIObservationsCard } from "@/components/home/AIObservationsCard";
import { ExtractionPanel } from "@/components/home/ExtractionPanelSkeleton";
import { SupplierComparisonTable } from "@/components/home/SupplierComparisonTable";
import { SupplierQuotationDocument } from "@/components/home/SupplierQuotationDocument";
import { ValidationStatusCard } from "@/components/home/ValidationStatusCard";
import {
  AI_OBSERVATIONS_COPY,
  APPLICATION_VALIDATION_RULES,
  CHIP_EXTRACTION_ORDER,
  COMPARISON_SUPPLIERS,
  EXTRACTION_FIELD_SLOTS,
  QUOTATION_STORY_BEATS,
  SUPPLIER_STORY_RECORDS,
  clampProgress,
  formatUsdCurrency,
  getBeatIndexFromProgress,
  getBeatProgress,
  type ChipExtractionFieldId,
  type QuotationStoryBeatIndex,
  type SupplierTabId,
} from "@/lib/ai-quotation-story";
import { AI_HIGHLIGHTS } from "@/lib/homepage-data";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const HIGHLIGHT_ICONS = {
  extraction: FileSearch,
  comparison: Columns3,
  "decision-support": Lightbulb,
} as const;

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

interface QuotationExtractedSummaryCardProps {
  compact?: boolean;
}

/**
 * Preserves original quotation provenance and Beat 2 extracted values alongside
 * Validation (Beat 3) and Complete Comparison Composition (Beat 4).
 */
function QuotationExtractedSummaryCard({
  compact = false,
}: QuotationExtractedSummaryCardProps) {
  const apex = SUPPLIER_STORY_RECORDS.apex;

  return (
    <div
      data-testid="ai-extracted-recap"
      className={`flex h-full flex-col justify-between rounded-xl border border-[var(--line-border)] bg-[var(--surface-card-alt)] ${compact ? "p-3" : "p-4 sm:p-5"
        }`}
    >
      <div>
        <div
          className={`flex items-center justify-between gap-2 border-b border-[var(--line-border)] ${compact ? "pb-2" : "pb-3"
            }`}
        >
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
            {compact ? "1. Source PDF" : "1. Extracted Quotation Record"}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--ink-primary)]">
            <FileText className="h-3 w-3 shrink-0" aria-hidden="true" />
            {apex.documentName}
          </span>
        </div>

        <div className={compact ? "mt-2" : "mt-3.5"}>
          <p className="text-xs font-semibold text-[var(--ink-primary)] sm:text-sm">
            {apex.supplierName}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-[var(--ink-muted)]">
            {apex.rfqReference} · {apex.productName}
          </p>
        </div>

        <dl
          className={`grid ${compact
            ? "mt-2 grid-cols-2 gap-1.5"
            : "mt-3.5 grid-cols-2 gap-2.5"
            }`}
        >
          {EXTRACTION_FIELD_SLOTS.filter((slot) =>
            compact ? slot.id !== "itemDescription" : true
          ).map((slot) => {
            const value = apex.extracted[slot.id];
            const isMissing = slot.id === "paymentTerms";
            return (
              <div
                key={slot.id}
                className={`rounded-lg border ${compact ? "px-2 py-1.5" : "p-2.5"
                  } ${isMissing
                    ? "col-span-2 border-amber-700/25 bg-[var(--status-warning-bg)]"
                    : slot.spanFull
                      ? "col-span-2 border-[var(--line-border)] bg-[var(--surface-card)]"
                      : "border-[var(--line-border)] bg-[var(--surface-card)]"
                  }`}
              >
                <dt className="font-mono text-[9px] uppercase tracking-wider text-[var(--ink-secondary)]">
                  {slot.label}
                </dt>
                <dd
                  className={`mt-0.5 flex items-center gap-1 text-xs font-medium ${slot.isMono ? "font-mono tabular-nums" : ""
                    } ${isMissing
                      ? "text-[var(--status-warning)]"
                      : "text-[var(--ink-primary)]"
                    }`}
                >
                  {isMissing ? (
                    <AlertTriangle
                      className="h-3 w-3 shrink-0"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="truncate">{value}</span>
                </dd>
              </div>
            );
          })}
        </dl>
      </div>

      {!compact ? (
        <p className="mt-3.5 border-t border-[var(--line-border)] pt-2.5 font-mono text-[11px] text-[var(--ink-muted)]">
          Source quotation fields locked for validation
        </p>
      ) : null}
    </div>
  );
}

export function AIFeatureSection() {
  const pinTriggerRef = useRef<HTMLDivElement | null>(null);
  const twoColGridRef = useRef<HTMLDivElement | null>(null);
  const beat3StageRef = useRef<HTMLDivElement | null>(null);
  const beat4StageRef = useRef<HTMLDivElement | null>(null);

  const extractionTlRef = useRef<gsap.core.Timeline | null>(null);
  const validationTlRef = useRef<gsap.core.Timeline | null>(null);
  const comparisonTlRef = useRef<gsap.core.Timeline | null>(null);

  const chipRefs = useRef<Record<ChipExtractionFieldId, HTMLDivElement | null>>({
    itemDescription: null,
    quantity: null,
    unitPrice: null,
    taxes: null,
    deliveryTimeline: null,
  });

  const progressRef = useRef<number>(0);
  const activeBeatRef = useRef<QuotationStoryBeatIndex>(0);
  const [activeBeat, setActiveBeat] = useState<QuotationStoryBeatIndex>(0);
  const [activeSupplierId, setActiveSupplierId] =
    useState<SupplierTabId>("apex");
  const [selectedSupplierId, setSelectedSupplierId] =
    useState<SupplierTabId | null>(null);

  const canPinDesktop = useMediaQuery(
    "(min-width: 1200px) and (min-height: 640px)"
  );
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const isPinnedStoryActive = canPinDesktop && !prefersReducedMotion;

  const activeSupplier = SUPPLIER_STORY_RECORDS[activeSupplierId];
  const isApexScrollControlled =
    isPinnedStoryActive && activeBeat <= 1 && activeSupplierId === "apex";

  // 1. Single persistent GSAP ScrollTrigger pinning the 4-beat desktop story.
  // Waits until isPinnedStoryActive commits so ScrollTrigger pins the desktop stage after hydration
  // and after ProblemSection expands, rather than wrapping the SSR static fallback.
  useLayoutEffect(() => {
    if (!isPinnedStoryActive) return undefined;

    const stageEl = pinTriggerRef.current;
    if (!stageEl) return undefined;

    let isDisposed = false;
    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1200px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)",
      () => {
        const trigger = ScrollTrigger.create({
          trigger: stageEl,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 2)}`,
          pin: true,
          pinSpacing: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 1,
          onUpdate: (self) => {
            const nextProgress = clampProgress(self.progress);
            progressRef.current = nextProgress;
            stageEl.style.setProperty(
              "--story-progress",
              nextProgress.toFixed(4)
            );
            stageEl.dataset.storyProgress = nextProgress.toFixed(4);

            extractionTlRef.current?.progress(getBeatProgress(nextProgress, 1));
            validationTlRef.current?.progress(getBeatProgress(nextProgress, 2));
            comparisonTlRef.current?.progress(getBeatProgress(nextProgress, 3));

            const nextBeat = getBeatIndexFromProgress(nextProgress);
            if (nextBeat !== activeBeatRef.current) {
              activeBeatRef.current = nextBeat;
              setActiveBeat(nextBeat);
            }
          },
        });

        const rafId = window.requestAnimationFrame(() => {
          if (!isDisposed) ScrollTrigger.refresh();
        });
        document.fonts
          ?.ready?.then(() => {
            if (!isDisposed) ScrollTrigger.refresh();
          })
          .catch(() => { });

        return () => {
          window.cancelAnimationFrame(rafId);
          trigger.kill(true);
        };
      }
    );

    return () => {
      isDisposed = true;
      mm.revert();
    };
  }, [isPinnedStoryActive]);

  // 2. Beat 2 GSAP extraction timeline (Apex desktop scroll-controlled).
  useLayoutEffect(() => {
    extractionTlRef.current?.kill();
    extractionTlRef.current = null;

    if (!isApexScrollControlled) return undefined;

    const gridEl = twoColGridRef.current;
    if (!gridEl) return undefined;

    let currentTl: gsap.core.Timeline | null = null;
    let resizeFrame = 0;

    const buildTimeline = () => {
      currentTl?.kill();

      const gridRect = gridEl.getBoundingClientRect();
      if (!gridRect.width || !gridRect.height) return;

      const tl = gsap.timeline({ paused: true });

      CHIP_EXTRACTION_ORDER.forEach(({ id }, idx) => {
        const highlightEl = gridEl.querySelector<HTMLElement>(
          `[data-pdf-highlight="${id}"]`
        );
        const pdfFieldEl = gridEl.querySelector<HTMLElement>(
          `[data-pdf-field="${id}"]`
        );
        const slotEl = gridEl.querySelector<HTMLElement>(
          `[data-extract-slot="${id}"]`
        );
        const skeletonEl = gridEl.querySelector<HTMLElement>(
          `[data-slot-skeleton="${id}"]`
        );
        const valueEl = gridEl.querySelector<HTMLElement>(
          `[data-slot-value="${id}"]`
        );
        const chipEl = chipRefs.current[id];

        if (!pdfFieldEl || !slotEl || !chipEl) return;

        const pdfRect = pdfFieldEl.getBoundingClientRect();
        const slotRect = slotEl.getBoundingClientRect();

        const originX = pdfRect.left - gridRect.left;
        const originY = pdfRect.top - gridRect.top + pdfRect.height / 2;
        const destX = slotRect.left - gridRect.left;
        const destY = slotRect.top - gridRect.top + slotRect.height / 2;

        if (highlightEl) {
          gsap.set(highlightEl, { scaleX: 0, transformOrigin: "left center" });
        }
        gsap.set(chipEl, {
          x: originX,
          y: originY,
          yPercent: -50,
          scale: 0.92,
          autoAlpha: 0,
        });
        if (skeletonEl) gsap.set(skeletonEl, { autoAlpha: 1 });
        if (valueEl) gsap.set(valueEl, { autoAlpha: 0, y: 4 });

        const t0 = idx * 0.9;

        if (highlightEl) {
          tl.to(
            highlightEl,
            { scaleX: 1, duration: 0.28, ease: "power2.out" },
            t0
          );
        }

        tl.to(
          chipEl,
          { autoAlpha: 1, scale: 1, duration: 0.14, ease: "power2.out" },
          t0 + 0.22
        )
          .to(
            chipEl,
            { x: destX, y: destY, duration: 0.46, ease: "power2.inOut" },
            t0 + 0.34
          )
          .to(
            chipEl,
            { autoAlpha: 0, scale: 0.96, duration: 0.14, ease: "power2.in" },
            t0 + 0.78
          );

        if (skeletonEl) {
          tl.to(
            skeletonEl,
            { autoAlpha: 0, duration: 0.14, ease: "power1.out" },
            t0 + 0.78
          );
        }
        if (valueEl) {
          tl.to(
            valueEl,
            { autoAlpha: 1, y: 0, duration: 0.18, ease: "power2.out" },
            t0 + 0.8
          );
        }
      });

      const paymentHighlightEl = gridEl.querySelector<HTMLElement>(
        `[data-pdf-highlight="paymentTerms"]`
      );
      const paymentCardEl = gridEl.querySelector<HTMLElement>(
        `[data-payment-card="true"]`
      );
      const paymentSkeletonEl = gridEl.querySelector<HTMLElement>(
        `[data-slot-skeleton="paymentTerms"]`
      );
      const paymentValueEl = gridEl.querySelector<HTMLElement>(
        `[data-slot-value="paymentTerms"]`
      );

      if (paymentHighlightEl) {
        gsap.set(paymentHighlightEl, {
          scaleX: 0,
          transformOrigin: "left center",
        });
      }
      if (paymentCardEl) {
        gsap.set(paymentCardEl, {
          borderColor: "rgba(0, 0, 0, 0.08)",
          backgroundColor: "#FFFFFF",
        });
      }
      if (paymentSkeletonEl) gsap.set(paymentSkeletonEl, { autoAlpha: 1 });
      if (paymentValueEl) gsap.set(paymentValueEl, { autoAlpha: 0, y: 4 });

      const warnStart = 4.6;
      if (paymentHighlightEl) {
        tl.to(
          paymentHighlightEl,
          { scaleX: 1, duration: 0.32, ease: "power2.out" },
          warnStart
        );
      }
      if (paymentCardEl) {
        tl.to(
          paymentCardEl,
          {
            borderColor: "rgba(180, 83, 9, 0.3)",
            backgroundColor: "rgba(180, 83, 9, 0.08)",
            duration: 0.35,
            ease: "power2.out",
          },
          warnStart + 0.25
        );
      }
      if (paymentSkeletonEl) {
        tl.to(
          paymentSkeletonEl,
          { autoAlpha: 0, duration: 0.16, ease: "power1.out" },
          warnStart + 0.35
        );
      }
      if (paymentValueEl) {
        tl.to(
          paymentValueEl,
          { autoAlpha: 1, y: 0, duration: 0.24, ease: "power2.out" },
          warnStart + 0.4
        );
      }

      tl.to({}, { duration: 0.01 }, 5.99);

      currentTl = tl;
      extractionTlRef.current = tl;
      tl.progress(getBeatProgress(progressRef.current, 1));
    };

    buildTimeline();

    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
          window.cancelAnimationFrame(resizeFrame);
          resizeFrame = window.requestAnimationFrame(buildTimeline);
        });
    observer?.observe(gridEl);

    return () => {
      window.cancelAnimationFrame(resizeFrame);
      observer?.disconnect();
      currentTl?.kill();
      extractionTlRef.current = null;
    };
  }, [isApexScrollControlled, isPinnedStoryActive, activeSupplierId]);

  // 3. Beat 3 GSAP Application Validation timeline (0.50–0.75).
  useLayoutEffect(() => {
    validationTlRef.current?.kill();
    validationTlRef.current = null;

    if (!isPinnedStoryActive || activeBeat !== 2) return undefined;

    const container = beat3StageRef.current;
    if (!container) return undefined;

    const cardEl = container.querySelector<HTMLElement>('[data-val-card="true"]');
    const headers = gsap.utils.toArray<HTMLElement>(
      container.querySelectorAll('[data-val-header="true"]')
    );
    const badgeEl = container.querySelector<HTMLElement>(
      '[data-val-badge="true"]'
    );

    const tl = gsap.timeline({ paused: true });

    if (cardEl) {
      gsap.set(cardEl, { autoAlpha: 0, y: 18 });
      tl.to(cardEl, { autoAlpha: 1, y: 0, duration: 0.65, ease: "power2.out" }, 0);
    }

    if (headers.length) {
      gsap.set(headers, { autoAlpha: 0, y: 8 });
      tl.to(
        headers,
        { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.12, ease: "power2.out" },
        0.35
      );
    }

    APPLICATION_VALIDATION_RULES.forEach((rule, idx) => {
      const itemEl = container.querySelector<HTMLElement>(
        `[data-val-item="${rule.id}"]`
      );
      if (!itemEl) return;
      gsap.set(itemEl, { autoAlpha: 0, y: 10 });
      tl.to(
        itemEl,
        { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out" },
        1.0 + idx * 0.72
      );
    });

    if (badgeEl) {
      gsap.set(badgeEl, { autoAlpha: 0, scale: 0.94 });
      tl.to(
        badgeEl,
        { autoAlpha: 1, scale: 1, duration: 0.45, ease: "power2.out" },
        3.35
      );
    }

    tl.to({}, { duration: 0.01 }, 4.2);

    validationTlRef.current = tl;
    tl.progress(getBeatProgress(progressRef.current, 2));

    return () => {
      tl.kill();
      validationTlRef.current = null;
    };
  }, [isPinnedStoryActive, activeBeat]);

  // 4. Beat 4 GSAP AI Observations typewriter + Comparison table sequence (0.75–1.00).
  // Intentionally omits selectedSupplierId so user selection never interrupts or restarts scroll timelines.
  useLayoutEffect(() => {
    comparisonTlRef.current?.kill();
    comparisonTlRef.current = null;

    if (!isPinnedStoryActive || activeBeat !== 3) return undefined;

    const container = beat4StageRef.current;
    if (!container) return undefined;

    const obsCard = container.querySelector<HTMLElement>(
      '[data-ai-obs-card="true"]'
    );
    const p1El = container.querySelector<HTMLElement>('[data-ai-obs-p1="true"]');
    const p2El = container.querySelector<HTMLElement>('[data-ai-obs-p2="true"]');
    const cursorP1 = container.querySelector<HTMLElement>(
      '[data-ai-obs-cursor="p1"]'
    );
    const cursorP2 = container.querySelector<HTMLElement>(
      '[data-ai-obs-cursor="p2"]'
    );

    const cmpCard = container.querySelector<HTMLElement>(
      '[data-cmp-card="true"]'
    );
    const cmpHeaders = gsap.utils.toArray<HTMLElement>(
      container.querySelectorAll('[data-cmp-header="true"]')
    );
    const badges = gsap.utils.toArray<HTMLElement>(
      container.querySelectorAll("[data-cmp-badge]")
    );

    const leadText = AI_OBSERVATIONS_COPY.lead;
    const followUpText = AI_OBSERVATIONS_COPY.followUp;
    const totalChars = leadText.length + followUpText.length;

    const tl = gsap.timeline({ paused: true });

    if (obsCard) {
      gsap.set(obsCard, { autoAlpha: 0, y: 12 });
      tl.to(obsCard, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out" }, 0);
    }

    if (p1El) p1El.textContent = "";
    if (p2El) p2El.textContent = "";
    if (cursorP1) gsap.set(cursorP1, { opacity: 1 });
    if (cursorP2) gsap.set(cursorP2, { opacity: 0 });

    const typewriterProxy = { chars: 0 };
    let prevP1 = -1;
    let prevP2 = -1;

    tl.to(
      typewriterProxy,
      {
        chars: totalChars,
        duration: 2.55,
        ease: "none",
        onUpdate: () => {
          const count = Math.round(typewriterProxy.chars);
          const p1Count = Math.min(leadText.length, count);
          const p2Count = Math.max(0, count - leadText.length);

          if (p1El && p1Count !== prevP1) {
            prevP1 = p1Count;
            p1El.textContent = leadText.slice(0, p1Count);
          }
          if (p2El && p2Count !== prevP2) {
            prevP2 = p2Count;
            p2El.textContent = followUpText.slice(0, p2Count);
          }

          if (cursorP1 && cursorP2) {
            if (count >= totalChars) {
              cursorP1.style.opacity = "0";
              cursorP2.style.opacity = "0";
            } else if (count >= leadText.length) {
              cursorP1.style.opacity = "0";
              cursorP2.style.opacity = "1";
            } else {
              cursorP1.style.opacity = "1";
              cursorP2.style.opacity = "0";
            }
          }
        },
      },
      0.22
    );

    if (cmpCard) {
      gsap.set(cmpCard, { autoAlpha: 0, y: 12 });
      tl.to(cmpCard, { autoAlpha: 1, y: 0, duration: 0.42, ease: "power2.out" }, 1.2);
    }

    if (cmpHeaders.length) {
      gsap.set(cmpHeaders, { autoAlpha: 0, y: 8 });
      tl.to(
        cmpHeaders,
        { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" },
        1.32
      );
    }

    COMPARISON_SUPPLIERS.forEach((row, idx) => {
      const rowEl = container.querySelector<HTMLElement>(
        `[data-cmp-row="${row.id}"]`
      );
      if (rowEl) {
        gsap.set(rowEl, { autoAlpha: 0, y: 14 });
        tl.to(
          rowEl,
          { autoAlpha: 1, y: 0, duration: 0.48, ease: "power2.out" },
          1.7 + idx * 0.45
        );
      }

      const totalEl = container.querySelector<HTMLElement>(
        `[data-cmp-total="${row.id}"]`
      );
      if (totalEl) {
        totalEl.textContent = "$0.00";
        const totalProxy = { val: 0 };
        let lastFormatted = "$0.00";
        tl.to(
          totalProxy,
          {
            val: row.numericTotal,
            duration: 1.05,
            ease: "power2.out",
            onUpdate: () => {
              const formatted = formatUsdCurrency(totalProxy.val);
              if (formatted !== lastFormatted) {
                lastFormatted = formatted;
                totalEl.textContent = formatted;
              }
            },
          },
          3.15 + idx * 0.16
        );
      }
    });

    if (badges.length) {
      gsap.set(badges, { autoAlpha: 0, y: 3 });
      tl.to(
        badges,
        { autoAlpha: 1, y: 0, duration: 0.42, stagger: 0.14, ease: "power2.out" },
        4.35
      );
    }

    tl.to({}, { duration: 0.01 }, 5.99);

    comparisonTlRef.current = tl;
    tl.progress(getBeatProgress(progressRef.current, 3));

    return () => {
      tl.kill();
      comparisonTlRef.current = null;
    };
  }, [isPinnedStoryActive, activeBeat]);

  const currentBeat =
    QUOTATION_STORY_BEATS[activeBeat] ?? QUOTATION_STORY_BEATS[0];

  return (
    <div>
      {/* Pinned desktop scroll-story stage (~300vh total distance with pinSpacing); naturally stacked on mobile */}
      <div
        ref={pinTriggerRef}
        id="ai-quotation-stage"
        data-active-beat={currentBeat.step}
        data-story-progress="0.0000"
        className={`mx-auto max-w-7xl px-5 sm:px-8 ${isPinnedStoryActive
          ? "flex min-h-[100svh] flex-col justify-start pb-3 pt-[74px]"
          : ""
          }`}
      >
        {/* Header + Desktop Step Indicator */}
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink-secondary)]">
              POWERED BY AI
            </p>
            <h2 className="mt-1 text-3xl font-semibold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-4xl lg:text-[2.1rem] lg:leading-[1.1]">
              Meet your new quotation intelligence.
            </h2>
            <p className="mt-1.5 text-base leading-relaxed text-[var(--ink-secondary)] lg:text-[0.9rem]">
              Stop manually comparing supplier quotations. VENOW helps transform
              complex quotation documents into structured insights so purchasing
              decisions become clearer and faster.
            </p>
          </div>

          {isPinnedStoryActive ? (
            <div
              aria-live="polite"
              data-testid="ai-story-step-indicator"
              className="inline-flex shrink-0 items-center gap-2.5 self-start rounded-full border border-[var(--line-border-strong)] bg-[var(--surface-card)] px-3.5 py-1.5 font-mono text-xs tracking-[0.14em] text-[var(--ink-secondary)] lg:self-end"
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]"
              />
              <span className="font-semibold text-[var(--ink-primary)]">
                {currentBeat.step}
              </span>
              <span className="text-[var(--ink-muted)]">/ 04</span>
              <span
                aria-hidden="true"
                className="h-3 w-px bg-[var(--line-border-strong)]"
              />
              <span className="text-[11px] uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
                {currentBeat.title}
              </span>
            </div>
          ) : null}
        </div>

        {/* Light-theme SaaS Story Showcase Frame */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-[var(--line-border-strong)] bg-[var(--surface-card)] shadow-[0_24px_60px_-28px_rgba(11,11,12,0.12)] lg:mt-3.5">
          {/* Top Metadata Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line-border)] bg-[var(--surface-card-alt)] px-4 py-2.5 sm:px-6">
            <div className="flex items-center gap-2.5">
              <Sparkles
                className="h-4 w-4 text-[var(--accent-primary-accessible)]"
                aria-hidden="true"
              />
              <span className="text-sm font-semibold text-[var(--ink-primary)]">
                Quotation Comparison · RFQ-409 — CNC Machined Aluminum Housing
                6061-T6
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[var(--line-border-strong)] bg-[var(--surface-card)] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
                Illustrative sample data
              </span>
              <span className="rounded-full border border-[var(--line-border)] bg-[var(--surface-card)] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                Advisory only
              </span>
            </div>
          </div>

          {/* Story Canvas */}
          <div className="p-3.5 sm:p-4">
            {!isPinnedStoryActive ? (
              /* Mobile / Reduced-motion static stacked experience showing complete workflow */
              <div
                data-testid="ai-static-stacked-story"
                className="space-y-4"
              >
                <div
                  ref={twoColGridRef}
                  data-testid="ai-beat-content-01"
                  className="grid gap-4 lg:grid-cols-12"
                >
                  <div className="lg:col-span-6">
                    <SupplierQuotationDocument
                      supplier={activeSupplier}
                      enableScrollHighlights={false}
                      staticCompleted={true}
                    />
                  </div>
                  <div className="lg:col-span-6">
                    <ExtractionPanel
                      supplier={activeSupplier}
                      activeSupplierId={activeSupplierId}
                      onSelectSupplier={setActiveSupplierId}
                      scrollControlled={false}
                      activeBeatStep={currentBeat.step}
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-12">
                  <div className="md:col-span-6">
                    <ValidationStatusCard scrollControlled={false} />
                  </div>
                  <div className="md:col-span-6">
                    <AIObservationsCard scrollControlled={false} />
                  </div>
                </div>

                <SupplierComparisonTable
                  selectedSupplierId={selectedSupplierId}
                  onSelectSupplier={setSelectedSupplierId}
                  scrollControlled={false}
                />
              </div>
            ) : activeBeat <= 1 ? (
              /* Desktop Beats 1 & 2: Two-column Quotation PDF + Extracted Data + Chip Travel */
              <div
                ref={twoColGridRef}
                data-testid="ai-beat-content-01"
                className="relative grid gap-4 lg:min-h-[480px] lg:grid-cols-12 lg:items-stretch"
              >
                <div className="lg:col-span-6">
                  <SupplierQuotationDocument
                    supplier={activeSupplier}
                    enableScrollHighlights={true}
                    staticCompleted={false}
                  />
                </div>
                <div className="lg:col-span-6">
                  <ExtractionPanel
                    supplier={activeSupplier}
                    activeSupplierId={activeSupplierId}
                    onSelectSupplier={setActiveSupplierId}
                    scrollControlled={isApexScrollControlled}
                    activeBeatStep={currentBeat.step}
                  />
                </div>

                {isApexScrollControlled ? (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 overflow-visible"
                  >
                    {CHIP_EXTRACTION_ORDER.map((chip) => (
                      <div
                        key={chip.id}
                        ref={(el) => {
                          chipRefs.current[chip.id] = el;
                        }}
                        data-extract-chip={chip.id}
                        style={{ opacity: 0 }}
                        className="pointer-events-none absolute left-0 top-0 inline-flex max-w-[235px] items-center rounded-md border border-amber-700/25 bg-[#FEF9C3] px-2.5 py-1 font-mono text-[11px] font-medium text-[#0B0B0C] shadow-[0_8px_20px_-8px_rgba(11,11,12,0.28)]"
                      >
                        <span className="truncate">{chip.chipText}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : activeBeat === 2 ? (
              /* Desktop Beat 3: Application Validation Status */
              <div
                ref={beat3StageRef}
                data-testid="ai-beat-content-03"
                className="grid gap-4 lg:min-h-[480px] lg:grid-cols-12 lg:items-stretch"
              >
                <div className="lg:col-span-5">
                  <QuotationExtractedSummaryCard />
                </div>
                <div className="lg:col-span-7">
                  <ValidationStatusCard scrollControlled={true} />
                </div>
              </div>
            ) : (
              /* Desktop Beat 4: Complete Quotation Intelligence Composition */
              <div
                ref={beat4StageRef}
                data-testid="ai-beat-content-04"
                className="space-y-3 lg:min-h-[455px]"
              >
                <div className="grid gap-3 lg:grid-cols-12 lg:items-stretch">
                  <div className="lg:col-span-3">
                    <QuotationExtractedSummaryCard compact />
                  </div>
                  <div className="lg:col-span-4">
                    <ValidationStatusCard scrollControlled={false} compact />
                  </div>
                  <div className="lg:col-span-5">
                    <AIObservationsCard scrollControlled={true} />
                  </div>
                </div>

                <SupplierComparisonTable
                  selectedSupplierId={selectedSupplierId}
                  onSelectSupplier={setSelectedSupplierId}
                  scrollControlled={true}
                />
              </div>
            )}
          </div>

          {/* Product Governance Footer */}
          <div className="flex flex-col items-start justify-between gap-2 border-t border-[var(--line-border)] bg-[var(--surface-card)] px-4 py-2 sm:flex-row sm:items-center sm:px-6">
            <p className="text-xs font-semibold text-[var(--ink-primary)]">
              AI assists with quotation analysis. The application validates
              extracted information. The buyer makes the final purchasing
              decision.
            </p>
            <p className="shrink-0 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
              Advisory only · Illustrative sample data
            </p>
          </div>
        </div>
      </div>

      {/* Supporting Three Feature Highlights */}
      <div className="mx-auto mt-14 max-w-7xl px-5 sm:px-8 lg:mt-8">
        <div className="grid gap-5 md:grid-cols-3">
          {AI_HIGHLIGHTS.map((highlight, index) => {
            const Icon =
              HIGHLIGHT_ICONS[highlight.id as keyof typeof HIGHLIGHT_ICONS] ??
              FileSearch;
            return (
              <motion.article
                key={highlight.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.06,
                  ease: "easeOut",
                }}
                className="rounded-2xl border border-[var(--line-border)] bg-[var(--surface-card)] p-6 transition-all duration-200 hover:border-[var(--line-border-strong)] hover:shadow-[0_12px_30px_-16px_rgba(11,11,12,0.14)]"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line-border)] bg-[var(--surface-card-alt)] text-[var(--ink-primary)]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-[var(--ink-primary)]">
                  {highlight.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {highlight.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
