// =============================================================================
// Platform · Reports & Evidence (ADR-0032, PFA §C2) — internal BETA contract.
//
// Three properties, and all three are load-bearing:
//
//   QUEUED            It runs on the durable job runtime, never inline. A large
//                     evidence bundle must not hold a request open.
//
//   PERMISSION-SCOPED The report contains exactly what the REQUESTER may see —
//                     not what the workspace holds, and emphatically not what the
//                     privileged worker rendering it can reach. A report is an
//                     ACL surface. This is where compliance products leak.
//
//   SEALED            sha256(content) hash-chained to the previous seal, so an
//                     auditor holding the output can prove it is the one we
//                     generated, and tampering with any earlier report breaks
//                     every later seal.
//
// A report NEVER contains Class-1 content (D7): the server cannot read it, and a
// report that could would be an E2EE violation, not a feature.
// =============================================================================

import type { Maturity } from "../governance/maturities.ts";

export type ReportState = "queued" | "generating" | "rendered" | "sealed" | "failed";
export type ReportFormat = "json" | "csv" | "pdf" | "xlsx";

export interface ReportTemplate {
  key: string;
  /** An i18n key, never a literal — reports localize like everything else. */
  titleKey: string;
  requiredPermission: string;
  maturity: Maturity;
}

export const REPORT_TEMPLATES = [
  {
    key: "privacy_summary",
    titleKey: "report.privacy_summary.title",
    requiredPermission: "reports.request",
    maturity: "BETA",
  },
] as const satisfies readonly ReportTemplate[];

export interface SealedReport {
  id: string;
  state: ReportState;
  /** sha256 of the canonical content. */
  contentHash: string;
  /** The previous seal in this workspace — this is what makes it a CHAIN. */
  prevSealHash: string | null;
  /** sha256(prevSealHash ‖ contentHash ‖ reportId). */
  sealHash: string;
  sealedAt: string;
}

export const REPORT_RPC = {
  request: "request_report",
  render: "platform.render_report",
  seal: "platform.seal_report",
  verify: "platform.verify_report_seal",
  processJob: "platform.process_report_job",
} as const;

/**
 * The scope actually applied to a rendered report.
 * `workspace` requires `documents.read_all`; everyone else gets `requester`.
 * Two members of one workspace legitimately receive DIFFERENT reports from the
 * same template, and that is correct behaviour, not a bug.
 */
export type ReportScope = "workspace" | "requester";

export function scopeFor(canReadAll: boolean): ReportScope {
  return canReadAll ? "workspace" : "requester";
}

// =============================================================================
// S4.5 Extensions — Full report types, scheduling, evidence bundles
// =============================================================================

// ─── Report Types (expanded) ─────────────────────────────────────────────────
export const REPORT_TYPES = [
  "privacy_summary",
  "dpdp_compliance",
  "client_portfolio",
  "audit_trail",
  "breach_incident",
  "ropa_register",
  "consent_status",
  "rights_fulfillment",
] as const;
export type ReportType = (typeof REPORT_TYPES)[number];

// ─── Report Formats (expanded) ───────────────────────────────────────────────
export const REPORT_FORMATS = ["pdf", "csv", "excel", "json"] as const;

// ─── Report Statuses ─────────────────────────────────────────────────────────
export const REPORT_STATUSES = [
  "scheduled",
  "generating",
  "ready",
  "delivered",
  "expired",
  "failed",
] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

// ─── Schedule Frequencies ────────────────────────────────────────────────────
export const SCHEDULE_FREQUENCIES = [
  "once",
  "daily",
  "weekly",
  "monthly",
  "quarterly",
  "annually",
] as const;
export type ScheduleFrequency = (typeof SCHEDULE_FREQUENCIES)[number];

// ─── Evidence Statuses ───────────────────────────────────────────────────────
export const EVIDENCE_STATUSES = [
  "collecting",
  "sealed",
  "verified",
  "tampered",
  "expired",
] as const;
export type EvidenceStatus = (typeof EVIDENCE_STATUSES)[number];

// ─── Evidence Bundle Types ───────────────────────────────────────────────────
export const EVIDENCE_BUNDLE_TYPES = [
  "dsar_completion",
  "breach_notification",
  "consent_proof",
  "audit_export",
  "compliance_certificate",
  "grievance_resolution",
] as const;
export type EvidenceBundleType = (typeof EVIDENCE_BUNDLE_TYPES)[number];

// ─── Interfaces ──────────────────────────────────────────────────────────────

export interface Report {
  id: string;
  workspaceId: string;
  type: ReportType;
  format: ReportFormat;
  status: ReportStatus;
  version: number;
  title: string;
  generatedAt?: string;
  expiresAt?: string;
  contentHash?: string;
  sizeBytes?: number;
}

export interface ReportSchedule {
  id: string;
  workspaceId: string;
  reportType: ReportType;
  format: ReportFormat;
  frequency: ScheduleFrequency;
  nextRunAt: string;
  recipientIds: string[];
  purposeScope: string;
  enabled: boolean;
}

export interface EvidenceBundle {
  id: string;
  workspaceId: string;
  bundleType: EvidenceBundleType;
  entityId: string;
  status: EvidenceStatus;
  artifacts: string[];
  sealHash: string;
  sealedAt?: string;
  verifiedAt?: string;
  tamperedAt?: string;
  expiresAt?: string;
}

export interface EvidenceCertificate {
  id: string;
  bundleId: string;
  workspaceId: string;
  issuerFingerprint: string;
  signatureHash: string;
  issuedAt: string;
  validUntil: string;
  chainOfCustody: string[];
}

// ─── S4.5 RPC (extends REPORT_RPC above) ────────────────────────────────────
export const REPORTS_EVIDENCE_RPC = {
  generateReport: "platform.reports_generate",
  getReport: "platform.reports_get",
  listReports: "platform.reports_list",
  downloadReport: "platform.reports_download",
  createSchedule: "platform.reports_create_schedule",
  updateSchedule: "platform.reports_update_schedule",
  deleteSchedule: "platform.reports_delete_schedule",
  createEvidenceBundle: "platform.evidence_create_bundle",
  sealBundle: "platform.evidence_seal",
  verifyBundle: "platform.evidence_verify",
  issueCertificate: "platform.evidence_issue_certificate",
  verifyCertificate: "platform.evidence_verify_certificate",
} as const;

export const REPORTS_EVIDENCE_RPC_COUNT = Object.keys(REPORTS_EVIDENCE_RPC).length;
