// =============================================================================
// Platform · Copilot + Insights (ADR-0042, PFA §B6) — BETA
//
// Scoped conversational AI with citations, confidence, cost-metering, and
// abstention. Every answer must be traceable back to the data that produced it.
// The copilot NEVER fabricates — if it cannot cite, it abstains.
//
// Insight feed surfaces WHY something happened with actionable Fix/Ignore/
// Learn-more responses. Eval harness gates model promotion in CI.
// =============================================================================

// ─── Copilot Scopes ──────────────────────────────────────────────────────────
export const COPILOT_SCOPES = [
  "workspace",
  "document",
  "consent",
  "score",
  "policy",
  "activity",
] as const;
export type CopilotScope = (typeof COPILOT_SCOPES)[number];

// ─── Copilot Message Roles ───────────────────────────────────────────────────
export const COPILOT_ROLES = ["user", "assistant", "system"] as const;
export type CopilotRole = (typeof COPILOT_ROLES)[number];

// ─── Citation Types ──────────────────────────────────────────────────────────
export const CITATION_TYPES = [
  "document",
  "event",
  "policy",
  "consent_record",
  "score_signal",
  "kg_node",
] as const;
export type CitationType = (typeof CITATION_TYPES)[number];

// ─── Copilot Response Statuses ───────────────────────────────────────────────
export const COPILOT_RESPONSE_STATUSES = [
  "answered",
  "abstained",
  "partial",
  "error",
] as const;
export type CopilotResponseStatus =
  (typeof COPILOT_RESPONSE_STATUSES)[number];

// ─── Abstention Reasons ──────────────────────────────────────────────────────
export const ABSTENTION_REASONS = [
  "insufficient_context",
  "out_of_scope",
  "low_confidence",
  "purpose_denied",
  "cost_exceeded",
  "guardrail_blocked",
] as const;
export type AbstentionReason = (typeof ABSTENTION_REASONS)[number];

// ─── Insight Types ───────────────────────────────────────────────────────────
export const INSIGHT_TYPES = [
  "risk_detected",
  "recommendation",
  "compliance_gap",
  "score_change",
  "consent_expiry",
  "retention_due",
  "anomaly",
  "trend_alert",
] as const;
export type InsightType = (typeof INSIGHT_TYPES)[number];

// ─── Insight Actions ─────────────────────────────────────────────────────────
export const INSIGHT_ACTIONS = ["fix", "ignore", "learn_more"] as const;
export type InsightAction = (typeof INSIGHT_ACTIONS)[number];

// ─── Insight Priorities ──────────────────────────────────────────────────────
export const INSIGHT_PRIORITIES = [
  "critical",
  "high",
  "medium",
  "low",
] as const;
export type InsightPriority = (typeof INSIGHT_PRIORITIES)[number];

// ─── Insight Statuses ────────────────────────────────────────────────────────
export const INSIGHT_STATUSES = [
  "active",
  "acknowledged",
  "fixed",
  "ignored",
  "expired",
] as const;
export type InsightStatus = (typeof INSIGHT_STATUSES)[number];

// ─── Eval Metrics ────────────────────────────────────────────────────────────
export const EVAL_METRICS = [
  "accuracy",
  "citation_recall",
  "abstention_rate",
  "hallucination_rate",
  "latency_p95",
  "cost_per_query",
] as const;
export type EvalMetric = (typeof EVAL_METRICS)[number];

// ─── Eval Verdicts ───────────────────────────────────────────────────────────
export const EVAL_VERDICTS = ["pass", "fail", "degraded"] as const;
export type EvalVerdict = (typeof EVAL_VERDICTS)[number];

// ─── Interfaces ──────────────────────────────────────────────────────────────

export interface Citation {
  type: CitationType;
  entityId: string;
  snippet: string;
  confidence: number;
}

export interface CopilotMessage {
  id: string;
  conversationId: string;
  role: CopilotRole;
  content: string;
  citations: Citation[];
  createdAt: string;
}

export interface CopilotQuery {
  workspaceId: string;
  userId: string;
  scope: CopilotScope;
  scopeEntityId?: string;
  question: string;
  conversationId?: string;
}

export interface CopilotResponse {
  conversationId: string;
  messageId: string;
  status: CopilotResponseStatus;
  content: string;
  citations: Citation[];
  confidence: number;
  abstentionReason?: AbstentionReason;
  costUnits: number;
  latencyMs: number;
  modelKey: string;
  modelVersion: string;
}

export interface Insight {
  id: string;
  workspaceId: string;
  type: InsightType;
  title: string;
  explanation: string;
  citations: Citation[];
  priority: InsightPriority;
  status: InsightStatus;
  actionTaken?: InsightAction;
  relatedEntityType?: string;
  relatedEntityId?: string;
  createdAt: string;
}

export interface EvalRun {
  id: string;
  modelKey: string;
  modelVersion: string;
  datasetId: string;
  metrics: Record<EvalMetric, number>;
  verdict: EvalVerdict;
  thresholds: Record<EvalMetric, number>;
  startedAt: string;
  completedAt: string;
}

export interface EvalThreshold {
  metric: EvalMetric;
  minValue: number;
  maxValue?: number;
}

// ─── RPC ─────────────────────────────────────────────────────────────────────
export const COPILOT_RPC = {
  query: "platform.copilot_query",
  getConversation: "platform.copilot_get_conversation",
  listConversations: "platform.copilot_list_conversations",
  deleteConversation: "platform.copilot_delete_conversation",
  getInsights: "platform.get_insights",
  acknowledgeInsight: "platform.acknowledge_insight",
  actOnInsight: "platform.act_on_insight",
  dismissInsight: "platform.dismiss_insight",
  runEval: "platform.run_eval",
  getEvalResults: "platform.get_eval_results",
  getEvalThresholds: "platform.get_eval_thresholds",
  updateEvalThresholds: "platform.update_eval_thresholds",
} as const;

export const COPILOT_RPC_COUNT = Object.keys(COPILOT_RPC).length;
