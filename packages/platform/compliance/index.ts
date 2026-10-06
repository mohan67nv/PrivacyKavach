// =============================================================================
// Platform · Compliance Center (S4.4)
//
// Grievance, breach assessment/notification, RoPA, privacy-policy generation/
// versioning, statutory timers, WhatsApp/guardian consent, multilingual templates.
// =============================================================================

// ─── Grievance Statuses ──────────────────────────────────────────────────────
export const GRIEVANCE_STATUSES = [
  "submitted",
  "acknowledged",
  "investigating",
  "resolved",
  "escalated",
  "closed",
] as const;
export type GrievanceStatus = (typeof GRIEVANCE_STATUSES)[number];

// ─── Breach Severity ─────────────────────────────────────────────────────────
export const BREACH_SEVERITIES = [
  "low",
  "medium",
  "high",
  "critical",
] as const;
export type BreachSeverity = (typeof BREACH_SEVERITIES)[number];

// ─── Breach Statuses ─────────────────────────────────────────────────────────
export const BREACH_STATUSES = [
  "detected",
  "assessing",
  "contained",
  "notifying",
  "notified",
  "remediated",
  "closed",
] as const;
export type BreachStatus = (typeof BREACH_STATUSES)[number];

// ─── Notification Channels ───────────────────────────────────────────────────
export const NOTIFICATION_CHANNELS = [
  "email",
  "sms",
  "whatsapp",
  "in_app",
  "postal",
] as const;
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

// ─── RoPA Categories ─────────────────────────────────────────────────────────
export const ROPA_CATEGORIES = [
  "collection",
  "storage",
  "processing",
  "sharing",
  "deletion",
  "cross_border",
] as const;
export type RopaCategory = (typeof ROPA_CATEGORIES)[number];

// ─── Privacy Policy Statuses ─────────────────────────────────────────────────
export const POLICY_DOC_STATUSES = [
  "draft",
  "under_review",
  "approved",
  "published",
  "archived",
] as const;
export type PolicyDocStatus = (typeof POLICY_DOC_STATUSES)[number];

// ─── Consent Channel Types ───────────────────────────────────────────────────
export const CONSENT_CHANNELS = [
  "web_form",
  "whatsapp",
  "sms",
  "in_app",
  "guardian",
  "verbal_recorded",
] as const;
export type ConsentChannel = (typeof CONSENT_CHANNELS)[number];

// ─── Template Languages ──────────────────────────────────────────────────────
export const TEMPLATE_LANGUAGES = [
  "en",
  "hi",
  "ta",
  "te",
  "mr",
  "bn",
  "gu",
  "kn",
] as const;
export type TemplateLanguage = (typeof TEMPLATE_LANGUAGES)[number];

// ─── Statutory Timer Types ───────────────────────────────────────────────────
export const STATUTORY_TIMER_TYPES = [
  "breach_notification_72h",
  "dsar_response_30d",
  "grievance_acknowledgement_48h",
  "grievance_resolution_30d",
  "consent_withdrawal_7d",
  "data_retention_expiry",
] as const;
export type StatutoryTimerType = (typeof STATUTORY_TIMER_TYPES)[number];

// ─── Interfaces ──────────────────────────────────────────────────────────────

export interface Grievance {
  id: string;
  workspaceId: string;
  status: GrievanceStatus;
  submitterEmail: string;
  subject: string;
  description: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
  deadlineAt: string;
}

export interface BreachAssessment {
  id: string;
  workspaceId: string;
  severity: BreachSeverity;
  status: BreachStatus;
  affectedCount: number;
  dataCategories: string[];
  detectedAt: string;
  containedAt?: string;
  notifiedAt?: string;
  notificationChannels: NotificationChannel[];
  regulatorNotified: boolean;
}

export interface RopaEntry {
  id: string;
  workspaceId: string;
  category: RopaCategory;
  purpose: string;
  dataCategories: string[];
  legalBasis: string;
  retentionDays: number;
  crossBorder: boolean;
  lastReviewedAt: string;
}

export interface PolicyDocument {
  id: string;
  workspaceId: string;
  title: string;
  version: number;
  status: PolicyDocStatus;
  language: TemplateLanguage;
  contentHash: string;
  publishedAt?: string;
  approvedBy?: string;
}

export interface ConsentTemplate {
  id: string;
  workspaceId: string;
  channel: ConsentChannel;
  language: TemplateLanguage;
  purpose: string;
  templateBody: string;
  guardianRequired: boolean;
  version: number;
}

export interface StatutoryTimer {
  id: string;
  workspaceId: string;
  timerType: StatutoryTimerType;
  entityId: string;
  startedAt: string;
  deadlineAt: string;
  completedAt?: string;
  breached: boolean;
}

// ─── RPC ─────────────────────────────────────────────────────────────────────
export const COMPLIANCE_RPC = {
  submitGrievance: "platform.compliance_submit_grievance",
  acknowledgeGrievance: "platform.compliance_acknowledge_grievance",
  resolveGrievance: "platform.compliance_resolve_grievance",
  reportBreach: "platform.compliance_report_breach",
  assessBreach: "platform.compliance_assess_breach",
  notifyBreach: "platform.compliance_notify_breach",
  getRopa: "platform.compliance_get_ropa",
  updateRopa: "platform.compliance_update_ropa",
  createPolicyDoc: "platform.compliance_create_policy_doc",
  publishPolicyDoc: "platform.compliance_publish_policy_doc",
  createConsentTemplate: "platform.compliance_create_consent_template",
  getStatutoryTimers: "platform.compliance_get_statutory_timers",
  startTimer: "platform.compliance_start_timer",
  completeTimer: "platform.compliance_complete_timer",
} as const;

export const COMPLIANCE_RPC_COUNT = Object.keys(COMPLIANCE_RPC).length;
