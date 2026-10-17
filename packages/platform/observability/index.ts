// =============================================================================
// Platform · Observability + Capacity (S6.1) — Contracts.
//
// SLOs, performance budgets, tracing/crash reporting, event/job lag monitoring,
// load profiles, and AI-cost-per-DAU observability. Enables the team to prove
// the system is healthy and to reason about projected capacity.
// =============================================================================

// ─── SLO Types ──────────────────────────────────────────────────────────────

export const SLO_TYPES = [
  "availability",
  "latency_p50",
  "latency_p99",
  "error_rate",
  "throughput",
] as const;
export type SloType = (typeof SLO_TYPES)[number];

// ─── Budget Domains ─────────────────────────────────────────────────────────

export const BUDGET_DOMAINS = [
  "mobile_cold_start",
  "mobile_frame",
  "web_fcp",
  "web_lcp",
  "web_ttfb",
  "bundle_size",
  "ai_inference",
] as const;
export type BudgetDomain = (typeof BUDGET_DOMAINS)[number];

// ─── Budget Statuses ────────────────────────────────────────────────────────

export const BUDGET_STATUSES = [
  "within",
  "warning",
  "breached",
  "exempted",
] as const;
export type BudgetStatus = (typeof BUDGET_STATUSES)[number];

// ─── Trace Levels ───────────────────────────────────────────────────────────

export const TRACE_LEVELS = [
  "info",
  "warn",
  "error",
  "critical",
] as const;
export type TraceLevel = (typeof TRACE_LEVELS)[number];

// ─── Lag Sources ────────────────────────────────────────────────────────────

export const LAG_SOURCES = [
  "event_backbone",
  "job_queue",
  "search_index",
  "hydration",
  "rls_check",
] as const;
export type LagSource = (typeof LAG_SOURCES)[number];

// ─── Crash Severities ───────────────────────────────────────────────────────

export const CRASH_SEVERITIES = [
  "low",
  "medium",
  "high",
  "fatal",
] as const;
export type CrashSeverity = (typeof CRASH_SEVERITIES)[number];

// ─── Load Profile Tiers ─────────────────────────────────────────────────────

export const LOAD_PROFILE_TIERS = [
  "idle",
  "normal",
  "peak",
  "stress",
  "overload",
] as const;
export type LoadProfileTier = (typeof LOAD_PROFILE_TIERS)[number];

// ─── RPC Endpoints ──────────────────────────────────────────────────────────

export const OBSERVABILITY_RPC = [
  "getSloStatus",
  "listSlos",
  "setBudget",
  "getBudgetStatus",
  "listBudgetBreaches",
  "getTraceSummary",
  "reportCrash",
  "getEventLag",
  "getJobLag",
  "getSearchLag",
  "getLoadProfile",
  "getAiCostPerDau",
  "acknowledgeBreach",
  "getHydrationLag",
] as const;

export const OBSERVABILITY_RPC_COUNT = OBSERVABILITY_RPC.length; // 14

// ─── Interfaces ─────────────────────────────────────────────────────────────

export interface SloDefinition {
  id: string;
  workspace_id: string;
  name: string;
  slo_type: SloType;
  target_value: number;
  window_hours: number;
  enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface BudgetEntry {
  id: string;
  workspace_id: string;
  domain: BudgetDomain;
  threshold_ms: number;
  status: BudgetStatus;
  current_value: number;
  measured_at: string;
  created_at: string;
  updated_at: string;
}

export interface TraceSpan {
  id: string;
  workspace_id: string;
  trace_id: string;
  span_name: string;
  level: TraceLevel;
  duration_ms: number;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface CrashReport {
  id: string;
  workspace_id: string;
  severity: CrashSeverity;
  error_class: string;
  message: string;
  stack_trace?: string;
  device_info?: string;
  resolved: boolean;
  resolved_at?: string;
  created_at: string;
}

export interface LagMetric {
  id: string;
  workspace_id: string;
  source: LagSource;
  lag_ms: number;
  threshold_ms: number;
  breached: boolean;
  measured_at: string;
  created_at: string;
}

export interface LoadProfile {
  id: string;
  workspace_id: string;
  tier: LoadProfileTier;
  concurrent_users: number;
  requests_per_second: number;
  cpu_pct: number;
  memory_pct: number;
  measured_at: string;
  created_at: string;
}

export interface AiCostMetric {
  id: string;
  workspace_id: string;
  dau: number;
  total_cost_cents: number;
  cost_per_dau_cents: number;
  model: string;
  period_start: string;
  period_end: string;
  created_at: string;
}
