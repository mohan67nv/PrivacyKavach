// =============================================================================
// Platform · Identity (ADR-0022) — a bounded context INSIDE B2, not an engine.
//
// FROZEN BOUNDARY (PFA §B2): B2 owns Users, Groups, Roles, Memberships and Role
// Assignments. It **NEVER DEFINES PERMISSIONS** — A1 does. Membership facts
// travel to A1 as EVENTS (`membership.changed`) and A1 reads a PROJECTION.
// Neither engine ever calls the other synchronously. Nothing in this package
// imports from ../capabilities, and that is deliberate.
//
// D6: ONE identity, MANY workspaces. Rahul is invited by his CA, his lawyer and
// his hospital — one person, three workspaces, and each org is blind to the
// others.
// =============================================================================

export type IdentityStatus = "active" | "locked" | "deactivated";
export type FactorKind = "otp_phone" | "otp_email" | "passkey" | "biometric";

/** NIST AAL. aal1 = you authenticated. aal2 = you PROVED IT AGAIN, recently. */
export type AAL = "aal1" | "aal2";

export interface AuthFactor {
  id: string;
  kind: FactorKind;
  status: "active" | "revoked";
  /** passkey only. A real authenticator's counter only ever goes UP. */
  signCount?: number;
  /** biometric only: the S0.5 device key it unlocks. */
  deviceKeyId?: string;
}

// -----------------------------------------------------------------------------
// THE SECURE-FALLBACK INVARIANT — the exit criterion, made structural.
//
//   SF-1  An active identity ALWAYS has at least one active factor.
//   SF-2  A biometric is DEVICE-BOUND and never standalone: it requires a
//         non-biometric fallback, and that fallback may not then be removed.
//
// SF-2 is the one people get wrong. A biometric is not a credential — it is a
// convenient way to unlock a credential held in the device's secure key store.
// Allow it standalone and losing the device loses the account; in an E2EE product
// that means losing the DATA, because the keys were on that device.
//
// Both are enforced in the database. These mirrors exist so the UI can disable
// the button rather than let the user hit an error they cannot act on.
// -----------------------------------------------------------------------------
export function canEnrollBiometric(factors: readonly AuthFactor[]): boolean {
  return factors.some((f) => f.status === "active" && f.kind !== "biometric");
}

export function canRevokeFactor(
  factors: readonly AuthFactor[],
  factorId: string,
): { allowed: boolean; reason?: "sf1_last_factor" | "sf2_would_strand_biometric" } {
  const active = factors.filter((f) => f.status === "active");
  const target = active.find((f) => f.id === factorId);
  if (!target) return { allowed: false };

  if (active.length <= 1) return { allowed: false, reason: "sf1_last_factor" };

  if (target.kind !== "biometric") {
    const fallbacksLeft = active.filter(
      (f) => f.kind !== "biometric" && f.id !== factorId,
    ).length;
    const biometrics = active.filter((f) => f.kind === "biometric").length;
    if (fallbacksLeft === 0 && biometrics > 0) {
      return { allowed: false, reason: "sf2_would_strand_biometric" };
    }
  }
  return { allowed: true };
}

/**
 * The passkey clone detector, mirroring `verify_passkey`.
 * A counter that did not advance means the authenticator was cloned, or the
 * assertion is a replay. Either way the factor is revoked — we do not quietly
 * accept it and hope.
 */
export function isClonedAuthenticator(seen: number, presented: number): boolean {
  if (seen === 0 && presented === 0) return false; // authenticators that don't count
  return presented <= seen;
}

/**
 * Actions that demand a FRESH proof (AAL2, recently). The realistic attacker is
 * not cracking a password — they are holding your unlocked, unattended phone.
 *
 * The DB copy is authoritative (`platform.sensitive_actions`) and it FAILS CLOSED
 * on an unknown action: "not listed, therefore safe" is how a new destructive
 * endpoint ships with no step-up at all.
 */
export const SENSITIVE_ACTIONS = {
  rotate_workspace_key: 300,
  export_vault: 300,
  revoke_factor: 300,
  remote_wipe: 120, // destructive and irreversible
  erase_subject: 120,
} as const;

export type SensitiveAction = keyof typeof SENSITIVE_ACTIONS;

export function reauthRequired(
  aal: AAL,
  aal2Until: Date | null,
  now: Date = new Date(),
): boolean {
  // An AAL2 that never expires is not a step-up.
  return aal !== "aal2" || aal2Until === null || aal2Until <= now;
}

/**
 * REMOTE WIPE is not a request to delete files — an attacker holding your phone
 * will simply not run the app. It DESTROYS the wrapped workspace keys that only
 * that device could unwrap (S0.5). The phone becomes a brick full of ciphertext,
 * with or without its cooperation.
 *
 * This is why S0.5 had to precede S1.1.
 */
export const REMOTE_WIPE_DESTROYS_KEYS_NOT_FILES = true;

export const IDENTITY_RPC = {
  register: "register_identity",
  verifyOtp: "verify_otp",
  enrollPasskey: "enroll_passkey",
  verifyPasskey: "verify_passkey",
  enrollBiometric: "enroll_biometric",
  revokeFactor: "revoke_factor",
  startSession: "start_session",
  revokeSession: "revoke_session",
  revokeAllSessions: "revoke_all_sessions",
  requireReauth: "require_reauth",
  completeReauth: "complete_reauth",
  orderRemoteWipe: "order_remote_wipe",
  acknowledgeRemoteWipe: "acknowledge_remote_wipe",
  publishMembershipChanged: "publish_membership_changed",

  // service_role only. A client that could mint an OTP challenge and read back
  // the code would make the OTP decorative. A client that could assert session
  // liveness would make revocation advisory.
  issueOtp: "platform.issue_otp",
  sessionIsLive: "platform.session_is_live",
  projectIdentityFacts: "platform.project_identity_facts",
} as const;
