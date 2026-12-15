import { SAMPLE_QUOTATIONS } from "@/lib/homepage-data";

export type QuotationStoryBeatIndex = 0 | 1 | 2 | 3;

export type SupplierTabId = "apex" | "meridian" | "vanguard";

export interface QuotationStoryBeat {
  step: "01" | "02" | "03" | "04";
  index: QuotationStoryBeatIndex;
  title: string;
  range: readonly [number, number];
}

export const QUOTATION_STORY_BEATS: readonly QuotationStoryBeat[] = [
  {
    step: "01",
    index: 0,
    title: "Quotation received",
    range: [0, 0.25],
  },
  {
    step: "02",
    index: 1,
    title: "Field extraction",
    range: [0.25, 0.5],
  },
  {
    step: "03",
    index: 2,
    title: "Application validation",
    range: [0.5, 0.75],
  },
  {
    step: "04",
    index: 3,
    title: "AI observations and comparison",
    range: [0.75, 1],
  },
] as const;

export type ExtractionSlotId =
  | "itemDescription"
  | "quantity"
  | "unitPrice"
  | "taxes"
  | "deliveryTimeline"
  | "paymentTerms";

export type ChipExtractionFieldId = Exclude<ExtractionSlotId, "paymentTerms">;

export interface ExtractionFieldSlotConfig {
  id: ExtractionSlotId;
  label: string;
  spanFull: boolean;
  isMono: boolean;
}

export const EXTRACTION_FIELD_SLOTS: readonly ExtractionFieldSlotConfig[] = [
  {
    id: "itemDescription",
    label: "Item description",
    spanFull: true,
    isMono: false,
  },
  { id: "quantity", label: "Quantity", spanFull: false, isMono: false },
  { id: "unitPrice", label: "Unit price", spanFull: false, isMono: true },
  { id: "taxes", label: "Taxes", spanFull: false, isMono: true },
  {
    id: "deliveryTimeline",
    label: "Delivery timeline",
    spanFull: false,
    isMono: false,
  },
  {
    id: "paymentTerms",
    label: "Payment terms",
    spanFull: true,
    isMono: false,
  },
] as const;

/** Exact sequential order of the five chip-animated fields during Beat 2. */
export const CHIP_EXTRACTION_ORDER: readonly {
  id: ChipExtractionFieldId;
  chipText: string;
}[] = [
  {
    id: "itemDescription",
    chipText: "CNC Machined Aluminum Housing 6061-T6",
  },
  { id: "quantity", chipText: "250 units" },
  { id: "unitPrice", chipText: "$42.00" },
  { id: "taxes", chipText: "8.25%" },
  { id: "deliveryTimeline", chipText: "10 business days" },
] as const;

export interface SupplierStoryRecord {
  id: SupplierTabId;
  shortLabel: string;
  rfqReference: string;
  documentName: string;
  supplierName: string;
  supplierAddress: string;
  issuedDate: string;
  validUntil: string;
  productName: string;
  lineItemDescription: string;
  subtotal: string;
  taxLabel: string;
  taxRateHighlight: string;
  taxAmount: string;
  shippingNote: string;
  paymentTermsNote: string;
  quotedTotal: string;
  validationStatus: "attention" | "complete";
  extracted: Record<ExtractionSlotId, string>;
}

const [apex, meridian, vanguard] = SAMPLE_QUOTATIONS;

export const SUPPLIER_STORY_RECORDS: Record<
  SupplierTabId,
  SupplierStoryRecord
> = {
  apex: {
    id: "apex",
    shortLabel: "Apex",
    rfqReference: "RFQ-409",
    documentName: apex.documentName,
    supplierName: apex.supplierName,
    supplierAddress: "1480 Forge Parkway, Suite 210 · Cleveland, OH",
    issuedDate: "Issued: Oct 14",
    validUntil: "Valid: 15 days",
    productName: "CNC Machined Aluminum Housing 6061-T6",
    lineItemDescription:
      "CNC Machined Aluminum Housing 6061-T6 — 5-axis milled enclosure, deburred & anodized prep",
    subtotal: "$10,500.00",
    taxLabel: "Sales Tax",
    taxRateHighlight: "8.25%",
    taxAmount: "$866.25",
    shippingNote: "Freight / shipping charges not itemized on document",
    paymentTermsNote: "Not explicitly stated — subject to buyer confirmation",
    quotedTotal: apex.totalAmount,
    validationStatus: apex.validationStatus,
    extracted: {
      itemDescription: "CNC Machined Aluminum Housing 6061-T6",
      quantity: apex.quantity,
      unitPrice: apex.unitPrice,
      taxes: "8.25%",
      deliveryTimeline: apex.deliveryTimeline,
      paymentTerms: apex.paymentTerms,
    },
  },
  meridian: {
    id: "meridian",
    shortLabel: "Meridian",
    rfqReference: "RFQ-409",
    documentName: meridian.documentName,
    supplierName: meridian.supplierName,
    supplierAddress: "742 Precision Way, Bldg B · Detroit, MI",
    issuedDate: "Issued: Oct 14",
    validUntil: "Valid: 30 days",
    productName: meridian.itemDescription,
    lineItemDescription:
      "CNC Machined Aluminum Housing (6061-T6) — certified tolerance & bead-blast finish",
    subtotal: "$10,775.00",
    taxLabel: "Sales Tax",
    taxRateHighlight: "8.25%",
    taxAmount: "$888.94",
    shippingNote: "Freight included (FOB destination)",
    paymentTermsNote: meridian.paymentTerms,
    quotedTotal: meridian.totalAmount,
    validationStatus: meridian.validationStatus,
    extracted: {
      itemDescription: meridian.itemDescription,
      quantity: meridian.quantity,
      unitPrice: meridian.unitPrice,
      taxes: meridian.tax,
      deliveryTimeline: meridian.deliveryTimeline,
      paymentTerms: meridian.paymentTerms,
    },
  },
  vanguard: {
    id: "vanguard",
    shortLabel: "Vanguard",
    rfqReference: "RFQ-409",
    documentName: vanguard.documentName,
    supplierName: vanguard.supplierName,
    supplierAddress: "3100 Foundry Boulevard · Pittsburgh, PA",
    issuedDate: "Issued: Oct 15",
    validUntil: "Valid: 21 days",
    productName: vanguard.itemDescription,
    lineItemDescription:
      "CNC Machined Aluminum Housing (6061-T6) — billet 6061-T6 with QC inspection report",
    subtotal: "$10,950.00",
    taxLabel: "Sales Tax",
    taxRateHighlight: "8.25%",
    taxAmount: "$932.18",
    shippingNote: "Includes $350.00 palletized crating fee",
    paymentTermsNote: vanguard.paymentTerms,
    quotedTotal: vanguard.totalAmount,
    validationStatus: vanguard.validationStatus,
    extracted: {
      itemDescription: vanguard.itemDescription,
      quantity: vanguard.quantity,
      unitPrice: vanguard.unitPrice,
      taxes: vanguard.tax,
      deliveryTimeline: vanguard.deliveryTimeline,
      paymentTerms: vanguard.paymentTerms,
    },
  },
};

export const SUPPLIER_TABS: readonly SupplierTabId[] = [
  "apex",
  "meridian",
  "vanguard",
] as const;

export interface ValidationRuleItem {
  id: string;
  label: string;
  status: "success" | "warning";
}

export const APPLICATION_VALIDATION_RULES: readonly ValidationRuleItem[] = [
  {
    id: "unit-price",
    label: "Unit price parsed successfully.",
    status: "success",
  },
  {
    id: "shipping",
    label: "Shipping cost omitted — requires review.",
    status: "warning",
  },
  {
    id: "payment-terms",
    label: "Payment terms missing — requires buyer confirmation.",
    status: "warning",
  },
] as const;

export const VALIDATION_STATUS_BADGE = "Needs user review";

export const AI_OBSERVATIONS_COPY = {
  lead: "Apex Industrial Supplies shows the lowest unit price ($42.00), but omits shipping charges and payment terms. Meridian Precision Ltd. includes freight and offers the shortest delivery timeline (5 business days).",
  followUp:
    "Confirm missing freight and payment terms on Apex's document before selecting a supplier.",
} as const;

export interface ComparisonSupplierRow {
  id: SupplierTabId;
  supplierName: string;
  unitPrice: string;
  shippingSummary: string;
  tax: string;
  deliveryTimeline: string;
  paymentTerms: string;
  totalAmount: string;
  numericTotal: number;
  totalSuffix: string;
  validationStatus: "attention" | "complete";
  missingOrRisk?: string;
  distinctionBadge?: string;
}

export const COMPARISON_SUPPLIERS: readonly ComparisonSupplierRow[] = [
  {
    id: "apex",
    supplierName: apex.supplierName,
    unitPrice: apex.unitPrice,
    shippingSummary: "Omitted (unquoted)",
    tax: apex.tax,
    deliveryTimeline: apex.deliveryTimeline,
    paymentTerms: apex.paymentTerms,
    totalAmount: apex.totalAmount,
    numericTotal: 11366.25,
    totalSuffix: " (excl. freight)",
    validationStatus: apex.validationStatus,
    missingOrRisk: apex.missingOrRisk,
    distinctionBadge: "Lowest unit price",
  },
  {
    id: "meridian",
    supplierName: meridian.supplierName,
    unitPrice: meridian.unitPrice,
    shippingSummary: "Included (FOB dest.)",
    tax: meridian.tax,
    deliveryTimeline: meridian.deliveryTimeline,
    paymentTerms: meridian.paymentTerms,
    totalAmount: meridian.totalAmount,
    numericTotal: 11663.94,
    totalSuffix: "",
    validationStatus: meridian.validationStatus,
    distinctionBadge: "Fastest delivery",
  },
  {
    id: "vanguard",
    supplierName: vanguard.supplierName,
    unitPrice: vanguard.unitPrice,
    shippingSummary: "$350.00 crating incl.",
    tax: vanguard.tax,
    deliveryTimeline: vanguard.deliveryTimeline,
    paymentTerms: vanguard.paymentTerms,
    totalAmount: vanguard.totalAmount,
    numericTotal: 12232.18,
    totalSuffix: "",
    validationStatus: vanguard.validationStatus,
  },
] as const;

export const APEX_SELECTION_WARNING =
  "Shipping and payment terms still need confirmation.";

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatUsdCurrency(amount: number): string {
  return usdFormatter.format(Number.isFinite(amount) ? amount : 0);
}

export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function getBeatIndexFromProgress(
  progress: number
): QuotationStoryBeatIndex {
  const clamped = clampProgress(progress);
  if (clamped < 0.25) return 0;
  if (clamped < 0.5) return 1;
  if (clamped < 0.75) return 2;
  return 3;
}

export function getBeatProgress(
  progress: number,
  beatIndex: QuotationStoryBeatIndex
): number {
  const start = beatIndex * 0.25;
  const clamped = clampProgress(progress);
  return Math.min(1, Math.max(0, (clamped - start) / 0.25));
}
