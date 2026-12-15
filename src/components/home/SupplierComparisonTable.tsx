"use client";

import { AlertTriangle, CheckCircle2, X } from "lucide-react";
import {
  APEX_SELECTION_WARNING,
  COMPARISON_SUPPLIERS,
  formatUsdCurrency,
  type SupplierTabId,
} from "@/lib/ai-quotation-story";

interface SupplierComparisonTableProps {
  selectedSupplierId: SupplierTabId | null;
  onSelectSupplier: (id: SupplierTabId | null) => void;
  scrollControlled: boolean;
}

/**
 * Structured Supplier Comparison table for Beat 4 and static mobile/reduced-motion views.
 * Entrance sequence, totals count-up, and badges scrub via GSAP in Beat 4 while
 * Select / Clear selection remains independent interactive React state.
 */
export function SupplierComparisonTable({
  selectedSupplierId,
  onSelectSupplier,
  scrollControlled,
}: SupplierComparisonTableProps) {
  const chosenSupplier = COMPARISON_SUPPLIERS.find(
    (item) => item.id === selectedSupplierId
  );

  const hiddenRowStyle = scrollControlled ? { opacity: 0 } : undefined;

  return (
    <div
      data-cmp-card="true"
      data-testid="ai-comparison-card"
      style={hiddenRowStyle}
      className="rounded-xl border border-[var(--line-border)] bg-[var(--surface-card-alt)] p-3 sm:p-3.5"
    >
      <div
        data-cmp-header="true"
        style={hiddenRowStyle}
        className="flex flex-wrap items-center justify-between gap-2 pb-2"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
            Structured Supplier Comparison (3 Sample Quotations)
          </h3>
          {chosenSupplier?.id === "apex" ? (
            <span
              role="note"
              data-testid="ai-apex-selection-note"
              className="inline-flex items-center gap-1 rounded-md border border-amber-700/25 bg-[var(--status-warning-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--status-warning)]"
            >
              <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{APEX_SELECTION_WARNING}</span>
            </span>
          ) : (
            <span className="hidden text-xs text-[var(--ink-secondary)] xl:inline">
              Select a supplier to record your purchasing choice.
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span
            role="status"
            aria-live="polite"
            data-testid="ai-decision-status"
            className={`font-mono text-[11px] font-medium ${
              chosenSupplier
                ? "text-[var(--accent-primary-accessible)]"
                : "text-[var(--ink-primary)]"
            }`}
          >
            {chosenSupplier
              ? `Selected: ${chosenSupplier.supplierName} (buyer decision)`
              : "Pending buyer selection"}
          </span>

          {chosenSupplier ? (
            <button
              type="button"
              data-testid="ai-clear-selection"
              onClick={() => onSelectSupplier(null)}
              className="inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-md border border-[var(--line-border-strong)] bg-[var(--surface-card)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-black/30 hover:text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111114]"
            >
              <X className="h-3 w-3" aria-hidden="true" />
              Clear selection
            </button>
          ) : null}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--line-border)] bg-[var(--surface-card)] shadow-[0_6px_24px_-14px_rgba(11,11,12,0.1)] touch-pan-x">
        <table className="w-full min-w-[720px] border-collapse text-left text-[11.5px] sm:text-xs">
          <thead
            data-cmp-header="true"
            style={hiddenRowStyle}
            className="bg-[var(--surface-table-header)]"
          >
            <tr className="border-b border-[var(--line-border)] font-mono text-[10px] uppercase tracking-wider text-[var(--ink-primary)] whitespace-nowrap">
              <th scope="col" className="px-2.5 py-2 font-medium">
                Supplier
              </th>
              <th scope="col" className="px-2 py-2 font-medium">
                Unit Price
              </th>
              <th scope="col" className="px-2 py-2 font-medium">
                Shipping
              </th>
              <th scope="col" className="px-2 py-2 font-medium">
                Tax
              </th>
              <th scope="col" className="px-2 py-2 font-medium">
                Delivery
              </th>
              <th scope="col" className="px-2 py-2 font-medium">
                Payment Terms
              </th>
              <th scope="col" className="px-2 py-2 font-medium">
                Total
              </th>
              <th scope="col" className="px-2.5 py-2 text-right font-medium">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line-border)] bg-[var(--surface-table-row)]">
            {COMPARISON_SUPPLIERS.map((quote) => {
              const isChosen = selectedSupplierId === quote.id;
              return (
                <tr
                  key={quote.id}
                  data-cmp-row={quote.id}
                  data-testid={`ai-comparison-row-${quote.id}`}
                  data-selected={isChosen ? "true" : "false"}
                  style={hiddenRowStyle}
                  className={`transition-colors ${
                    isChosen ? "bg-[#F4F3EF]" : "hover:bg-[#F9F8F6]"
                  }`}
                >
                  <td className="px-2.5 py-2 align-middle">
                    <p className="font-semibold text-[var(--ink-primary)] whitespace-nowrap">
                      {quote.supplierName}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                      {quote.distinctionBadge ? (
                        <span
                          data-cmp-badge={quote.id}
                          style={hiddenRowStyle}
                          className="inline-flex shrink-0 items-center rounded-full border border-black/10 bg-[#F4F3EF] px-2 py-0.5 font-mono text-[10px] font-medium whitespace-nowrap text-[var(--ink-secondary)]"
                        >
                          {quote.distinctionBadge}
                        </span>
                      ) : null}
                      {quote.missingOrRisk ? (
                        <p className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-[var(--status-warning)]">
                          <AlertTriangle
                            className="h-3 w-3 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{quote.missingOrRisk}</span>
                        </p>
                      ) : (
                        <p className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-[var(--accent-primary-accessible)]">
                          <CheckCircle2
                            className="h-3 w-3 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Complete fields</span>
                        </p>
                      )}
                    </div>
                  </td>

                  <td className="px-2 py-2 align-middle font-mono tabular-nums text-[var(--ink-primary)] whitespace-nowrap">
                    {quote.unitPrice}
                  </td>

                  <td className="px-2 py-2 align-middle text-[var(--ink-secondary)] whitespace-nowrap">
                    {quote.shippingSummary}
                  </td>

                  <td className="px-2 py-2 align-middle font-mono tabular-nums text-[var(--ink-secondary)] whitespace-nowrap">
                    {quote.tax}
                  </td>

                  <td className="px-2 py-2 align-middle text-[var(--ink-primary)] whitespace-nowrap">
                    {quote.deliveryTimeline}
                  </td>

                  <td className="px-2 py-2 align-middle whitespace-nowrap">
                    <span
                      className={
                        quote.validationStatus === "attention"
                          ? "font-mono text-[11px] font-medium text-[var(--status-warning)]"
                          : "text-[var(--ink-secondary)]"
                      }
                    >
                      {quote.paymentTerms}
                    </span>
                  </td>

                  <td className="px-2 py-2 align-middle font-mono font-semibold tabular-nums text-[var(--ink-primary)]">
                    <span className="sr-only">{quote.totalAmount}</span>
                    <span
                      aria-hidden="true"
                      data-cmp-total={quote.id}
                      data-testid={`ai-comparison-total-${quote.id}`}
                      className="block whitespace-nowrap"
                    >
                      {scrollControlled
                        ? "$0.00"
                        : formatUsdCurrency(quote.numericTotal)}
                    </span>
                    {quote.totalSuffix ? (
                      <span
                        aria-hidden="true"
                        className="block whitespace-nowrap text-[10px] font-normal text-[var(--ink-secondary)]"
                      >
                        {quote.totalSuffix.trim()}
                      </span>
                    ) : null}
                  </td>

                  <td className="px-2.5 py-2 text-right align-middle whitespace-nowrap">
                    <button
                      type="button"
                      aria-pressed={isChosen}
                      data-testid={`ai-select-${quote.id}`}
                      onClick={() =>
                        onSelectSupplier(isChosen ? null : quote.id)
                      }
                      className={`inline-flex min-h-7 cursor-pointer items-center justify-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111114] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-card)] ${
                        isChosen
                          ? "border-[var(--accent-primary-accessible)] bg-[var(--status-success-bg)] text-[var(--accent-primary-accessible)]"
                          : "border-[#111114] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:bg-[#27272A]"
                      }`}
                    >
                      {isChosen ? (
                        <>
                          <CheckCircle2
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>Selected</span>
                        </>
                      ) : (
                        "Select"
                      )}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
