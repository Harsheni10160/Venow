"use client";

import { useCallback, useRef } from "react";
import { AlertTriangle } from "lucide-react";
import { motion } from "motion/react";
import {
  EXTRACTION_FIELD_SLOTS,
  SUPPLIER_STORY_RECORDS,
  SUPPLIER_TABS,
  type SupplierStoryRecord,
  type SupplierTabId,
} from "@/lib/ai-quotation-story";

interface ExtractionPanelProps {
  supplier: SupplierStoryRecord;
  activeSupplierId: SupplierTabId;
  onSelectSupplier: (id: SupplierTabId) => void;
  /** True only on desktop scroll-driven mode when Apex is active. */
  scrollControlled: boolean;
  /** Used for accessible status text in the header. */
  activeBeatStep: "01" | "02" | "03" | "04";
}

/**
 * Extracted Data card with Apex / Meridian / Vanguard supplier tabs.
 * On desktop scroll-driven mode with Apex active, GSAP scrubs skeleton -> value transitions
 * (including amber missing-field warning for Payment Terms) synced to Beat 2 progress.
 */
export function ExtractionPanel({
  supplier,
  activeSupplierId,
  onSelectSupplier,
  scrollControlled,
  activeBeatStep,
}: ExtractionPanelProps) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleTabKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
      let nextIndex: number | null = null;
      if (event.key === "ArrowRight") {
        nextIndex = (index + 1) % SUPPLIER_TABS.length;
      } else if (event.key === "ArrowLeft") {
        nextIndex = (index - 1 + SUPPLIER_TABS.length) % SUPPLIER_TABS.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = SUPPLIER_TABS.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        const nextId = SUPPLIER_TABS[nextIndex];
        onSelectSupplier(nextId);
        tabRefs.current[nextIndex]?.focus();
      }
    },
    [onSelectSupplier]
  );

  const showCompletedStatic = !scrollControlled;
  const headerStatusText = showCompletedStatic
    ? "Extracted fields"
    : activeBeatStep === "01"
      ? "Awaiting extraction"
      : "Extracting via AI";

  return (
    <div className="flex h-full flex-col justify-between rounded-xl border border-[var(--line-border)] bg-[var(--surface-card-alt)] p-4 sm:p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line-border)] pb-3">
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
            Extracted Data
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
            {headerStatusText}
          </span>
        </div>

        {/* Supplier Tabs: Apex (default scroll-driven), Meridian, Vanguard */}
        <div
          role="tablist"
          aria-label="Select supplier quotation"
          className="mt-3.5 flex flex-wrap gap-2"
        >
          {SUPPLIER_TABS.map((tabId, index) => {
            const record = SUPPLIER_STORY_RECORDS[tabId];
            const isSelected = activeSupplierId === tabId;
            const hasAttention = record.validationStatus === "attention";

            return (
              <button
                key={tabId}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                data-supplier-tab={tabId}
                onClick={() => onSelectSupplier(tabId)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111114] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-card-alt)] ${
                  isSelected
                    ? "border-[#111114] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]"
                    : "border-[var(--line-border-strong)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-black/25 hover:text-[var(--ink-primary)]"
                }`}
              >
                <span>{record.shortLabel}</span>
                {hasAttention ? (
                  <AlertTriangle
                    aria-label="Missing field flagged"
                    className={`h-3 w-3 shrink-0 ${
                      isSelected
                        ? "text-amber-300"
                        : "text-[var(--status-warning)]"
                    }`}
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Extracted Fields Grid */}
        <motion.dl
          key={supplier.id}
          initial={{ opacity: 0.35 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="mt-3.5 grid gap-2.5 sm:grid-cols-2"
        >
          {EXTRACTION_FIELD_SLOTS.map((slot) => {
            const value = supplier.extracted[slot.id];
            const isPaymentMissing =
              slot.id === "paymentTerms" &&
              supplier.validationStatus === "attention";

            const cardAppearance =
              showCompletedStatic && isPaymentMissing
                ? "border-amber-700/25 bg-[var(--status-warning-bg)]"
                : "border-[var(--line-border)] bg-[var(--surface-card)]";

            return (
              <div
                key={slot.id}
                data-payment-card={
                  !showCompletedStatic && isPaymentMissing ? "true" : undefined
                }
                className={`rounded-lg border p-3 transition-colors ${cardAppearance} ${
                  slot.spanFull ? "sm:col-span-2" : ""
                }`}
              >
                <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                  {slot.label}
                </dt>

                <dd
                  data-extract-slot={!showCompletedStatic ? slot.id : undefined}
                  className="relative mt-1.5 min-h-[20px] text-sm leading-5"
                >
                  {/* Accessible complete value for screen readers */}
                  <span className="sr-only">{value}</span>

                  {showCompletedStatic ? (
                    <span
                      aria-hidden="true"
                      data-testid={`extracted-static-${slot.id}`}
                      className={`flex items-center gap-1.5 font-medium ${
                        slot.isMono ? "font-mono tabular-nums" : ""
                      } ${
                        isPaymentMissing
                          ? "text-[var(--status-warning)]"
                          : "text-[var(--ink-primary)]"
                      }`}
                    >
                      {isPaymentMissing ? (
                        <AlertTriangle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span>{value}</span>
                    </span>
                  ) : (
                    <>
                      {/* Skeleton placeholder faded out by GSAP when chip/warning lands */}
                      <span
                        aria-hidden="true"
                        data-slot-skeleton={slot.id}
                        className={`block h-3.5 rounded bg-[var(--surface-table-header)] ${
                          slot.spanFull ? "w-4/5" : "w-3/4"
                        }`}
                      />
                      {/* Extracted value revealed by GSAP on arrival */}
                      <span
                        aria-hidden="true"
                        data-slot-value={slot.id}
                        style={{ opacity: 0 }}
                        className={`absolute inset-0 flex items-center gap-1.5 font-medium ${
                          slot.isMono ? "font-mono tabular-nums" : ""
                        } ${
                          isPaymentMissing
                            ? "text-[var(--status-warning)]"
                            : "text-[var(--ink-primary)]"
                        }`}
                      >
                        {isPaymentMissing ? (
                          <AlertTriangle
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                        ) : null}
                        <span className="truncate">{value}</span>
                      </span>
                    </>
                  )}
                </dd>
              </div>
            );
          })}
        </motion.dl>
      </div>

      <p className="mt-4 border-t border-[var(--line-border)] pt-3 font-mono text-[11px] text-[var(--ink-muted)]">
        {supplier.validationStatus === "attention"
          ? "Missing payment terms flagged for buyer review"
          : "All core commercial fields present in sample PDF"}
      </p>
    </div>
  );
}
