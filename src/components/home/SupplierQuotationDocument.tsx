"use client";

import type { ReactNode } from "react";
import { FileText } from "lucide-react";
import { motion } from "motion/react";
import type {
  ExtractionSlotId,
  SupplierStoryRecord,
} from "@/lib/ai-quotation-story";

interface HighlightTargetProps {
  fieldId: ExtractionSlotId;
  activeScrollTarget: boolean;
  staticHighlighted?: boolean;
  tone?: "yellow" | "amber";
  children: ReactNode;
}

function HighlightTarget({
  fieldId,
  activeScrollTarget,
  staticHighlighted = false,
  tone = "yellow",
  children,
}: HighlightTargetProps) {
  const bgClass =
    tone === "amber" ? "bg-amber-200/75" : "bg-[#FEF08A]/80";

  return (
    <span className="relative -mx-0.5 inline-block rounded-[2px] px-0.5">
      <span
        data-pdf-highlight={activeScrollTarget ? fieldId : undefined}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 origin-left rounded-[2px] ${bgClass}`}
        style={{
          transform: staticHighlighted ? "scaleX(1)" : "scaleX(0)",
        }}
      />
      <span
        data-pdf-field={activeScrollTarget ? fieldId : undefined}
        className="relative z-10"
      >
        {children}
      </span>
    </span>
  );
}

interface SupplierQuotationDocumentProps {
  supplier: SupplierStoryRecord;
  enableScrollHighlights: boolean;
  staticCompleted: boolean;
}

/**
 * Commercial supplier quotation PDF sheet with subtle paper grain, scan corner ticks,
 * and left-to-right GSAP-scrubbed highlight markers on target RFQ-409 values.
 */
export function SupplierQuotationDocument({
  supplier,
  enableScrollHighlights,
  staticCompleted,
}: SupplierQuotationDocumentProps) {
  const isApexScrollTarget = enableScrollHighlights && supplier.id === "apex";
  const showStaticHighlight = staticCompleted && supplier.id === "apex";

  return (
    <div className="rounded-xl border border-[var(--line-border)] bg-[var(--surface-card-alt)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line-border)] pb-3">
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
          Uploaded Supplier PDF
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--ink-primary)]">
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          {supplier.documentName}
        </span>
      </div>

      {/* Physical quotation sheet surface with understated scan/paper texture */}
      <div className="relative mt-3 overflow-hidden rounded-lg border border-black/12 bg-[#FCFBF8] p-3.5 text-[#18181B] shadow-[0_12px_28px_-18px_rgba(11,11,12,0.22)] sm:p-4">
        {/* Faint paper grain overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "radial-gradient(#0B0B0C 0.6px, transparent 0.6px), radial-gradient(#0B0B0C 0.5px, transparent 0.5px)",
            backgroundSize: "14px 14px, 23px 23px",
            backgroundPosition: "0 0, 7px 9px",
          }}
        />

        {/* Subtle scanner registration corner ticks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-2 top-2 h-2 w-2 border-l border-t border-black/20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2 top-2 h-2 w-2 border-r border-t border-black/20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l border-black/20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r border-black/20"
        />

        <motion.div
          key={supplier.id}
          initial={{ opacity: 0.35 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="relative z-10 space-y-2.5 text-xs"
        >
          {/* Document Letterhead */}
          <div className="flex flex-wrap items-start justify-between gap-2.5 border-b border-black/12 pb-2.5">
            <div>
              <p className="text-[13px] font-semibold tracking-tight text-[#0B0B0C]">
                {supplier.supplierName}
              </p>
              <p className="mt-0.5 text-[11px] text-[#52525B]">
                {supplier.supplierAddress}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0C]">
                Commercial Quotation
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[#3F3F46]">
                Ref: {supplier.rfqReference} · {supplier.issuedDate}
              </p>
            </div>
          </div>

          {/* Quoted Product */}
          <div className="rounded border border-black/10 bg-[#F7F5F0]/80 p-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
                Quoted Product
              </p>
              <p className="font-mono text-[10px] text-[#52525B]">
                {supplier.validUntil}
              </p>
            </div>
            <p className="mt-1 font-semibold text-[#0B0B0C]">
              <HighlightTarget
                fieldId="itemDescription"
                activeScrollTarget={isApexScrollTarget}
                staticHighlighted={showStaticHighlight}
              >
                {supplier.productName}
              </HighlightTarget>
            </p>
          </div>

          {/* Line-Item Table */}
          <div className="overflow-hidden rounded border border-black/12 bg-white/80">
            <div className="hidden grid-cols-12 border-b border-black/10 bg-[#F3F1EC] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#52525B] sm:grid">
              <span className="col-span-5">Line Description</span>
              <span className="col-span-2 text-right">Qty</span>
              <span className="col-span-2 text-right">Unit</span>
              <span className="col-span-3 text-right">Amount</span>
            </div>
            <div className="hidden grid-cols-12 items-start gap-1 px-2.5 py-2.5 text-[11px] text-[#18181B] sm:grid">
              <span className="col-span-5 pr-2 leading-snug">
                {supplier.lineItemDescription}
              </span>
              <span className="col-span-2 whitespace-nowrap text-right font-mono tabular-nums">
                <HighlightTarget
                  fieldId="quantity"
                  activeScrollTarget={isApexScrollTarget}
                  staticHighlighted={showStaticHighlight}
                >
                  {supplier.extracted.quantity}
                </HighlightTarget>
              </span>
              <span className="col-span-2 whitespace-nowrap text-right font-mono tabular-nums">
                <HighlightTarget
                  fieldId="unitPrice"
                  activeScrollTarget={isApexScrollTarget}
                  staticHighlighted={showStaticHighlight}
                >
                  {supplier.extracted.unitPrice}
                </HighlightTarget>
              </span>
              <span className="col-span-3 whitespace-nowrap text-right font-mono font-medium tabular-nums">
                {supplier.subtotal}
              </span>
            </div>

            {/* Compact mobile line-item layout prevents column crowding under 640px */}
            <div className="space-y-2 p-2.5 text-[11px] text-[#18181B] sm:hidden">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
                Line Description
              </p>
              <p className="leading-snug">{supplier.lineItemDescription}</p>
              <div className="grid grid-cols-3 gap-2 border-t border-black/10 pt-2 font-mono">
                <div>
                  <span className="block text-[9px] uppercase text-[#52525B]">
                    Qty
                  </span>
                  <span className="tabular-nums">
                    {supplier.extracted.quantity}
                  </span>
                </div>
                <div>
                  <span className="block text-[9px] uppercase text-[#52525B]">
                    Unit
                  </span>
                  <span className="tabular-nums">
                    {supplier.extracted.unitPrice}
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-[9px] uppercase text-[#52525B]">
                    Amount
                  </span>
                  <span className="font-medium tabular-nums">
                    {supplier.subtotal}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Taxes & Commercial Terms */}
          <div className="grid gap-3 border-t border-dashed border-black/15 pt-3 sm:grid-cols-2">
            <div className="space-y-2 text-[11px]">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
                  Delivery Timeline
                </p>
                <p className="mt-0.5 font-medium text-[#0B0B0C]">
                  <HighlightTarget
                    fieldId="deliveryTimeline"
                    activeScrollTarget={isApexScrollTarget}
                    staticHighlighted={showStaticHighlight}
                  >
                    {supplier.extracted.deliveryTimeline}
                  </HighlightTarget>
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
                  Shipping Information
                </p>
                <p className="mt-0.5 italic text-[#52525B]">
                  {supplier.shippingNote}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
                  Payment Terms
                </p>
                <p
                  className={`mt-0.5 border-b border-dotted border-black/25 pb-1 ${
                    supplier.validationStatus === "attention"
                      ? "italic text-[#52525B]"
                      : "font-medium text-[#0B0B0C]"
                  }`}
                >
                  {supplier.validationStatus === "attention" ? (
                    <HighlightTarget
                      fieldId="paymentTerms"
                      activeScrollTarget={isApexScrollTarget}
                      staticHighlighted={showStaticHighlight}
                      tone="amber"
                    >
                      {supplier.paymentTermsNote}
                    </HighlightTarget>
                  ) : (
                    supplier.paymentTermsNote
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded border border-black/10 bg-[#F7F5F0]/75 p-2.5 font-mono text-[11px]">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[#52525B]">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-[#0B0B0C]">
                    {supplier.subtotal}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#52525B]">
                  <span>
                    {supplier.taxLabel} (
                    <HighlightTarget
                      fieldId="taxes"
                      activeScrollTarget={isApexScrollTarget}
                      staticHighlighted={showStaticHighlight}
                    >
                      {supplier.taxRateHighlight}
                    </HighlightTarget>
                    )
                  </span>
                  <span className="tabular-nums text-[#0B0B0C]">
                    {supplier.taxAmount}
                  </span>
                </div>
              </div>
              <div className="mt-2.5 flex items-center justify-between border-t border-black/15 pt-2 font-semibold text-[#0B0B0C]">
                <span>Quoted Total</span>
                <span className="tabular-nums">{supplier.quotedTotal}</span>
              </div>
            </div>
          </div>

          {/* Understated signature / stamp footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-2 font-mono text-[10px] text-[#71717A]">
            <span>Sales Desk · Authorized Quotation Record</span>
            <span>Page 1 / 1</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
