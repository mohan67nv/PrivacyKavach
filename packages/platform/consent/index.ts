// =============================================================================
// Platform · A5 Consent Processing + PURPOSE GATE (ADR-0016, INV-4)
//
// Recording consent is a feature. ENFORCING it is an operating system.
// No engine may process personal data without passing the gate:
//   an active consent, OR a recorded non-consent lawful basis, OR a recorded
//   policy exemption. Anything else — including an unknown purpose — is DENIED.
// The gate FAILS CLOSED.
// =============================================================================

/** A basis that can justify processing. Non-consent bases must be RECORDED, not asserted. */
export type LawfulBasis = "consent" | "contract" | "legal_obligation" | "policy_exemption";

/** Consent lifecycle (frozen §A5). Terminal states are final: consents are append-only legal artifacts. */
export type ConsentStatus =
  | "requested"
  | "active"
  | "denied"
  | "expiring"
  | "expired"
  | "withdrawn"
  | "archived";

export const CONSENT_TERMINAL_STATES: readonly ConsentStatus[] = [
  "denied",
  "withdrawn",
  "expired",
  "archived",
] as const;

export function isTerminalConsentStatus(s: ConsentStatus): boolean {
  return CONSENT_TERMINAL_STATES.includes(s);
}

/** The gate's verdict. `allowed: false` always carries a machine-readable reason. */
export type PurposeVerdict =
  | { allowed: true; basis: LawfulBasis; consentId?: string; basisRecordId?: string }
  | { allowed: false; reason: PurposeDenyReason };

export type PurposeDenyReason =
  /** The purpose is not in the catalog. Fail closed. */
  | "unknown_purpose"
  /** No active consent and no recorded lawful basis. */
  | "no_lawful_basis"
  /** D7: server-side processing of Class-1 content needs the workspace opt-in. Consent alone is NOT enough. */
  | "class3_opt_in_required";

/** RPCs exposed by the S0.6 migration. `enforcePurpose` is the enforcement point (INV-4). */
export const CONSENT_RPC = {
  /** Raises on deny; on allow writes evidence + emits processing.performed. Call THIS, not the bare gate. */
  enforcePurpose: "enforce_purpose",
  requestConsent: "request_consent",
  recordDecision: "record_consent_decision",
  withdrawConsent: "withdraw_consent",
  recordLawfulBasis: "record_lawful_basis",
} as const;

/** Tamper-evident evidence: action -> purpose -> basis -> consent. Append-only. */
export interface ProcessingEvidence {
  id: string;
  workspaceId: string;
  subjectRef: string;
  purposeCode: string;
  action: string;
  dataClass: 1 | 2 | 3;
  lawfulBasis: LawfulBasis;
  consentId?: string;
  occurredAt: string;
}
