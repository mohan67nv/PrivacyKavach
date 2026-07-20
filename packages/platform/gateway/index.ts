// =============================================================================
// Platform · AI Gateway + Knowledge Graph (S3.1, PFA §B6)
//
// Completes B6 from S0.8 internal-BETA:
//   - All AI calls route through gateway with purpose/scoping/guardrails
//   - Confidence calibrated by language/class/device route
//   - Cost metering (D13) with per-workspace budgets
//   - Response cache (no duplicate inferences for identical inputs)
//   - Cloud artifact deletion attestation
//   - KG as rebuildable event-projected read model
// =============================================================================

// ─── Guardrail Types ──────────────────────────────────────────────────────────

export const GUARDRAIL_TYPES = [
  "injection_detection",
  "hallucination_flag",
  "pii_leak_prevention",
  "content_policy",
  "purpose_scope_check",
  "cost_limit_check",
] as const;
export type GuardrailType = (typeof GUARDRAIL_TYPES)[number];

// ─── Guardrail Verdicts ───────────────────────────────────────────────────────

export const GUARDRAIL_VERDICTS = [
  "pass",
  "warn",
  "block",
] as const;
export type GuardrailVerdict = (typeof GUARDRAIL_VERDICTS)[number];

// ─── Gateway Request Interface ────────────────────────────────────────────────

export interface GatewayRequest {
  readonly workspaceId: string;
  readonly requesterId: string;
  readonly task: string;
  readonly inputHash: string;
  readonly purposeId?: string;
  readonly subjectId?: string;
  readonly language?: string;
  readonly deviceClass?: string;
}

// ─── Gateway Response Interface ───────────────────────────────────────────────

export interface GatewayResponse {
  readonly requestId: string;
  readonly execution: "on_device" | "cloud" | "refused";
  readonly modelKey: string;
  readonly modelVersion: string;
  readonly calibratedConfidence: number;
  readonly rawConfidence: number;
  readonly guardrails: readonly GuardrailResult[];
  readonly cached: boolean;
  readonly costUnits: number;
  readonly latencyMs: number;
}

export interface GuardrailResult {
  readonly type: GuardrailType;
  readonly verdict: GuardrailVerdict;
  readonly reason?: string;
}

// ─── Calibration Profiles ─────────────────────────────────────────────────────

export const CALIBRATION_DIMENSIONS = [
  "language",
  "document_class",
  "device_tier",
  "model_version",
] as const;
export type CalibrationDimension = (typeof CALIBRATION_DIMENSIONS)[number];

export interface CalibrationProfile {
  readonly id: string;
  readonly modelKey: string;
  readonly dimension: CalibrationDimension;
  readonly dimensionValue: string;
  readonly paramA: number;
  readonly paramB: number;
  readonly sampleCount: number;
  readonly lastCalibrated: string;
}

// ─── Response Cache ───────────────────────────────────────────────────────────

export const CACHE_STRATEGIES = [
  "exact_match",
  "semantic_similarity",
  "no_cache",
] as const;
export type CacheStrategy = (typeof CACHE_STRATEGIES)[number];

// ─── Cost Metering ────────────────────────────────────────────────────────────

export const COST_METRICS = [
  "inference_count",
  "token_count",
  "compute_seconds",
] as const;
export type CostMetric = (typeof COST_METRICS)[number];

export interface CostBudget {
  readonly workspaceId: string;
  readonly metric: CostMetric;
  readonly budgetLimit: number;
  readonly currentUsage: number;
  readonly periodStart: string;
  readonly periodEnd: string;
}

// ─── Cloud Artifact Deletion ──────────────────────────────────────────────────

export const DELETION_ATTESTATION_STATUSES = [
  "pending",
  "attested",
  "failed",
  "expired",
] as const;
export type DeletionAttestationStatus = (typeof DELETION_ATTESTATION_STATUSES)[number];

// ─── Knowledge Graph ──────────────────────────────────────────────────────────

export const KG_NODE_TYPES = [
  "person",
  "document",
  "organization",
  "consent",
  "purpose",
  "device",
] as const;
export type KGNodeType = (typeof KG_NODE_TYPES)[number];

export const KG_EDGE_TYPES = [
  "owns",
  "shared_with",
  "consented_to",
  "classified_as",
  "member_of",
  "scanned_by",
  "requested_by",
  "related_to",
] as const;
export type KGEdgeType = (typeof KG_EDGE_TYPES)[number];

export const KG_SENSITIVE_EDGES = [
  "consented_to",
  "shared_with",
] as const;

export interface KGNode {
  readonly id: string;
  readonly workspaceId: string;
  readonly type: KGNodeType;
  readonly entityId: string;
  readonly properties: Record<string, unknown>;
  readonly projectedFromEvent: string;
}

export interface KGEdge {
  readonly id: string;
  readonly workspaceId: string;
  readonly type: KGEdgeType;
  readonly sourceNodeId: string;
  readonly targetNodeId: string;
  readonly sensitive: boolean;
  readonly projectedFromEvent: string;
}

// ─── RPC Endpoints ────────────────────────────────────────────────────────────

export const GATEWAY_RPC = {
  routeTask: "route_ai_task_v2",
  checkGuardrails: "check_guardrails",
  getCalibratedConfidence: "get_calibrated_confidence",
  getCostBudget: "get_cost_budget",
  updateCostBudget: "update_cost_budget",
  getCacheEntry: "get_cache_entry",
  attestDeletion: "attest_cloud_deletion",
  queryKG: "query_knowledge_graph",
  rebuildKG: "rebuild_knowledge_graph",
  getKGNode: "get_kg_node",
  getKGEdges: "get_kg_edges",
  checkSensitiveEdge: "check_sensitive_edge",
} as const;

export const GATEWAY_RPC_COUNT = Object.keys(GATEWAY_RPC).length; // 12
