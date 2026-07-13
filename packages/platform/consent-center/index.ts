// =============================================================================
// Platform · Consent Center + Bulk Consent (S2.3)
//
// The FEATURE SURFACE atop A5 Consent Processing (S0.6). A5 owns the purpose
// gate, consent lifecycle, and processing evidence. This package owns consent
// notices, capture channels, bulk collection, guardian/minor flows, and the
// consent center UI surface.
// =============================================================================

import type { ConsentStatus, LawfulBasis } from "../consent/index.ts";

// ─── Consent Capture Channels ──────────────────────────────────────────────

export const CONSENT_CAPTURE_CHANNELS = [
  "mobile_app", "web_portal", "whatsapp", "webhook", "bulk_import", "offline",
] as const;
export type ConsentCaptureChannel = typeof CONSENT_CAPTURE_CHANNELS[number];

// ─── Consent Notices (multilingual, versioned) ─────────────────────────────

export const CONSENT_NOTICE_STATUSES = [
  "draft", "published", "superseded", "archived",
] as const;
export type ConsentNoticeStatus = typeof CONSENT_NOTICE_STATUSES[number];

export interface ConsentNotice {
  id: string;
  workspaceId: string;
  purposeCode: string;
  version: number;
  status: ConsentNoticeStatus;
  title: string;
  defaultLocale: string;
  publishedAt?: string;
}

export interface ConsentNoticeTranslation {
  noticeId: string;
  locale: string;
  title: string;
  body: string;
  summary: string;
}

export const CONSENT_NOTICE_LOCALES = [
  "en", "hi", "mr", "ta", "te", "kn", "bn", "gu", "ml", "pa",
] as const;

// ─── Guardian / Minor Age Verification ─────────────────────────────────────

export const AGE_VERIFICATION_METHODS = [
  "self_declaration", "document_upload", "guardian_attestation", "digital_locker",
] as const;
export type AgeVerificationMethod = typeof AGE_VERIFICATION_METHODS[number];

export const MINOR_AGE_THRESHOLD = 18 as const;

export interface GuardianConsent {
  consentId: string;
  guardianSubjectRef: string;
  minorSubjectRef: string;
  verificationMethod: AgeVerificationMethod;
  verified: boolean;
  verifiedAt?: string;
}

// ─── Bulk Consent Collection ───────────────────────────────────────────────

export const BULK_CONSENT_STATUSES = [
  "draft", "validating", "validated", "processing", "completed",
  "partial_failure", "failed", "cancelled",
] as const;
export type BulkConsentStatus = typeof BULK_CONSENT_STATUSES[number];

export const BULK_CONSENT_FORMATS = [
  "csv", "xlsx", "json",
] as const;
export type BulkConsentFormat = typeof BULK_CONSENT_FORMATS[number];

export interface BulkConsentJob {
  id: string;
  workspaceId: string;
  purposeCode: string;
  noticeId: string;
  captureChannel: ConsentCaptureChannel;
  status: BulkConsentStatus;
  totalRecords: number;
  processedRecords: number;
  failedRecords: number;
  format: BulkConsentFormat;
  createdBy: string;
}

// ─── Consent Actions ───────────────────────────────────────────────────────

export const CONSENT_ACTIONS = [
  "requested", "granted", "denied", "renewed",
  "withdrawn", "expired", "archived",
  "details_viewed", "notice_viewed",
  "bulk_imported", "webhook_received",
  "guardian_verified", "guardian_rejected",
] as const;
export type ConsentAction = typeof CONSENT_ACTIONS[number];

// ─── Webhook Consent Evidence ──────────────────────────────────────────────

export const WEBHOOK_VERIFICATION_STATUSES = [
  "pending", "verified", "rejected", "expired",
] as const;
export type WebhookVerificationStatus = typeof WEBHOOK_VERIFICATION_STATUSES[number];

export interface WebhookConsentPayload {
  subjectRef: string;
  purposeCode: string;
  decision: "grant" | "deny";
  captureChannel: "webhook";
  noticeVersion: number;
  evidenceHash: string;
  timestamp: string;
}

// ─── Consent Center Sections ───────────────────────────────────────────────

export const CONSENT_CENTER_SECTIONS = [
  "active_consents", "pending_requests", "history",
  "notices", "bulk_operations", "guardian_consents",
  "analytics", "settings",
] as const;
export type ConsentCenterSection = typeof CONSENT_CENTER_SECTIONS[number];

// ─── Consent Timeline ──────────────────────────────────────────────────────

export interface ConsentTimelineEntry {
  id: string;
  consentId: string;
  action: ConsentAction;
  fromStatus?: ConsentStatus;
  toStatus?: ConsentStatus;
  captureChannel: ConsentCaptureChannel;
  actorRef: string;
  occurredAt: string;
  details?: Record<string, unknown>;
}

// ─── Consent Center RPC ────────────────────────────────────────────────────

export const CONSENT_CENTER_RPC = {
  // Notices
  createNotice: "create_consent_notice",
  publishNotice: "publish_consent_notice",
  addTranslation: "add_notice_translation",
  // Capture
  captureConsent: "capture_consent",
  renewConsent: "renew_consent",
  // Bulk
  startBulkImport: "start_bulk_consent_import",
  cancelBulkImport: "cancel_bulk_consent_import",
  // Guardian
  verifyGuardian: "verify_guardian_consent",
  rejectGuardian: "reject_guardian_consent",
  // Webhook
  registerWebhook: "register_consent_webhook",
  processWebhook: "process_consent_webhook",
  // History
  getTimeline: "get_consent_timeline",
  // Analytics
  getConsentStats: "get_consent_statistics",
} as const;

export const CONSENT_CENTER_RPC_COUNT = Object.keys(CONSENT_CENTER_RPC).length;

// Re-export base consent types for convenience
export type { ConsentStatus, LawfulBasis };
