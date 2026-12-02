// =============================================================================
// Platform · Entitlements, Usage (D13) and Trial (C1) — as EVENT PROJECTIONS.
//
// THE FROZEN CONSTRAINT (PFA §A1, freeze clarification): the Capability Engine
// reads Billing entitlements and Membership as EVENT-PROJECTED READ MODELS,
// NEVER SYNCHRONOUSLY. That removal of the A1↔C1 cycle is why authorization
// still resolves when the billing provider is down.
//
// The consequence is deliberate: `entitlements_projection` is written by an event
// consumer of `plan.changed`, never by a call into Billing. ABSENCE OF A ROW IS
// NOT AN ERROR — it is the free tier. Fail-closed means failing to the SMALLEST
// entitlement, never the largest.
// =============================================================================

export type Plan = "free" | "pro" | "ca" | "enterprise";

/** -1 means unlimited (still metered — we always know what a customer costs us). */
export interface PlanLimits {
  ai_analysis: number;
  reports: number;
  connectors: number;
}

export const PLAN_LIMITS: Record<Plan, PlanLimits> = {
  free: { ai_analysis: 20, reports: 3, connectors: 1 },
  pro: { ai_analysis: 500, reports: 100, connectors: 10 },
  ca: { ai_analysis: 2000, reports: 500, connectors: 25 },
  enterprise: { ai_analysis: -1, reports: -1, connectors: -1 },
};

/**
 * D13: WE METER AI ANALYSES, NEVER DOCUMENTS.
 *
 * Metering documents would price people out of protecting their own data, which
 * inverts the entire product. This is enforced as a CHECK constraint on
 * `platform.usage_counters.metric`, not as a code-review convention — a future
 * engineer cannot casually start metering documents, because the database
 * refuses the insert.
 */
export const METERABLE_METRICS = ["ai_analysis", "reports", "connectors"] as const;
export type Metric = (typeof METERABLE_METRICS)[number];

export function isMeterable(metric: string): metric is Metric {
  return (METERABLE_METRICS as readonly string[]).includes(metric);
}

/** The free tier is what an unknown workspace gets. Never-widen. */
export const DEFAULT_PLAN: Plan = "free";

export interface Entitlements {
  plan: Plan;
  limits: PlanLimits;
  trialActive: boolean;
  trialEndsAt?: string;
}

/** An active trial LENDS the pro limits. It does not change the plan — otherwise
 *  the end of a trial looks like a downgrade, and eligibility gets muddled. */
export function effectiveLimits(plan: Plan, trialActive: boolean): PlanLimits {
  return trialActive ? PLAN_LIMITS.pro : PLAN_LIMITS[plan];
}

export const ENTITLEMENT_RPC = {
  resolve: "platform.resolve_entitlements",
  trialEligibility: "platform.trial_eligibility",
  startTrial: "start_trial",
  consumeUsage: "platform.consume_usage",
  project: "platform.project_entitlements",
} as const;
