// =============================================================================
// Platform · Event Backbone (A2) — Event Catalog v1
// Frozen contract: PLATFORM_FOUNDATION_ARCHITECTURE.md §A2 (ADR-0013).
//
// The enumerated, versioned domain events. This is the TypeScript side of the
// contract; it is kept in lockstep with the platform.event_types seed in
// supabase/migrations/20260816000000_platform_s0_1_event_backbone.sql.
// A consumer/producer may only use a type listed here.
//
// SYNC RULE: any change here MUST be mirrored by a migration updating
// platform.event_types (and vice versa). A contract test asserts equality once
// DB fixtures are available (later sprint).
// =============================================================================

import type { EventLane } from "./envelope.ts";

export interface EventTypeDef {
  type: string;
  version: number;
  lane: EventLane;
  description: string;
}

/** Event Catalog v1 — mirror of the platform.event_types seed. */
export const EVENT_CATALOG_V1 = [
  // documents (A6)
  { type: "document.ingested", version: 1, lane: "domain", description: "A source item was accepted into the ingestion pipeline" },
  { type: "document.classified", version: 1, lane: "domain", description: "A document was classified with a confidence score" },
  { type: "document.vaulted", version: 1, lane: "domain", description: "A document was approved and stored (encrypted) in the vault" },
  { type: "document.version_added", version: 1, lane: "domain", description: "A new immutable version was added to a document" },
  { type: "document.shared", version: 1, lane: "domain", description: "A document was shared with a recipient" },
  { type: "document.unshared", version: 1, lane: "domain", description: "A document share was revoked" },
  { type: "document.deletion_requested", version: 1, lane: "domain", description: "Deletion of a document/subject was requested" },
  { type: "document.deleted", version: 1, lane: "domain", description: "A document was deleted (content shredded), certificate issued" },
  { type: "document.erased", version: 1, lane: "domain", description: "A subject was crypto-shredded (right-to-erasure)" },
  // consent (A5)
  { type: "consent.requested", version: 1, lane: "domain", description: "A consent request was created" },
  { type: "consent.granted", version: 1, lane: "domain", description: "A data principal granted consent" },
  { type: "consent.denied", version: 1, lane: "domain", description: "A data principal denied consent" },
  { type: "consent.withdrawn", version: 1, lane: "domain", description: "A data principal withdrew consent" },
  { type: "consent.expired", version: 1, lane: "domain", description: "A consent expired" },
  { type: "processing.performed", version: 1, lane: "audit", description: "Personal-data processing occurred under a declared purpose" },
  // policy (B7)
  // org / identity / tenancy (B2)
  { type: "member.invited", version: 1, lane: "domain", description: "A member was invited to a workspace" },
  { type: "member.joined", version: 1, lane: "domain", description: "A member joined a workspace" },
  { type: "member.removed", version: 1, lane: "domain", description: "A member was removed from a workspace" },
  { type: "membership.changed", version: 1, lane: "domain", description: "A membership or role assignment changed" },
  { type: "workspace.created", version: 1, lane: "domain", description: "A workspace was created" },
  { type: "workspace.switched", version: 1, lane: "analytics", description: "A user switched active workspace" },
  { type: "workspace.template_updated", version: 1, lane: "domain", description: "A workspace template/capabilities changed" },
  // capability / billing / flags (A1, C1)
  { type: "maturity.promoted", version: 1, lane: "domain", description: "A capability maturity was promoted" },
  { type: "maturity.demoted", version: 1, lane: "domain", description: "A capability maturity was demoted" },
  { type: "feature_flag.toggled", version: 1, lane: "domain", description: "A feature flag value changed" },
  { type: "capability.denied", version: 1, lane: "analytics", description: "A capability check was denied (friction signal)" },
  // score / ingestion / discovery / notifications / ai / search / reports
  { type: "score.recomputed", version: 1, lane: "domain", description: "A privacy/compliance score was recomputed" },
  { type: "connector.synced", version: 1, lane: "domain", description: "A connector completed a sync" },
  { type: "ingestion.duplicate_detected", version: 1, lane: "domain", description: "A duplicate item was detected during ingestion" },
  { type: "discovery.item_found", version: 1, lane: "domain", description: "A discovery agent found a candidate item" },
  { type: "notification.dispatched", version: 1, lane: "domain", description: "A notification was dispatched to a channel" },
  { type: "notification.delivered", version: 1, lane: "domain", description: "A notification was delivered" },
  { type: "notification.failed", version: 1, lane: "domain", description: "A notification delivery failed" },
  { type: "search.performed", version: 1, lane: "analytics", description: "A search query was executed" },
  { type: "evidence.sealed", version: 1, lane: "audit", description: "An evidence bundle was cryptographically sealed" },
  { type: "report.generated", version: 1, lane: "domain", description: "A report was generated" },
  // migration (A7)
  { type: "migration.step_completed", version: 1, lane: "domain", description: "A migration step completed" },
  { type: "migration.integrity_failed", version: 1, lane: "domain", description: "A migration integrity gate failed" },
  // E2EE key ceremonies (D7 / ADR-0019 — added S0.5)
  { type: "key.device_enrolled", version: 1, lane: "domain", description: "A device public key was enrolled for a user" },
  { type: "key.device_revoked", version: 1, lane: "audit", description: "A device was revoked; its wrapped keys were destroyed" },
  { type: "key.workspace_created", version: 1, lane: "domain", description: "A workspace key version was created (client-generated)" },
  { type: "key.workspace_rotated", version: 1, lane: "audit", description: "A workspace key was rotated to a new version" },
  { type: "key.access_granted", version: 1, lane: "domain", description: "The workspace key was wrapped to a member device" },
  { type: "key.access_revoked", version: 1, lane: "audit", description: "A member device's wrapped workspace key was destroyed" },
  { type: "key.escrow_deposited", version: 1, lane: "audit", description: "An escrow share was deposited for a recoverable workspace" },
  { type: "key.subject_shredded", version: 1, lane: "audit", description: "A subject key was crypto-shredded (right-to-erasure)" },
  { type: "key.document_registered", version: 1, lane: "domain", description: "A document key was registered under a workspace/subject key" },
  { type: "privacy_policy.changed", version: 1, lane: "audit", description: "A workspace privacy policy (Class-3 opt-in / recovery mode) changed" },
  // Consent / purpose gate (A5, ADR-0016 — added S0.6)
  { type: "consent.basis_recorded", version: 1, lane: "audit", description: "A non-consent lawful basis was recorded for a subject/purpose" },
  { type: "processing.denied", version: 1, lane: "audit", description: "Processing was refused by the purpose gate (no lawful basis)" },
  // Document lifecycle (A6, ADR-0017 — added S0.6)
  { type: "document.legal_hold_applied", version: 1, lane: "audit", description: "A legal hold was placed on a document (blocks deletion)" },
  { type: "document.legal_hold_released", version: 1, lane: "audit", description: "A legal hold was released" },
  { type: "document.discarded", version: 1, lane: "domain", description: "A pending document was discarded before vaulting" },

  // --- S0.7 · Durable job runtime (A2-backed) -------------------------------
  { type: "job.enqueued", version: 1, lane: "domain", description: "A durable job was enqueued" },
  { type: "job.started", version: 1, lane: "domain", description: "A worker leased and started a job" },
  { type: "job.succeeded", version: 1, lane: "domain", description: "A job completed successfully" },
  { type: "job.failed", version: 1, lane: "domain", description: "A job attempt failed and will be retried with backoff" },
  { type: "job.dead_lettered", version: 1, lane: "audit", description: "A job exhausted its attempts and was dead-lettered" },
  { type: "job.cancelled", version: 1, lane: "domain", description: "A job was cancelled" },
  { type: "job.replayed", version: 1, lane: "audit", description: "A dead-lettered job was replayed" },
  { type: "job.lease_expired", version: 1, lane: "domain", description: "A worker died holding a lease; the job was recovered to the queue" },

  // --- S0.7 · Reports & Evidence (C2, internal BETA) ------------------------
  { type: "report.requested", version: 1, lane: "domain", description: "A report was requested and queued" },
  { type: "report.rendered", version: 1, lane: "domain", description: "A report was rendered from permission-scoped data" },
  { type: "report.sealed", version: 1, lane: "audit", description: "A report was cryptographically sealed into the evidence chain" },
  { type: "report.failed", version: 1, lane: "domain", description: "A report failed to render" },

  { type: "policy.evaluated", version: 1, lane: "domain", description: "Policies were evaluated over a document" },
  { type: "policy.violated", version: 1, lane: "domain", description: "A policy obligation was violated" },
  { type: "retention.warning", version: 1, lane: "domain", description: "A retention obligation is approaching its deadline" },
  { type: "plan.changed", version: 1, lane: "domain", description: "A workspace plan changed (produced by Billing, C1)" },
  { type: "ai.generated", version: 1, lane: "domain", description: "An AI task produced a result" },
  { type: "ai.cost_metered", version: 1, lane: "domain", description: "AI usage was metered against the workspace allowance" },

  // --- S0.8 · AI Gateway (B6), Policy (B7), Usage/Entitlements (D13/C1) -----
  { type: "ai.routed", version: 1, lane: "domain", description: "The AI gateway chose an execution target for a task" },
  { type: "ai.refused", version: 1, lane: "audit", description: "The AI gateway refused a task (purpose gate, policy or guardrail)" },
  { type: "model.registered", version: 1, lane: "domain", description: "A model version was registered" },
  { type: "model.promoted", version: 1, lane: "audit", description: "A model version was promoted to active after passing evals" },
  { type: "model.promotion_blocked", version: 1, lane: "audit", description: "A model promotion was BLOCKED by an eval regression" },
  { type: "usage.recorded", version: 1, lane: "analytics", description: "A metered unit of usage was consumed" },
  { type: "usage.limit_reached", version: 1, lane: "domain", description: "A workspace reached its usage allowance" },
  { type: "trial.started", version: 1, lane: "domain", description: "A workspace started its trial" },
  { type: "trial.ended", version: 1, lane: "domain", description: "A workspace trial ended" },

  // --- S1.1 · Identity (a bounded context inside B2) ------------------------
  { type: "identity.registered", version: 1, lane: "domain", description: "An identity was registered" },
  { type: "identity.contact_verified", version: 1, lane: "audit", description: "A contact (phone/email) was verified for an identity" },
  { type: "identity.factor_enrolled", version: 1, lane: "audit", description: "An authentication factor was enrolled" },
  { type: "identity.factor_revoked", version: 1, lane: "audit", description: "An authentication factor was revoked" },
  { type: "identity.factor_cloned", version: 1, lane: "audit", description: "A passkey signature counter went BACKWARDS — the authenticator is cloned" },
  { type: "session.started", version: 1, lane: "domain", description: "A session was started on a device" },
  { type: "session.revoked", version: 1, lane: "audit", description: "A session was revoked" },
  { type: "session.reauthenticated", version: 1, lane: "audit", description: "A session was elevated to AAL2 by a step-up challenge" },
  { type: "otp.locked_out", version: 1, lane: "audit", description: "An OTP challenge was locked out after too many attempts" },
  { type: "device.revoked", version: 1, lane: "audit", description: "A device was revoked; its key material was destroyed" },
  { type: "device.wipe_ordered", version: 1, lane: "audit", description: "A remote wipe was ordered for a device" },
  { type: "device.wipe_acknowledged", version: 1, lane: "audit", description: "A device acknowledged its remote wipe" },
] as const satisfies readonly EventTypeDef[];

/** Union of all valid event type strings. */
export type EventType = (typeof EVENT_CATALOG_V1)[number]["type"];

const CATALOG_INDEX: Record<string, EventTypeDef> = Object.fromEntries(
  EVENT_CATALOG_V1.map((e) => [e.type, e]),
);

export function isKnownEventType(type: string): type is EventType {
  return type in CATALOG_INDEX;
}

export function laneFor(type: EventType): EventLane {
  return CATALOG_INDEX[type].lane;
}

export function versionFor(type: EventType): number {
  return CATALOG_INDEX[type].version;
}
