// =============================================================================
// Platform · Policy Completion + Discovery (ADR-0044, PFA §B7 + Discovery)
//
// S3.4 completes the policy engine (8 families, cited evaluations, obligations)
// and adds on-device Discovery for user-selected local sources.
// =============================================================================

// ─── Policy Families ─────────────────────────────────────────────────────────
export const POLICY_FAMILIES = [
  "retention",
  "consent",
  "encryption",
  "sharing",
  "deletion",
  "storage",
  "audit",
  "classification",
] as const;
export type PolicyFamily = (typeof POLICY_FAMILIES)[number];

// ─── Policy Statuses ─────────────────────────────────────────────────────────
export const POLICY_STATUSES = [
  "draft",
  "active",
  "retired",
  "superseded",
] as const;
export type PolicyStatus = (typeof POLICY_STATUSES)[number];

// ─── Policy Conflict Resolutions ─────────────────────────────────────────────
export const CONFLICT_RESOLUTIONS = [
  "most_restrictive",
  "most_permissive",
  "explicit_priority",
  "newest_wins",
] as const;
export type ConflictResolution = (typeof CONFLICT_RESOLUTIONS)[number];

// ─── Obligation Types ────────────────────────────────────────────────────────
export const OBLIGATION_TYPES = [
  "retain_until",
  "delete_after",
  "encrypt",
  "require_consent",
  "restrict_sharing",
  "audit_access",
  "reclassify",
  "notify_breach",
] as const;
export type ObligationType = (typeof OBLIGATION_TYPES)[number];

// ─── Obligation Statuses ─────────────────────────────────────────────────────
export const OBLIGATION_STATUSES = [
  "pending",
  "active",
  "fulfilled",
  "violated",
  "overdue",
  "waived",
] as const;
export type ObligationStatus = (typeof OBLIGATION_STATUSES)[number];

// ─── Obligation Targets ──────────────────────────────────────────────────────
export const OBLIGATION_TARGETS = [
  "document",
  "score",
  "recommendation",
  "notification",
  "deletion_request",
] as const;
export type ObligationTarget = (typeof OBLIGATION_TARGETS)[number];

// ─── Evaluation Verdicts ─────────────────────────────────────────────────────
export const EVALUATION_VERDICTS = [
  "compliant",
  "warning",
  "violated",
  "not_applicable",
] as const;
export type EvaluationVerdict = (typeof EVALUATION_VERDICTS)[number];

// ─── Discovery Sources ───────────────────────────────────────────────────────
export const DISCOVERY_SOURCES = [
  "photos_gallery",
  "downloads_folder",
  "documents_folder",
  "custom_folder",
  "screenshots",
] as const;
export type DiscoverySource = (typeof DISCOVERY_SOURCES)[number];

// ─── Discovery Statuses ──────────────────────────────────────────────────────
export const DISCOVERY_STATUSES = [
  "idle",
  "scanning",
  "paused",
  "completed",
  "error",
] as const;
export type DiscoveryStatus = (typeof DISCOVERY_STATUSES)[number];

// ─── Discovery Cadences ──────────────────────────────────────────────────────
export const DISCOVERY_CADENCES = [
  "manual",
  "daily",
  "weekly",
  "on_change",
] as const;
export type DiscoveryCadence = (typeof DISCOVERY_CADENCES)[number];

// ─── Battery Modes ───────────────────────────────────────────────────────────
export const BATTERY_MODES = [
  "unrestricted",
  "charging_only",
  "above_50_percent",
] as const;
export type BatteryMode = (typeof BATTERY_MODES)[number];

// ─── Interfaces ──────────────────────────────────────────────────────────────

export interface PolicyRule {
  id: string;
  workspaceId: string;
  family: PolicyFamily;
  name: string;
  version: number;
  status: PolicyStatus;
  scope: Record<string, string>;
  conditions: Record<string, unknown>;
  obligations: ObligationType[];
  conflictResolution: ConflictResolution;
  priority: number;
  provenance: string;
  citedRegulation?: string;
}

export interface PolicyEvaluation {
  id: string;
  policyId: string;
  entityType: string;
  entityId: string;
  verdict: EvaluationVerdict;
  obligations: ObligationResult[];
  citations: EvaluationCitation[];
  evaluatedAt: string;
  policyVersion: number;
}

export interface EvaluationCitation {
  policyId: string;
  policyName: string;
  policyVersion: number;
  regulation?: string;
  reason: string;
}

export interface ObligationResult {
  type: ObligationType;
  target: ObligationTarget;
  status: ObligationStatus;
  dueDate?: string;
  metadata?: Record<string, unknown>;
}

export interface DiscoveryConfig {
  id: string;
  workspaceId: string;
  userId: string;
  source: DiscoverySource;
  path?: string;
  cadence: DiscoveryCadence;
  batteryMode: BatteryMode;
  permissionGranted: boolean;
  enabled: boolean;
}

export interface DiscoveryRun {
  id: string;
  configId: string;
  status: DiscoveryStatus;
  filesScanned: number;
  piiFound: number;
  startedAt: string;
  completedAt?: string;
  pausedReason?: string;
}

// ─── RPC ─────────────────────────────────────────────────────────────────────
export const POLICY_DISCOVERY_RPC = {
  createPolicy: "platform.create_policy",
  updatePolicy: "platform.update_policy",
  retirePolicy: "platform.retire_policy",
  evaluatePolicy: "platform.evaluate_policy_full",
  getEvaluations: "platform.get_policy_evaluations",
  getObligations: "platform.get_obligations",
  fulfillObligation: "platform.fulfill_obligation",
  waiveObligation: "platform.waive_obligation",
  createDiscoveryConfig: "platform.create_discovery_config",
  updateDiscoveryConfig: "platform.update_discovery_config",
  startDiscovery: "platform.start_discovery",
  pauseDiscovery: "platform.pause_discovery",
  resumeDiscovery: "platform.resume_discovery",
  getDiscoveryRuns: "platform.get_discovery_runs",
} as const;

export const POLICY_DISCOVERY_RPC_COUNT = Object.keys(POLICY_DISCOVERY_RPC).length;
