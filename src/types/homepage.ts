export interface NavLinkItem {
  label: string;
  href: string;
}

export interface ProblemItem {
  id: string;
  title: string;
  description: string;
}

export interface WorkflowStageItem {
  step: string;
  id: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
}

export interface SampleSupplierQuotation {
  id: string;
  supplierName: string;
  documentName: string;
  itemDescription: string;
  quantity: string;
  unitPrice: string;
  tax: string;
  deliveryTimeline: string;
  paymentTerms: string;
  totalAmount: string;
  validationStatus: "complete" | "attention";
  validationNotes: string[];
  missingOrRisk?: string;
}

export interface AIHighlightItem {
  id: string;
  title: string;
  description: string;
}

export interface LifecycleStageItem {
  step: string;
  title: string;
  summary: string;
}

export interface BenefitCardItem {
  number: string;
  id: string;
  title: string;
  description: string;
}
