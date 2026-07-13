// =============================================================================
// Platform · B8 Privacy Score + Privacy Center (S2.4)
//
// Event-driven privacy posture scoring at personal/workspace/org scopes.
// Scores recompute from event signals — never from polling. Each signal
// produces a subscore with attribution so the user knows WHAT drives their
// score and HOW to improve it.
// =============================================================================

// ─── Score Scopes ──────────────────────────────────────────────────────────

export const SCORE_SCOPES = ["personal", "workspace", "organization"] as const;
export type ScoreScope = typeof SCORE_SCOPES[number];

// ─── Score Signals (what contributes to the privacy score) ─────────────────

export const SCORE_SIGNALS = [
  "consent_coverage",
  "consent_expiry",
  "retention_compliance",
  "sharing_exposure",
  "encryption_coverage",
  "system_exposure",
  "document_classification",
  "pii_protection",
  "access_control",
  "audit_completeness",
  "policy_compliance",
  "data_minimization",
] as const;
export type ScoreSignal = typeof SCORE_SIGNALS[number];

// ─── Signal Categories (grouping for the privacy center) ──────────────────

export const SIGNAL_CATEGORIES = [
  "consent",
  "retention",
  "sharing",
  "encryption",
  "classification",
  "access",
  "compliance",
] as const;
export type SignalCategory = typeof SIGNAL_CATEGORIES[number];

export const SIGNAL_TO_CATEGORY: Record<ScoreSignal, SignalCategory> = {
  consent_coverage: "consent",
  consent_expiry: "consent",
  retention_compliance: "retention",
  sharing_exposure: "sharing",
  encryption_coverage: "encryption",
  system_exposure: "sharing",
  document_classification: "classification",
  pii_protection: "classification",
  access_control: "access",
  audit_completeness: "compliance",
  policy_compliance: "compliance",
  data_minimization: "compliance",
} as const;

// ─── Score Grades ──────────────────────────────────────────────────────────

export const SCORE_GRADES = ["A", "B", "C", "D", "F"] as const;
export type ScoreGrade = typeof SCORE_GRADES[number];

export const GRADE_THRESHOLDS = {
  A: 90,
  B: 75,
  C: 60,
  D: 40,
  F: 0,
} as const;

export function gradeFromScore(score: number): ScoreGrade {
  if (score >= GRADE_THRESHOLDS.A) return "A";
  if (score >= GRADE_THRESHOLDS.B) return "B";
  if (score >= GRADE_THRESHOLDS.C) return "C";
  if (score >= GRADE_THRESHOLDS.D) return "D";
  return "F";
}

// ─── Signal Result (one signal's contribution) ────────────────────────────

export interface SignalResult {
  signal: ScoreSignal;
  category: SignalCategory;
  subscore: number;
  weight: number;
  weightedScore: number;
  attribution: string;
  recommendation?: string;
  riskLevel: "low" | "medium" | "high" | "critical";
}

// ─── Score Snapshot ─────────────────────────────────────────────────────────

export interface ScoreSnapshot {
  id: string;
  workspaceId: string;
  scope: ScoreScope;
  /** 0–100 */
  totalScore: number;
  grade: ScoreGrade;
  signals: SignalResult[];
  previousScore?: number;
  previousGrade?: ScoreGrade;
  trend: "improving" | "stable" | "declining";
  computedAt: string;
}

// ─── Risk Levels ───────────────────────────────────────────────────────────

export const RISK_LEVELS = ["low", "medium", "high", "critical"] as const;
export type RiskLevel = typeof RISK_LEVELS[number];

// ─── Privacy Recommendations ──────────────────────────────────────────────

export const RECOMMENDATION_PRIORITIES = ["urgent", "important", "suggested"] as const;
export type RecommendationPriority = typeof RECOMMENDATION_PRIORITIES[number];

export interface PrivacyRecommendation {
  id: string;
  signal: ScoreSignal;
  priority: RecommendationPriority;
  title: string;
  description: string;
  impact: number;
  actionUrl?: string;
  dismissed: boolean;
}

// ─── Score Trend ───────────────────────────────────────────────────────────

export const SCORE_TRENDS = ["improving", "stable", "declining"] as const;
export type ScoreTrend = typeof SCORE_TRENDS[number];

export interface ScoreTrendPoint {
  score: number;
  grade: ScoreGrade;
  computedAt: string;
}

// ─── Privacy Center Sections ──────────────────────────────────────────────

export const PRIVACY_CENTER_SECTIONS = [
  "score_overview",
  "signal_breakdown",
  "trend_history",
  "recommendations",
  "risks",
  "consent_status",
  "retention_status",
  "sharing_status",
  "methodology",
] as const;
export type PrivacyCenterSection = typeof PRIVACY_CENTER_SECTIONS[number];

// ─── Signal Weights (default, adjustable per workspace) ───────────────────

export const DEFAULT_SIGNAL_WEIGHTS: Record<ScoreSignal, number> = {
  consent_coverage: 15,
  consent_expiry: 10,
  retention_compliance: 12,
  sharing_exposure: 10,
  encryption_coverage: 12,
  system_exposure: 8,
  document_classification: 8,
  pii_protection: 10,
  access_control: 5,
  audit_completeness: 3,
  policy_compliance: 5,
  data_minimization: 2,
} as const;

export const TOTAL_WEIGHT = Object.values(DEFAULT_SIGNAL_WEIGHTS).reduce(
  (a, b) => a + b,
  0,
);

// ─── Score RPC ─────────────────────────────────────────────────────────────

export const SCORE_RPC = {
  getScore: "get_privacy_score",
  getTrend: "get_score_trend",
  getSignals: "get_score_signals",
  recompute: "recompute_privacy_score",
  getRecommendations: "get_privacy_recommendations",
  dismissRecommendation: "dismiss_recommendation",
  getRisks: "get_privacy_risks",
  getMethodology: "get_score_methodology",
  updateWeights: "update_signal_weights",
  getAnalytics: "get_privacy_analytics",
} as const;

export const SCORE_RPC_COUNT = Object.keys(SCORE_RPC).length;
