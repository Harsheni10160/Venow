"use client";

import { AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import {
  APPLICATION_VALIDATION_RULES,
  VALIDATION_STATUS_BADGE,
} from "@/lib/ai-quotation-story";

interface ValidationStatusCardProps {
  scrollControlled: boolean;
  compact?: boolean;
}

/**
 * Application Validation Status card for Beat 3 (scroll-scrubbed reveal)
 * and Beat 4 / mobile / reduced-motion static summary.
 */
export function ValidationStatusCard({
  scrollControlled,
  compact = false,
}: ValidationStatusCardProps) {
  const hiddenStartStyle = scrollControlled ? { opacity: 0 } : undefined;

  return (
    <div
      data-val-card="true"
      data-testid="ai-validation-card"
      style={hiddenStartStyle}
      className={`flex h-full flex-col justify-between rounded-xl border border-[var(--line-border-strong)] bg-[var(--surface-card)] shadow-[0_8px_24px_-16px_rgba(11,11,12,0.12)] ${
        compact ? "p-3" : "p-5 sm:p-6"
      }`}
    >
      <div>
        <div
          data-val-header="true"
          style={hiddenStartStyle}
          className={`flex items-center justify-between gap-2 border-b border-[var(--line-border)] ${
            compact ? "pb-2" : "pb-3.5"
          }`}
        >
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--ink-primary)]">
            2. Application Validation Status
          </span>
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-[var(--accent-primary-accessible)]"
            aria-hidden="true"
          />
        </div>

        <div
          data-val-header="true"
          style={hiddenStartStyle}
          className={`flex flex-wrap items-center justify-between gap-2 ${
            compact ? "mt-2" : "mt-4"
          }`}
        >
          <div>
            <p
              className={`font-semibold text-[var(--ink-primary)] ${
                compact ? "text-xs sm:text-sm" : "text-sm sm:text-base"
              }`}
            >
              Apex Industrial Supplies
            </p>
            {!compact ? (
              <p className="mt-0.5 font-mono text-[11px] text-[var(--ink-muted)]">
                quote-apex-409.pdf · RFQ-409
              </p>
            ) : null}
          </div>

          <span
            data-val-badge="true"
            data-testid="ai-validation-badge"
            style={hiddenStartStyle}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-700/25 bg-[var(--status-warning-bg)] px-2.5 py-0.5 font-mono text-[11px] font-medium whitespace-nowrap text-[var(--status-warning)]"
          >
            <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{VALIDATION_STATUS_BADGE}</span>
          </span>
        </div>

        <ul
          className={`grid ${
            compact ? "mt-2 gap-1.5 text-[11.5px]" : "mt-4 gap-2.5 text-xs sm:text-sm"
          }`}
        >
          {APPLICATION_VALIDATION_RULES.map((rule) => {
            const isSuccess = rule.status === "success";
            return (
              <li
                key={rule.id}
                data-val-item={rule.id}
                data-testid={`ai-validation-rule-${rule.id}`}
                style={hiddenStartStyle}
                className={`flex items-start gap-2 rounded-lg border px-2.5 ${
                  compact ? "py-1.5" : "py-2.5 px-3 gap-2.5"
                } ${
                  isSuccess
                    ? "border-emerald-700/20 bg-[var(--status-success-bg)] text-[var(--ink-primary)]"
                    : "border-amber-700/25 bg-[var(--status-warning-bg)] text-[var(--ink-primary)]"
                }`}
              >
                {isSuccess ? (
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary-accessible)]"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-warning)]"
                    aria-hidden="true"
                  />
                )}
                <span className="leading-snug">{rule.label}</span>
              </li>
            );
          })}
        </ul>
      </div>

      {!compact ? (
        <p className="mt-4 border-t border-[var(--line-border)] pt-3 font-mono text-[11px] text-[var(--ink-muted)]">
          Deterministic checks applied before buyer comparison
        </p>
      ) : null}
    </div>
  );
}
