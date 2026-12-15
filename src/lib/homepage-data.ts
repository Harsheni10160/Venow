import type {
  AIHighlightItem,
  BenefitCardItem,
  LifecycleStageItem,
  NavLinkItem,
  ProblemItem,
  SampleSupplierQuotation,
  WorkflowStageItem,
} from "@/types/homepage";

export const NAV_LINKS: NavLinkItem[] = [
  { label: "Platform", href: "/#platform" },
  { label: "Solutions", href: "/#solutions" },
  { label: "AI Intelligence", href: "/#ai-intelligence" },
  { label: "About", href: "/#why-venow" },
];

export const PROBLEM_ITEMS: ProblemItem[] = [
  {
    id: "fragmented",
    title: "Fragmented supplier information",
    description:
      "Supplier details and communication scattered across different places.",
  },
  {
    id: "manual",
    title: "Manual quotation comparison",
    description:
      "Comparing supplier offers takes time and leaves room for mistakes.",
  },
  {
    id: "approvals",
    title: "Uncontrolled purchasing approvals",
    description:
      "Requests and decisions get delayed without a clear approval workflow.",
  },
  {
    id: "visibility",
    title: "Limited purchase visibility",
    description:
      "Tracking orders, deliveries, and invoices becomes unnecessarily complicated.",
  },
];

export const SOLUTION_STAGES: WorkflowStageItem[] = [
  {
    step: "01",
    id: "suppliers",
    title: "Supplier Management",
    description:
      "Organize supplier profiles and maintain centralized supplier information.",
    imageSrc: "/images/supplier-management.webp",
    imageAlt:
      "Procurement manager and supplier reviewing machined steel product samples in a modern industrial office",
  },
  {
    step: "02",
    id: "requests",
    title: "Purchase Requests",
    description:
      "Create and manage purchase requests with clear visibility.",
    imageSrc: "/images/purchase-requests.webp",
    imageAlt:
      "Operations specialist reviewing a purchase request on a dark laptop beside a linen notebook and folder",
  },
  {
    step: "03",
    id: "ai-quotation",
    title: "AI Quotation Intelligence",
    description:
      "Upload, extract, compare, and analyze supplier quotations.",
    imageSrc: "/images/ai-quotation.webp",
    imageAlt:
      "Procurement analyst comparing printed supplier quotations and financial figures beside a laptop",
  },
  {
    step: "04",
    id: "approvals",
    title: "Purchase Approvals",
    description:
      "Review requests and manage purchasing decisions.",
    imageSrc: "/images/purchase-approvals.webp",
    imageAlt:
      "Two business managers reviewing and signing purchasing approval documents at a stone conference table",
  },
  {
    step: "05",
    id: "tracking",
    title: "Order & Delivery Tracking",
    description:
      "Monitor purchase orders, delivery progress, and goods receipts.",
    imageSrc: "/images/order-tracking.webp",
    imageAlt:
      "Logistics operations coordinator inspecting boxed inventory along dark steel shelving in a modern warehouse",
  },
  {
    step: "06",
    id: "invoices",
    title: "Invoice Verification",
    description:
      "Compare supplier invoices against purchase orders and received goods.",
    imageSrc: "/images/invoice-verification.webp",
    imageAlt:
      "Finance controller cross-checking printed supplier invoices against order records in a daylight office",
  },
];

export const SAMPLE_QUOTATIONS: SampleSupplierQuotation[] = [
  {
    id: "apex",
    supplierName: "Apex Industrial Supplies",
    documentName: "quote-apex-409.pdf",
    itemDescription: "CNC Machined Aluminum Housing (6061-T6)",
    quantity: "250 units",
    unitPrice: "$42.00",
    tax: "8.25% ($866.25)",
    deliveryTimeline: "10 business days",
    paymentTerms: "Not explicitly stated",
    totalAmount: "$11,366.25 (excl. freight)",
    validationStatus: "attention",
    validationNotes: [
      "Unit price and quantity parsed from PDF line table",
      "Shipping cost omitted in supplier document",
      "Payment terms missing — requires buyer confirmation",
    ],
    missingOrRisk: "Missing shipping & payment terms",
  },
  {
    id: "meridian",
    supplierName: "Meridian Precision Ltd.",
    documentName: "meridian-offer-882.pdf",
    itemDescription: "CNC Machined Aluminum Housing (6061-T6)",
    quantity: "250 units",
    unitPrice: "$43.10",
    tax: "8.25% ($888.94)",
    deliveryTimeline: "5 business days",
    paymentTerms: "Net 30",
    totalAmount: "$11,663.94",
    validationStatus: "complete",
    validationNotes: [
      "All core commercial fields present in PDF",
      "Freight marked included (FOB destination)",
      "Shortest quoted delivery timeline in comparison",
    ],
  },
  {
    id: "vanguard",
    supplierName: "Vanguard Metals Corp.",
    documentName: "vanguard-rfq-19.pdf",
    itemDescription: "CNC Machined Aluminum Housing (6061-T6)",
    quantity: "250 units",
    unitPrice: "$43.80",
    tax: "8.25% ($932.18)",
    deliveryTimeline: "12 business days",
    paymentTerms: "Net 45",
    totalAmount: "$12,232.18",
    validationStatus: "complete",
    validationNotes: [
      "Includes $350.00 palletized crating fee",
      "Longest lead time across current quotations",
      "Extended Net 45 payment terms verified",
    ],
  },
];

export const AI_HIGHLIGHTS: AIHighlightItem[] = [
  {
    id: "extraction",
    title: "Intelligent Extraction",
    description:
      "Extract relevant information from uploaded quotation documents.",
  },
  {
    id: "comparison",
    title: "Structured Comparison",
    description:
      "Compare supplier quotations using consistent fields.",
  },
  {
    id: "decision-support",
    title: "Decision Support",
    description:
      "Surface price differences, missing information, and potential concerns.",
  },
];

export const LIFECYCLE_STAGES: LifecycleStageItem[] = [
  {
    step: "01",
    title: "Purchase Request",
    summary: "Material needs and quantities submitted for review.",
  },
  {
    step: "02",
    title: "Quotation Comparison",
    summary: "Supplier PDFs extracted, validated, and compared side by side.",
  },
  {
    step: "03",
    title: "Approval",
    summary: "Authorized managers review spend and approve requests.",
  },
  {
    step: "04",
    title: "Purchase Order",
    summary: "User selects the supplier manually and issues a structured PO.",
  },
  {
    step: "05",
    title: "Delivery",
    summary: "Inbound supplier shipments tracked against expected dates.",
  },
  {
    step: "06",
    title: "Goods Receipt",
    summary: "Full or partial accepted and damaged quantities recorded.",
  },
  {
    step: "07",
    title: "Invoice Verification",
    summary: "Supplier invoices matched against PO and received quantities.",
  },
];

export const WHY_VENOW_BENEFITS: BenefitCardItem[] = [
  {
    number: "01",
    id: "centralized",
    title: "Centralized Operations",
    description:
      "Keep supplier and procurement information in one place.",
  },
  {
    number: "02",
    id: "decisions",
    title: "Better Decisions",
    description:
      "Make informed purchasing decisions with structured quotation comparisons.",
  },
  {
    number: "03",
    id: "controlled",
    title: "Controlled Purchasing",
    description:
      "Establish clear approval workflows and purchasing visibility.",
  },
  {
    number: "04",
    id: "traceability",
    title: "Complete Traceability",
    description:
      "Track the purchasing journey from request to invoice verification.",
  },
];

export const FOOTER_LINKS = [
  { label: "Platform", href: "/#platform" },
  { label: "AI Intelligence", href: "/#ai-intelligence" },
  { label: "Solutions", href: "/#solutions" },
  { label: "About", href: "/#why-venow" },
  { label: "Contact", href: "/get-started" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
] as const;
