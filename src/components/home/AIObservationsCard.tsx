"use client";

import { AI_OBSERVATIONS_COPY } from "@/lib/ai-quotation-story";

interface AIObservationsCardProps {
  scrollControlled: boolean;
}

/**
 * AI-Generated Observations card with scroll-scrubbed GSAP character reveal in Beat 4
 * and immediate static complete copy for mobile / prefers-reduced-motion.
 */
export function AIObservationsCard({
  scrollControlled,
}: AIObservationsCardProps) {
  return (
    <div
      data-ai-obs-card="true"
      data-testid="ai-observations-card"
      style={scrollControlled ? { opacity: 0 } : undefined}
      className="flex h-full flex-col justify-between rounded-xl border border-[var(--line-border-strong)] bg-[var(--surface-card)] p-3 shadow-[0_8px_24px_-16px_rgba(11,11,12,0.12)] sm:p-3.5"
    >
      <div>
        <div className="flex items-center justify-between gap-2 border-b border-[var(--line-border)] pb-2">
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--ink-primary)]">
            3. AI-Generated Observations
          </span>
          <span className="shrink-0 whitespace-nowrap rounded-full border border-[var(--line-border-strong)] bg-[var(--surface-card-alt)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
            Advisory only
          </span>
        </div>

        {/* Accessible complete observation text without per-character live announcements */}
        <span className="sr-only">
          {AI_OBSERVATIONS_COPY.lead} {AI_OBSERVATIONS_COPY.followUp}
        </span>

        <div aria-hidden="true" className="mt-3 space-y-2">
          <p className="relative text-xs leading-relaxed text-[var(--ink-primary)] sm:text-[13px]">
            <span className="invisible block select-none">
              {AI_OBSERVATIONS_COPY.lead}
            </span>
            <span className="absolute inset-0 block">
              <span data-ai-obs-p1="true" data-testid="ai-observations-p1">
                {scrollControlled ? "" : AI_OBSERVATIONS_COPY.lead}
              </span>
              {scrollControlled ? (
                <span
                  data-ai-obs-cursor="p1"
                  className="ml-0.5 inline-block h-[0.95em] w-[1.5px] translate-y-[0.12em] bg-[#0B0B0C]"
                />
              ) : null}
            </span>
          </p>

          <p className="relative text-xs leading-relaxed text-[var(--ink-secondary)]">
            <span className="invisible block select-none">
              {AI_OBSERVATIONS_COPY.followUp}
            </span>
            <span className="absolute inset-0 block">
              <span data-ai-obs-p2="true" data-testid="ai-observations-p2">
                {scrollControlled ? "" : AI_OBSERVATIONS_COPY.followUp}
              </span>
              {scrollControlled ? (
                <span
                  data-ai-obs-cursor="p2"
                  style={{ opacity: 0 }}
                  className="ml-0.5 inline-block h-[0.95em] w-[1.5px] translate-y-[0.12em] bg-[#52525B]"
                />
              ) : null}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
