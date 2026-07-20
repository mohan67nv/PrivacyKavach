// =============================================================================
// Platform · Policy Engine (ADR-0029, PFA §B7) — minimum rules.
//
// Policies are DATA, not code. A jurisdiction pack (GDPR, CCPA) is a set of rows,
// not a release.
//
// CONFLICTS RESOLVE MOST-RESTRICTIVE. When two policies disagree about how long
// to keep a record, the SHORTER retention and the STRICTER obligation win. A
// privacy engine that resolves conflicts in the permissive direction is not a
// privacy engine — it is a liability with a schema.
// =============================================================================

export type ObligationKind = "retention" | "consent_required" | "encryption_required";

/** Mirrors §A6's retention machine. Note what is NOT here: `deleted`. */
export type ObligationState =
  | "active"
  | "warn"
  | "grace"
  | "deletion_requested"
  | "satisfied"
  | "violated";

export interface Policy {
  id: string;
  /** NULL = platform-wide (the DPDP baseline). */
  workspaceId: string | null;
  name: string;
  /** Which documents this applies to, e.g. { classification: "health_record" }. */
  scope: Record<string, string>;
  obligation: {
    retention_days?: number;
    consent_required?: boolean;
    encryption_required?: boolean;
    risk?: string;
  };
  /** Lower wins an explicit conflict; ties fall through to most-restrictive. */
  priority: number;
  enabled: boolean;
}

export interface EvaluationResult {
  documentId: string;
  policiesMatched: number;
  retentionDays: number | null;
  consentRequired: boolean;
  encryptionRequired: boolean;
  /** `no_policy_matched` is a VIOLATION, not an absence. See below. */
  violations: string[];
}

/** Most-restrictive retention: the shortest wins, not the first seen. */
export function resolveRetention(days: readonly number[]): number | null {
  return days.length === 0 ? null : Math.min(...days);
}

/**
 * A document that matched NO policy is not "compliant with no obligations" — it
 * is a document we cannot vouch for. It gets flagged for human policy review and
 * emits `policy.violated`. Silence is the one answer a compliance engine may
 * never give.
 */
export const UNMATCHED_IS_A_VIOLATION = "no_policy_matched" as const;

/**
 * B7 REQUESTS deletion; it never performs it. The obligation reaches
 * `deletion_requested` and A6 takes over — and A6 still honours legal hold.
 * An engine that could delete on a timer is an engine that will one day delete
 * something under litigation hold.
 */
export const POLICY_ENGINE_NEVER_DELETES = true;

export const POLICY_RPC = {
  evaluate: "platform.evaluate_policies",
  sweepRetention: "platform.sweep_retention",
} as const;
