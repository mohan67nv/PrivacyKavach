// =============================================================================
// Platform · Billing + Entitlements (S5.1) — State machine and contracts.
//
// THE FROZEN CONSTRAINT: Billing is a PROVIDER of plan.changed events consumed
// by the Entitlements projection. It never calls INTO the Capability Engine
// synchronously. Razorpay/e-mandates/web checkout/GST; 14-day no-card Pro trial
// and org trial request; full lifecycle from creation through dunning/suspension.
//
// D13 METER RULE: We meter AI analyses, connectors, and reports — NEVER documents.
// =============================================================================

// ─── Billing Periods ─────────────────────────────────────────────────────────

export const BILLING_PERIODS = ["monthly", "annual"] as const;
export type BillingPeriod = (typeof BILLING_PERIODS)[number];

// ─── Subscription Statuses ───────────────────────────────────────────────────

export const SUBSCRIPTION_STATUSES = [
  "trialing",
  "active",
  "past_due",
  "cancelled",
  "suspended",
  "paused",
  "expired",
] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

// ─── Payment Statuses ────────────────────────────────────────────────────────

export const PAYMENT_STATUSES = [
  "pending",
  "authorized",
  "captured",
  "failed",
  "refunded",
  "partially_refunded",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

// ─── Dunning Stages ─────────────────────────────────────────────────────────

export const DUNNING_STAGES = [
  "grace_period",
  "first_reminder",
  "second_reminder",
  "final_notice",
  "suspended",
] as const;
export type DunningStage = (typeof DUNNING_STAGES)[number];

// ─── Checkout Modes ──────────────────────────────────────────────────────────

export const CHECKOUT_MODES = ["web", "e_mandate", "upi_autopay"] as const;
export type CheckoutMode = (typeof CHECKOUT_MODES)[number];

// ─── GST Categories ─────────────────────────────────────────────────────────

export const GST_CATEGORIES = ["cgst", "sgst", "igst", "exempt"] as const;
export type GstCategory = (typeof GST_CATEGORIES)[number];

// ─── Proration Actions ───────────────────────────────────────────────────────

export const PRORATION_ACTIONS = [
  "upgrade",
  "downgrade",
  "cancel_immediate",
  "cancel_end_of_period",
] as const;
export type ProrationAction = (typeof PRORATION_ACTIONS)[number];

// ─── Refund Reasons ──────────────────────────────────────────────────────────

export const REFUND_REASONS = [
  "cancellation",
  "billing_error",
  "service_issue",
  "duplicate_charge",
  "other",
] as const;
export type RefundReason = (typeof REFUND_REASONS)[number];

// ─── Meter Warnings ──────────────────────────────────────────────────────────

export const METER_WARNINGS = [
  "approaching_limit",
  "at_limit",
  "over_limit",
  "reset",
] as const;
export type MeterWarning = (typeof METER_WARNINGS)[number];

// ─── RPC Endpoints ──────────────────────────────────────────────────────────

export const BILLING_RPC = {
  createSubscription: "platform.create_subscription",
  cancelSubscription: "platform.cancel_subscription",
  upgradeDowngrade: "platform.upgrade_downgrade",
  processPayment: "platform.process_payment",
  issueRefund: "platform.issue_refund",
  getDunningStatus: "platform.get_dunning_status",
  getInvoice: "platform.get_invoice",
  listInvoices: "platform.list_invoices",
  getSubscriptionStatus: "platform.get_subscription_status",
  requestOrgTrial: "platform.request_org_trial",
  applyPromoCode: "platform.apply_promo_code",
  getMeterUsage: "platform.get_meter_usage",
  acknowledgeMeterWarning: "platform.acknowledge_meter_warning",
  getGstInvoice: "platform.get_gst_invoice",
} as const;

export const BILLING_RPC_COUNT = Object.keys(BILLING_RPC).length; // 14

// ─── Interfaces ──────────────────────────────────────────────────────────────

export interface Subscription {
  id: string;
  workspace_id: string;
  plan: string;
  period: BillingPeriod;
  status: SubscriptionStatus;
  checkout_mode: CheckoutMode;
  trial_ends_at?: string;
  current_period_start: string;
  current_period_end: string;
  cancelled_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  workspace_id: string;
  subscription_id: string;
  amount_paise: number;
  currency: string;
  status: PaymentStatus;
  razorpay_payment_id?: string;
  razorpay_order_id?: string;
  refund_reason?: RefundReason;
  created_at: string;
  updated_at: string;
}

export interface Invoice {
  id: string;
  workspace_id: string;
  subscription_id: string;
  payment_id?: string;
  amount_paise: number;
  gst_details?: GstDetails;
  period_start: string;
  period_end: string;
  due_date: string;
  paid_at?: string;
  created_at: string;
}

export interface GstDetails {
  gstin: string;
  category: GstCategory;
  cgst_paise: number;
  sgst_paise: number;
  igst_paise: number;
  total_tax_paise: number;
}

export interface DunningState {
  id: string;
  workspace_id: string;
  subscription_id: string;
  stage: DunningStage;
  attempts: number;
  next_retry_at?: string;
  started_at: string;
  resolved_at?: string;
}

export interface MeterWarningRecord {
  id: string;
  workspace_id: string;
  metric: string;
  level: MeterWarning;
  current_usage: number;
  limit_value: number;
  acknowledged: boolean;
  created_at: string;
}

export interface ProrationPreview {
  action: ProrationAction;
  credit_paise: number;
  charge_paise: number;
  effective_date: string;
}

export interface OrgTrialRequest {
  id: string;
  workspace_id: string;
  requested_by: string;
  org_name: string;
  org_size: number;
  status: "pending" | "approved" | "rejected";
  requested_at: string;
  decided_at?: string;
}
