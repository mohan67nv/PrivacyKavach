// =============================================================================
// Platform · Rights + Complete DSAR (S4.3)
//
// Intake→identity verification→locate→review→package→export→delete/reject→
// respond→certificate. Legal holds/exemptions. Erasure propagates to
// search/KG/AI/report/connector/device projections.
// =============================================================================

// ─── DSAR Request Types ──────────────────────────────────────────────────────
export const DSAR_REQUEST_TYPES = [
  "access",
  "rectification",
  "erasure",
  "portability",
  "restriction",
  "objection",
  "withdrawal",
] as const;
export type DsarRequestType = (typeof DSAR_REQUEST_TYPES)[number];

// ─── DSAR Stages (the pipeline) ──────────────────────────────────────────────
export const DSAR_STAGES = [
  "intake",
  "identity_verification",
  "locate",
  "review",
  "package",
  "export",
  "delete",
  "reject",
  "respond",
  "certificate",
  "closed",
] as const;
export type DsarStage = (typeof DSAR_STAGES)[number];

// ─── Identity Verification Methods ──────────────────────────────────────────
export const VERIFICATION_METHODS = [
  "email_otp",
  "phone_otp",
  "government_id",
  "knowledge_based",
  "in_person",
] as const;
export type VerificationMethod = (typeof VERIFICATION_METHODS)[number];

// ─── Legal Hold Reasons ──────────────────────────────────────────────────────
export const LEGAL_HOLD_REASONS = [
  "litigation",
  "regulatory_investigation",
  "audit_requirement",
  "tax_retention",
  "contractual_obligation",
] as const;
export type LegalHoldReason = (typeof LEGAL_HOLD_REASONS)[number];

// ─── Exemption Types ─────────────────────────────────────────────────────────
export const EXEMPTION_TYPES = [
  "legal_obligation",
  "public_interest",
  "legitimate_interest",
  "contractual_necessity",
  "vital_interest",
  "manifestly_unfounded",
] as const;
export type ExemptionType = (typeof EXEMPTION_TYPES)[number];

// ─── Erasure Propagation Targets ─────────────────────────────────────────────
export const ERASURE_TARGETS = [
  "search_index",
  "knowledge_graph",
  "ai_training",
  "reports",
  "connectors",
  "device_cache",
  "vault",
  "backups",
] as const;
export type ErasureTarget = (typeof ERASURE_TARGETS)[number];

// ─── Erasure Propagation Statuses ────────────────────────────────────────────
export const ERASURE_STATUSES = [
  "pending",
  "in_progress",
  "completed",
  "failed",
  "held",
] as const;
export type ErasureStatus = (typeof ERASURE_STATUSES)[number];

// ─── Interfaces ──────────────────────────────────────────────────────────────

export interface DsarRequest {
  id: string;
  workspaceId: string;
  requestType: DsarRequestType;
  stage: DsarStage;
  subjectEmail: string;
  subjectName: string;
  verificationMethod?: VerificationMethod;
  verifiedAt?: string;
  legalHold?: LegalHoldReason;
  exemption?: ExemptionType;
  exemptionExplanation?: string;
  deadlineAt: string;
  submittedAt: string;
  completedAt?: string;
}

export interface ErasurePropagation {
  id: string;
  dsarId: string;
  target: ErasureTarget;
  status: ErasureStatus;
  itemCount: number;
  erasedCount: number;
  heldReason?: string;
  startedAt?: string;
  completedAt?: string;
}

export interface DsarCertificate {
  id: string;
  dsarId: string;
  workspaceId: string;
  requestType: DsarRequestType;
  subjectName: string;
  completedStages: DsarStage[];
  erasureTargets: ErasureTarget[];
  allPropagationsComplete: boolean;
  issuedAt: string;
  expiresAt?: string;
  signatureHash: string;
}

export interface LegalHold {
  id: string;
  workspaceId: string;
  reason: LegalHoldReason;
  documentIds: string[];
  holdStartedAt: string;
  holdExpiresAt?: string;
  createdBy: string;
  explanation: string;
}

// ─── RPC ─────────────────────────────────────────────────────────────────────
export const RIGHTS_RPC = {
  submitRequest: "platform.rights_submit_request",
  verifyIdentity: "platform.rights_verify_identity",
  locateData: "platform.rights_locate_data",
  reviewData: "platform.rights_review_data",
  packageExport: "platform.rights_package_export",
  executeErasure: "platform.rights_execute_erasure",
  rejectRequest: "platform.rights_reject_request",
  respondToSubject: "platform.rights_respond",
  issueCertificate: "platform.rights_issue_certificate",
  getErasurePropagation: "platform.rights_get_propagation",
  createLegalHold: "platform.rights_create_hold",
  releaseLegalHold: "platform.rights_release_hold",
  applyExemption: "platform.rights_apply_exemption",
  getDsarTimeline: "platform.rights_get_timeline",
} as const;

export const RIGHTS_RPC_COUNT = Object.keys(RIGHTS_RPC).length;
