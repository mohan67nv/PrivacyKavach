// =============================================================================
// Platform S6.4 — Security + Privacy Gate Completion — Contracts.
//
// THE FROZEN CONSTRAINT: Per-capability reviews signed before exposure; external 
// E2EE review and pen test remediated; RLS/privilege/offboarding/class-boundary/
// metadata-leakage/rate-limit/secret/signed-URL/upload-malware/webhook-SSRF/
// signature/idempotency/MFA/supply-chain tests green; India hosting/cross-border 
// legal determination recorded; Surety-incident tabletop complete.
// =============================================================================

// ─── Review Types ───────────────────────────────────────────────────────────

export const REVIEW_TYPES = [
  "capability_review",
  "external_e2ee_review",
  "pen_test",
  "surety_tabletop",
] as const;
export type ReviewType = (typeof REVIEW_TYPES)[number];

// ─── Review Statuses ────────────────────────────────────────────────────────

export const REVIEW_STATUSES = [
  "pending",
  "in_progress",
  "remediation_required",
  "signed_off",
] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

// ─── Finding Severities ─────────────────────────────────────────────────────

export const FINDING_SEVERITIES = [
  "low",
  "medium",
  "high",
  "critical",
] as const;
export type FindingSeverity = (typeof FINDING_SEVERITIES)[number];

// ─── Finding Statuses ───────────────────────────────────────────────────────

export const FINDING_STATUSES = [
  "open",
  "acknowledged",
  "remediated",
  "risk_accepted",
] as const;
export type FindingStatus = (typeof FINDING_STATUSES)[number];

// ─── Test Categories ────────────────────────────────────────────────────────

export const TEST_CATEGORIES = [
  "rls",
  "privilege_escalation",
  "offboarding",
  "class_boundary",
  "metadata_leakage",
  "rate_limit",
  "secret_scanning",
  "signed_url",
  "upload_malware",
  "webhook_ssrf",
  "signature_verification",
  "idempotency",
  "mfa_bypass",
  "supply_chain",
] as const;
export type TestCategory = (typeof TEST_CATEGORIES)[number];

// ─── Legal Determination Statuses ───────────────────────────────────────────

export const LEGAL_STATUSES = [
  "under_review",
  "cleared",
  "blocked",
  "conditional_clearance",
] as const;
export type LegalStatus = (typeof LEGAL_STATUSES)[number];

// ─── RPC Endpoints ──────────────────────────────────────────────────────────

export const SECURITY_PRIVACY_RPC = {
  createReview: "platform.create_security_review",
  updateReviewStatus: "platform.update_security_review",
  reportFinding: "platform.report_security_finding",
  updateFindingStatus: "platform.update_security_finding",
  recordTestResult: "platform.record_security_test",
  recordLegalDetermination: "platform.record_legal_determination",
  getGateStatus: "platform.get_security_gate_status",
  getPendingRemediations: "platform.get_pending_remediations",
  acknowledgeRisk: "platform.acknowledge_security_risk",
  runSbomScan: "platform.run_sbom_scan",
  listTabletops: "platform.list_incident_tabletops",
  signOffCapability: "platform.sign_off_capability",
  getComplianceMatrix: "platform.get_compliance_matrix",
  triggerSecretScan: "platform.trigger_secret_scan",
} as const;

export const SECURITY_PRIVACY_RPC_COUNT = Object.keys(SECURITY_PRIVACY_RPC).length; // 14

// ─── Interfaces ─────────────────────────────────────────────────────────────

export interface SecurityReview {
  id: string;
  workspace_id: string;
  review_type: ReviewType;
  target_name: string;
  status: ReviewStatus;
  reviewer_id?: string;
  signed_off_at?: string;
  created_at: string;
  updated_at: string;
}

export interface SecurityFinding {
  id: string;
  review_id: string;
  workspace_id: string;
  severity: FindingSeverity;
  description: string;
  status: FindingStatus;
  remediation_notes?: string;
  remediated_at?: string;
  created_at: string;
  updated_at: string;
}

export interface SecurityTestResult {
  id: string;
  workspace_id: string;
  category: TestCategory;
  passed: boolean;
  test_runner: string;
  execution_log?: string;
  executed_at: string;
  created_at: string;
}

export interface LegalDetermination {
  id: string;
  workspace_id: string;
  jurisdiction: string;
  topic: string; // e.g., 'india_hosting', 'cross_border_transfer'
  status: LegalStatus;
  counsel_name: string;
  determination_notes?: string;
  cleared_at?: string;
  created_at: string;
  updated_at: string;
}

export interface SbomEntry {
  id: string;
  workspace_id: string;
  package_name: string;
  version: string;
  license_type: string;
  vulnerability_count: number;
  critical_vulnerability_count: number;
  last_scanned_at: string;
  created_at: string;
}
