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

  // organization lifecycle / administration (S1.2, ADR-0024)
  { type: "organization.created", version: 1, lane: "domain", description: "An organization was created with its default workspace" },
  { type: "workspace.role_created", version: 1, lane: "audit", description: "A custom role was created in a workspace" },
  { type: "workspace.role_updated", version: 1, lane: "audit", description: "A custom role was updated (renamed or permission sets changed)" },
  { type: "workspace.role_deleted", version: 1, lane: "audit", description: "A custom role was deleted" },
  { type: "workspace.member_suspended", version: 1, lane: "audit", description: "A member was suspended from a workspace" },
  { type: "workspace.member_removed", version: 1, lane: "audit", description: "A member was offboarded (removed) from a workspace" },
  { type: "workspace.member_reactivated", version: 1, lane: "audit", description: "A suspended member was reactivated" },
  { type: "workspace.group_created", version: 1, lane: "audit", description: "A group was created in a workspace" },
  { type: "workspace.group_updated", version: 1, lane: "audit", description: "A group was updated (name/kind)" },
  { type: "workspace.group_archived", version: 1, lane: "audit", description: "A group was archived" },
  { type: "workspace.self_promote_blocked", version: 1, lane: "audit", description: "An admin attempted to assign themselves a role they cannot hold — blocked" },

  // invitations + private-vault linking (S1.3, ADR-0025)
  { type: "invitation.sent", version: 1, lane: "domain", description: "An invitation was sent (or resent) via a channel" },
  { type: "invitation.viewed", version: 1, lane: "audit", description: "An invitation link was opened (token validated)" },
  { type: "invitation.accepted", version: 1, lane: "domain", description: "An invitation was accepted and a membership created" },
  { type: "invitation.cancelled", version: 1, lane: "audit", description: "An invitation was cancelled by an admin" },
  { type: "invitation.expired", version: 1, lane: "audit", description: "An invitation expired without being accepted" },
  { type: "invitation.revoked", version: 1, lane: "audit", description: "An invitation was revoked after acceptance (membership removed)" },
  { type: "vault.personal_created", version: 1, lane: "domain", description: "A personal vault workspace was provisioned for an invitee" },

  // onboarding + activation (S1.4, ADR-0026, D15-compliant)
  { type: "onboarding.started", version: 1, lane: "domain", description: "A user started the onboarding flow" },
  { type: "onboarding.step_completed", version: 1, lane: "analytics", description: "A user completed an onboarding step (D15: step_key only)" },
  { type: "onboarding.step_skipped", version: 1, lane: "analytics", description: "A user skipped an optional onboarding step (D15: step_key only)" },
  { type: "onboarding.completed", version: 1, lane: "domain", description: "A user completed all required onboarding steps" },
  { type: "onboarding.resumed", version: 1, lane: "analytics", description: "A user resumed an in-progress onboarding flow" },
  { type: "onboarding.abandoned", version: 1, lane: "analytics", description: "A user abandoned onboarding (timed out or explicit)" },
  { type: "activation.first_value", version: 1, lane: "domain", description: "A user reached their first-value moment (template-specific)" },
  // S1.5 — Design system + a11y
  { type: "preference.theme_changed", version: 1, lane: "analytics", description: "User changed their theme preference (D15: theme_id only)" },
  { type: "preference.a11y_changed", version: 1, lane: "analytics", description: "User changed an accessibility preference (D15: key only)" },
  { type: "design_system.token_generated", version: 1, lane: "audit", description: "Design tokens were generated/exported for a theme" },
  // S1.6 — Navigation + shells
  { type: "navigation.item_opened", version: 1, lane: "analytics", description: "User navigated to an item (D15: item_id + workspace_id only)" },
  { type: "navigation.command_executed", version: 1, lane: "analytics", description: "User executed a command from the palette (D15: command_id only)" },
  { type: "navigation.workspace_switched", version: 1, lane: "analytics", description: "User switched workspace (D15: from/to workspace_id only)" },
  { type: "navigation.drawer_reordered", version: 1, lane: "analytics", description: "User customized drawer order (D15: no content)" },
  // S1.7 — Widget engine + customization
  { type: "widget.opened", version: 1, lane: "analytics", description: "User opened/viewed a widget (D15: widget_id + workspace_id only)" },
  { type: "widget.interacted", version: 1, lane: "analytics", description: "User interacted with a widget (D15: widget_id + action only)" },
  { type: "widget.error", version: 1, lane: "audit", description: "Widget entered error state (widget_id + error_class)" },
  { type: "dashboard.layout_changed", version: 1, lane: "analytics", description: "User modified dashboard layout (D15: action_type only)" },
  { type: "dashboard.layout_imported", version: 1, lane: "audit", description: "User imported a dashboard layout" },
  { type: "dashboard.layout_reset", version: 1, lane: "audit", description: "User reset dashboard to default layout" },
  // S1.8 — Settings, Labs, Profile + Trust Center
  { type: "settings.changed", version: 1, lane: "analytics", description: "User changed a setting (D15: section + key only)" },
  { type: "settings.labs_toggled", version: 1, lane: "analytics", description: "User toggled a Labs feature (D15: feature_id only)" },
  { type: "profile.updated", version: 1, lane: "audit", description: "User updated their profile" },
  { type: "profile.api_key_created", version: 1, lane: "audit", description: "User created an API key" },
  { type: "profile.api_key_revoked", version: 1, lane: "audit", description: "User revoked an API key" },
  { type: "profile.export_requested", version: 1, lane: "audit", description: "User requested data export" },
  { type: "profile.deletion_requested", version: 1, lane: "audit", description: "User requested account deletion" },
  { type: "trust_center.viewed", version: 1, lane: "analytics", description: "Trust Center was viewed (D15: section only)" },
  // S1.9 — Sync Engine Foundations (§B9)
  { type: "sync.queue_pushed", version: 1, lane: "domain", description: "Offline mutations pushed to server queue" },
  { type: "sync.queue_replayed", version: 1, lane: "domain", description: "Queued mutations replayed after reconnect" },
  { type: "sync.conflict_detected", version: 1, lane: "domain", description: "Conflict detected during reconciliation" },
  { type: "sync.conflict_resolved", version: 1, lane: "audit", description: "User resolved a sync conflict" },
  { type: "sync.cursor_advanced", version: 1, lane: "analytics", description: "Sync cursor advanced to new sequence" },
  { type: "sync.key_cached", version: 1, lane: "audit", description: "Workspace key cached on device" },
  { type: "sync.key_evicted", version: 1, lane: "audit", description: "Workspace key evicted from device (switch/wipe)" },
  { type: "sync.state_changed", version: 1, lane: "analytics", description: "Sync state machine transition" },
  // S4.8 — Sync Hardening
  { type: "sync.propagation_started", version: 1, lane: "domain", description: "Event propagation started to target" },
  { type: "sync.propagation_delivered", version: 1, lane: "domain", description: "Event propagation delivered within SLO" },
  { type: "sync.propagation_failed", version: 1, lane: "domain", description: "Event propagation failed after retries" },
  { type: "sync.propagation_slo_breached", version: 1, lane: "audit", description: "Propagation exceeded SLO threshold" },
  { type: "sync.offboarding_initiated", version: 1, lane: "audit", description: "User offboarding process started" },
  { type: "sync.keys_revoked", version: 1, lane: "audit", description: "User keys revoked during offboarding" },
  { type: "sync.sessions_terminated", version: 1, lane: "audit", description: "User sessions terminated during offboarding" },
  { type: "sync.access_evicted", version: 1, lane: "audit", description: "User access evicted after offboarding" },
  { type: "sync.offboarding_completed", version: 1, lane: "audit", description: "User offboarding process completed" },
  { type: "sync.legal_conflict_surfaced", version: 1, lane: "audit", description: "Legal conflict surfaced requiring user action" },
  { type: "sync.offline_queue_full", version: 1, lane: "domain", description: "Offline queue reached capacity" },
  { type: "sync.connectivity_changed", version: 1, lane: "domain", description: "Device connectivity state changed" },
  { type: "workspace.switch_cleared", version: 1, lane: "audit", description: "Workspace switch cleared all context targets" },
  { type: "workspace.replay_validated", version: 1, lane: "audit", description: "Queued mutations replayed against original workspace" },
  // S2.1 — Scanner + On-Device Pipeline
  { type: "scanner.session_started", version: 1, lane: "domain", description: "Scan session started (D15: source + device_tier only)" },
  { type: "scanner.session_completed", version: 1, lane: "domain", description: "Scan session completed" },
  { type: "scanner.item_classified", version: 1, lane: "domain", description: "Item classified by on-device pipeline" },
  { type: "scanner.item_decided", version: 1, lane: "audit", description: "User made a decision on a scanned item" },
  { type: "scanner.batch_decided", version: 1, lane: "audit", description: "User decided a batch of scanned items" },
  { type: "scanner.dedup_matched", version: 1, lane: "analytics", description: "Duplicate detected during scan" },
  { type: "scanner.confidence_calibrated", version: 1, lane: "audit", description: "Confidence thresholds recalibrated" },
  { type: "scanner.pipeline_budget_exceeded", version: 1, lane: "analytics", description: "On-device pipeline exceeded tier budget" },

  // ── S2.2 Vault + Document Page ──────────────────────────────────────────
  { type: "vault.folder_created", version: 1, lane: "domain", description: "A vault folder was created" },
  { type: "vault.folder_moved", version: 1, lane: "domain", description: "A vault folder was moved to a new parent" },
  { type: "vault.folder_deleted", version: 1, lane: "domain", description: "A vault folder was deleted" },
  { type: "vault.tag_created", version: 1, lane: "domain", description: "A vault tag was created" },
  { type: "vault.tag_assigned", version: 1, lane: "domain", description: "A tag was assigned to a document" },
  { type: "vault.tag_removed", version: 1, lane: "domain", description: "A tag was removed from a document" },
  { type: "vault.document_moved", version: 1, lane: "domain", description: "A document was moved to a folder" },
  { type: "vault.document_categorized", version: 1, lane: "domain", description: "A document was categorized" },
  { type: "vault.collection_created", version: 1, lane: "domain", description: "A smart collection was created" },
  { type: "vault.relationship_created", version: 1, lane: "domain", description: "A document relationship was created" },
  { type: "vault.document_viewed", version: 1, lane: "analytics", description: "A document was viewed" },
  { type: "vault.document_downloaded", version: 1, lane: "audit", description: "A document was downloaded" },

  // ── S2.3 Consent Center + Bulk Consent ──────────────────────────────────
  { type: "consent.notice_published", version: 1, lane: "domain", description: "A consent notice was published" },
  { type: "consent.notice_superseded", version: 1, lane: "domain", description: "A consent notice was superseded by a newer version" },
  { type: "consent.captured", version: 1, lane: "audit", description: "Consent was captured via a channel" },
  { type: "consent.renewed", version: 1, lane: "audit", description: "Consent was renewed" },
  { type: "consent.bulk_import_started", version: 1, lane: "domain", description: "A bulk consent import was started" },
  { type: "consent.bulk_import_completed", version: 1, lane: "domain", description: "A bulk consent import completed" },
  { type: "consent.guardian_verified", version: 1, lane: "audit", description: "Guardian consent was verified" },
  { type: "consent.guardian_rejected", version: 1, lane: "audit", description: "Guardian consent was rejected" },
  { type: "consent.webhook_received", version: 1, lane: "audit", description: "Consent was received via webhook" },
  { type: "consent.webhook_verified", version: 1, lane: "audit", description: "Webhook consent evidence was verified" },

  // ── S2.4 Privacy Score + Privacy Center ─────────────────────────────────
  { type: "score.computed", version: 1, lane: "domain", description: "A privacy score was computed" },
  { type: "score.grade_changed", version: 1, lane: "domain", description: "Privacy score grade changed" },
  { type: "score.trend_changed", version: 1, lane: "domain", description: "Privacy score trend direction changed" },
  { type: "score.signal_evaluated", version: 1, lane: "analytics", description: "A score signal was evaluated" },
  { type: "score.recommendation_created", version: 1, lane: "domain", description: "A privacy recommendation was created" },
  { type: "score.recommendation_dismissed", version: 1, lane: "audit", description: "A privacy recommendation was dismissed" },
  { type: "score.risk_identified", version: 1, lane: "domain", description: "A privacy risk was identified" },
  { type: "score.risk_mitigated", version: 1, lane: "audit", description: "A privacy risk was mitigated" },
  { type: "score.weights_updated", version: 1, lane: "audit", description: "Signal weights were updated" },
  { type: "score.recompute_triggered", version: 1, lane: "domain", description: "A score recomputation was triggered" },

  // ── S2.5 Mission Control + Activity Center ──────────────────────────────
  { type: "dashboard.hero_viewed", version: 1, lane: "analytics", description: "Hero summary widget was viewed" },
  { type: "dashboard.my_day_viewed", version: 1, lane: "analytics", description: "My Day widget was viewed" },
  { type: "dashboard.trend_drilled", version: 1, lane: "analytics", description: "User drilled down into a trend metric" },
  { type: "dashboard.mode_changed", version: 1, lane: "analytics", description: "User changed dashboard mode" },
  { type: "activity.entry_created", version: 1, lane: "domain", description: "Activity entry was created" },
  { type: "activity.entry_read", version: 1, lane: "analytics", description: "Activity entry was marked as read" },
  { type: "activity.entry_dismissed", version: 1, lane: "analytics", description: "Activity entry was dismissed" },
  { type: "activity.export_requested", version: 1, lane: "audit", description: "Activity export was requested" },
  { type: "activity.export_completed", version: 1, lane: "domain", description: "Activity export completed" },
  { type: "org.status_updated", version: 1, lane: "domain", description: "Organization status snapshot was updated" },

  // ── S2.6 Inbox, Client Messaging + Notifications ────────────────────────
  { type: "inbox.message_sent", version: 1, lane: "domain", description: "A message was sent" },
  { type: "inbox.message_read", version: 1, lane: "analytics", description: "A message was read" },
  { type: "inbox.message_assigned", version: 1, lane: "domain", description: "A message was assigned" },
  { type: "inbox.thread_created", version: 1, lane: "domain", description: "A message thread was created" },
  { type: "inbox.mention_created", version: 1, lane: "domain", description: "A user was mentioned in a message" },
  { type: "inbox.bulk_action", version: 1, lane: "audit", description: "A bulk action was performed on messages" },
  { type: "inbox.label_applied", version: 1, lane: "analytics", description: "A label was applied to a message" },
  { type: "approval.requested", version: 1, lane: "domain", description: "An approval was requested" },
  { type: "approval.decided", version: 1, lane: "audit", description: "An approval was decided" },
  { type: "notification.sent", version: 1, lane: "domain", description: "A notification was sent" },
  { type: "notification.preference_updated", version: 1, lane: "audit", description: "Notification preferences were updated" },
  { type: "notification.fallback_used", version: 1, lane: "audit", description: "Notification fallback channel was used" },
  // S2.7 — Document Requests + Minimal Reports
  { type: "request.created", version: 1, lane: "domain", description: "A document request was created" },
  { type: "request.sent", version: 1, lane: "domain", description: "A document request was sent to recipient" },
  { type: "request.received", version: 1, lane: "domain", description: "A document request was received by recipient" },
  { type: "request.fulfilled", version: 1, lane: "domain", description: "A document request was fully fulfilled" },
  { type: "request.expired", version: 1, lane: "domain", description: "A document request expired past due date" },
  { type: "request.cancelled", version: 1, lane: "audit", description: "A document request was cancelled" },
  { type: "request.item_submitted", version: 1, lane: "domain", description: "A request item was submitted by recipient" },
  { type: "request.item_reviewed", version: 1, lane: "audit", description: "A request item was reviewed by requester" },
  { type: "request.reminder_sent", version: 1, lane: "analytics", description: "A request reminder was sent" },
  { type: "report.downloaded", version: 1, lane: "analytics", description: "A report was downloaded" },
  // S3.1 — AI Gateway + Knowledge Graph
  { type: "gateway.request_routed", version: 1, lane: "domain", description: "An AI request was routed through the gateway" },
  { type: "gateway.request_refused", version: 1, lane: "audit", description: "An AI request was refused by the gateway" },
  { type: "gateway.guardrail_triggered", version: 1, lane: "audit", description: "A guardrail blocked or warned on an AI request" },
  { type: "gateway.cache_hit", version: 1, lane: "analytics", description: "An AI response was served from cache" },
  { type: "gateway.cost_limit_reached", version: 1, lane: "audit", description: "An AI cost budget limit was reached" },
  { type: "gateway.calibration_updated", version: 1, lane: "domain", description: "A calibration profile was updated" },
  { type: "gateway.deletion_attested", version: 1, lane: "audit", description: "A cloud artifact deletion was attested" },
  { type: "gateway.deletion_failed", version: 1, lane: "audit", description: "A cloud artifact deletion attestation failed" },
  { type: "kg.node_projected", version: 1, lane: "domain", description: "A knowledge graph node was projected from events" },
  { type: "kg.edge_projected", version: 1, lane: "domain", description: "A knowledge graph edge was projected from events" },
  { type: "kg.rebuild_started", version: 1, lane: "domain", description: "A knowledge graph rebuild was started" },
  { type: "kg.rebuild_completed", version: 1, lane: "domain", description: "A knowledge graph rebuild completed" },
  // S3.2 — Copilot + Insights
  { type: "copilot.query_submitted", version: 1, lane: "domain", description: "User submitted a copilot query" },
  { type: "copilot.response_generated", version: 1, lane: "domain", description: "Copilot generated a response" },
  { type: "copilot.abstained", version: 1, lane: "domain", description: "Copilot abstained from answering" },
  { type: "copilot.conversation_deleted", version: 1, lane: "audit", description: "Copilot conversation deleted" },
  { type: "copilot.cost_metered", version: 1, lane: "analytics", description: "Copilot query cost recorded" },
  { type: "insight.generated", version: 1, lane: "domain", description: "New insight generated from analysis" },
  { type: "insight.acknowledged", version: 1, lane: "domain", description: "User acknowledged an insight" },
  { type: "insight.action_taken", version: 1, lane: "domain", description: "User took action on insight" },
  { type: "insight.dismissed", version: 1, lane: "domain", description: "User dismissed an insight" },
  { type: "insight.expired", version: 1, lane: "analytics", description: "Insight expired without action" },
  { type: "eval.run_started", version: 1, lane: "domain", description: "Eval harness run started" },
  { type: "eval.run_completed", version: 1, lane: "domain", description: "Eval harness run completed" },
  { type: "eval.threshold_breached", version: 1, lane: "analytics", description: "Eval metric breached threshold" },
  { type: "eval.model_blocked", version: 1, lane: "domain", description: "Model promotion blocked by eval" },
  // S3.3 — Federated Search
  { type: "search.query_performed", version: 1, lane: "analytics", description: "User performed a search query" },
  { type: "search.result_clicked", version: 1, lane: "analytics", description: "User clicked a search result" },
  { type: "search.zero_results", version: 1, lane: "analytics", description: "Search returned zero results" },
  { type: "search.index_built", version: 1, lane: "domain", description: "A search index was built or rebuilt" },
  { type: "search.index_stale", version: 1, lane: "domain", description: "A search index became stale" },
  { type: "search.suggestion_used", version: 1, lane: "analytics", description: "User selected a search suggestion" },
  { type: "search.federated_merge", version: 1, lane: "domain", description: "Server and device results were federated" },
  { type: "search.device_indexed", version: 1, lane: "domain", description: "On-device content was indexed" },
  { type: "search.permission_filtered", version: 1, lane: "audit", description: "Results were filtered by permission" },
  { type: "search.semantic_fallback", version: 1, lane: "domain", description: "Semantic search fell back to lexical" },
  // S3.4 — Policy + Discovery
  { type: "policy.rule_created", version: 1, lane: "domain", description: "A policy rule was created" },
  { type: "policy.rule_updated", version: 1, lane: "domain", description: "A policy rule was updated" },
  { type: "policy.rule_retired", version: 1, lane: "audit", description: "A policy rule was retired" },
  { type: "policy.violation_detected", version: 1, lane: "audit", description: "A policy violation was detected" },
  { type: "obligation.created", version: 1, lane: "domain", description: "An obligation was created from policy evaluation" },
  { type: "obligation.fulfilled", version: 1, lane: "domain", description: "An obligation was fulfilled" },
  { type: "obligation.violated", version: 1, lane: "audit", description: "An obligation was violated (overdue)" },
  { type: "obligation.waived", version: 1, lane: "audit", description: "An obligation was waived" },
  { type: "discovery.scan_started", version: 1, lane: "domain", description: "A discovery scan was started" },
  { type: "discovery.scan_completed", version: 1, lane: "domain", description: "A discovery scan completed" },
  { type: "discovery.scan_paused", version: 1, lane: "domain", description: "A discovery scan was paused" },
  { type: "discovery.pii_found", version: 1, lane: "domain", description: "PII was found during discovery scan" },
  { type: "discovery.permission_denied", version: 1, lane: "audit", description: "Discovery permission was denied by user" },

  // ─── S4.1 CA Firm Console ──────────────────────────────────────────────────
  { type: "ca.client_onboarded", version: 1, lane: "domain", description: "A client was onboarded to the CA firm" },
  { type: "ca.client_offboarded", version: 1, lane: "domain", description: "A client was offboarded from the CA firm" },
  { type: "ca.client_suspended", version: 1, lane: "audit", description: "A client account was suspended" },
  { type: "ca.staff_assigned", version: 1, lane: "domain", description: "Staff was assigned to a client" },
  { type: "ca.assignment_created", version: 1, lane: "domain", description: "A work assignment was created" },
  { type: "ca.assignment_completed", version: 1, lane: "domain", description: "A work assignment was completed" },
  { type: "ca.assignment_cancelled", version: 1, lane: "domain", description: "A work assignment was cancelled" },
  { type: "ca.deadline_created", version: 1, lane: "domain", description: "A compliance deadline was created" },
  { type: "ca.deadline_overdue", version: 1, lane: "audit", description: "A compliance deadline became overdue" },
  { type: "ca.approval_template_created", version: 1, lane: "domain", description: "A reusable approval template was created" },
  { type: "ca.approval_used", version: 1, lane: "domain", description: "An approval template was used" },
  { type: "ca.vault_boundary_set", version: 1, lane: "audit", description: "A private vault boundary was configured" },
  { type: "ca.vault_access_granted", version: 1, lane: "audit", description: "Vault access was granted to staff" },
  { type: "ca.vault_access_revoked", version: 1, lane: "audit", description: "Vault access was revoked from staff" },

  // ─── S4.2 Sharing + E2EE Lifecycle ─────────────────────────────────────────
  { type: "sharing.created", version: 1, lane: "domain", description: "A document share was created" },
  { type: "sharing.revoked", version: 1, lane: "audit", description: "A document share was revoked" },
  { type: "sharing.expired", version: 1, lane: "domain", description: "A document share expired" },
  { type: "sharing.accessed", version: 1, lane: "audit", description: "A shared document was accessed" },
  { type: "sharing.access_denied", version: 1, lane: "audit", description: "Access to shared document was denied" },
  { type: "sharing.request_created", version: 1, lane: "domain", description: "An access request was created" },
  { type: "sharing.request_approved", version: 1, lane: "domain", description: "An access request was approved" },
  { type: "sharing.request_rejected", version: 1, lane: "domain", description: "An access request was rejected" },
  { type: "sharing.reencrypt_granted", version: 1, lane: "audit", description: "A cross-workspace re-encryption grant was created" },
  { type: "sharing.reencrypt_approved", version: 1, lane: "audit", description: "A re-encryption grant was approved" },
  { type: "sharing.reencrypt_revoked", version: 1, lane: "audit", description: "A re-encryption grant was revoked" },
  { type: "sharing.key_rotated", version: 1, lane: "audit", description: "An encryption key was rotated" },
  { type: "sharing.key_recovered", version: 1, lane: "audit", description: "An encryption key was recovered" },
  { type: "sharing.escrow_deposited", version: 1, lane: "audit", description: "A key was deposited in escrow" },
  { type: "sharing.escrow_released", version: 1, lane: "audit", description: "A key was released from escrow" },
  { type: "sharing.member_removed", version: 1, lane: "audit", description: "A member was removed and keys re-wrapped" },

  // ─── S4.3 Rights + Complete DSAR ───────────────────────────────────────────
  { type: "rights.request_submitted", version: 1, lane: "domain", description: "A DSAR request was submitted" },
  { type: "rights.identity_verified", version: 1, lane: "audit", description: "Subject identity was verified" },
  { type: "rights.identity_failed", version: 1, lane: "audit", description: "Subject identity verification failed" },
  { type: "rights.data_located", version: 1, lane: "domain", description: "Subject data was located across systems" },
  { type: "rights.data_reviewed", version: 1, lane: "domain", description: "Located data was reviewed for response" },
  { type: "rights.export_packaged", version: 1, lane: "domain", description: "Data export package was created" },
  { type: "rights.erasure_started", version: 1, lane: "audit", description: "Erasure propagation started" },
  { type: "rights.erasure_completed", version: 1, lane: "audit", description: "Erasure propagation completed for a target" },
  { type: "rights.erasure_held", version: 1, lane: "audit", description: "Erasure was held due to legal hold" },
  { type: "rights.request_rejected", version: 1, lane: "domain", description: "A DSAR request was rejected" },
  { type: "rights.response_sent", version: 1, lane: "domain", description: "Response was sent to the data subject" },
  { type: "rights.certificate_issued", version: 1, lane: "audit", description: "Completion certificate was issued" },
  { type: "rights.legal_hold_created", version: 1, lane: "audit", description: "A legal hold was placed on documents" },
  { type: "rights.legal_hold_released", version: 1, lane: "audit", description: "A legal hold was released" },
  { type: "rights.exemption_applied", version: 1, lane: "audit", description: "An exemption was applied to a request" },
  { type: "rights.deadline_approaching", version: 1, lane: "domain", description: "DSAR deadline is approaching" },

  // ─── S4.4 Compliance Center ────────────────────────────────────────────────
  { type: "compliance.grievance_submitted", version: 1, lane: "domain", description: "A grievance was submitted" },
  { type: "compliance.grievance_acknowledged", version: 1, lane: "domain", description: "A grievance was acknowledged" },
  { type: "compliance.grievance_resolved", version: 1, lane: "domain", description: "A grievance was resolved" },
  { type: "compliance.grievance_escalated", version: 1, lane: "audit", description: "A grievance was escalated" },
  { type: "compliance.breach_detected", version: 1, lane: "audit", description: "A data breach was detected" },
  { type: "compliance.breach_assessed", version: 1, lane: "audit", description: "A breach severity was assessed" },
  { type: "compliance.breach_contained", version: 1, lane: "audit", description: "A breach was contained" },
  { type: "compliance.breach_notified", version: 1, lane: "audit", description: "Affected parties were notified of breach" },
  { type: "compliance.regulator_notified", version: 1, lane: "audit", description: "Regulator was notified of breach" },
  { type: "compliance.ropa_updated", version: 1, lane: "domain", description: "RoPA entry was updated" },
  { type: "compliance.policy_published", version: 1, lane: "domain", description: "Privacy policy was published" },
  { type: "compliance.policy_versioned", version: 1, lane: "domain", description: "Privacy policy version was created" },
  { type: "compliance.consent_template_created", version: 1, lane: "domain", description: "Consent template was created" },
  { type: "compliance.timer_started", version: 1, lane: "domain", description: "A statutory timer was started" },
  { type: "compliance.timer_completed", version: 1, lane: "domain", description: "A statutory timer was completed" },
  { type: "compliance.timer_breached", version: 1, lane: "audit", description: "A statutory timer was breached" },

  // ─── S4.5 Reports & Evidence (only new events — report.generated/failed/downloaded already exist above)
  { type: "report.delivered", version: 1, lane: "domain", description: "A report was delivered to recipients" },
  { type: "report.expired", version: 1, lane: "domain", description: "A report expired" },
  { type: "report.schedule_created", version: 1, lane: "domain", description: "A report schedule was created" },
  { type: "report.schedule_triggered", version: 1, lane: "domain", description: "A scheduled report was triggered" },
  { type: "evidence.bundle_created", version: 1, lane: "audit", description: "An evidence bundle was created" },
  { type: "evidence.bundle_sealed", version: 1, lane: "audit", description: "An evidence bundle was sealed" },
  { type: "evidence.bundle_verified", version: 1, lane: "audit", description: "An evidence bundle was verified" },
  { type: "evidence.tamper_detected", version: 1, lane: "audit", description: "Tampering was detected in evidence bundle" },
  { type: "evidence.certificate_issued", version: 1, lane: "audit", description: "An evidence certificate was issued" },
  { type: "evidence.certificate_verified", version: 1, lane: "audit", description: "An evidence certificate was verified" },
  { type: "evidence.bundle_expired", version: 1, lane: "domain", description: "An evidence bundle expired" },

  // ─── S4.6 Audit Center ────────────────────────────────────────────────────
  { type: "audit_center.entry_created", version: 1, lane: "audit", description: "An audit entry was created" },
  { type: "audit_center.entry_queried", version: 1, lane: "analytics", description: "Audit entries were queried" },
  { type: "audit_center.entry_viewed", version: 1, lane: "analytics", description: "An audit entry detail was viewed" },
  { type: "audit_center.timeline_viewed", version: 1, lane: "analytics", description: "Audit timeline was viewed" },
  { type: "audit_center.filter_applied", version: 1, lane: "analytics", description: "An audit filter was applied" },
  { type: "audit_center.export_requested", version: 1, lane: "audit", description: "An audit export was requested" },
  { type: "audit_center.export_completed", version: 1, lane: "audit", description: "An audit export was completed" },
  { type: "audit_center.export_failed", version: 1, lane: "audit", description: "An audit export failed" },
  { type: "audit_center.replay_started", version: 1, lane: "audit", description: "An audit replay was started" },
  { type: "audit_center.replay_completed", version: 1, lane: "audit", description: "An audit replay completed" },
  { type: "audit_center.replay_cancelled", version: 1, lane: "audit", description: "An audit replay was cancelled" },
  { type: "audit_center.tamper_detected", version: 1, lane: "audit", description: "Tampering was detected in audit hash chain" },
  { type: "audit_center.tamper_check_passed", version: 1, lane: "audit", description: "Audit tamper check passed (chain intact)" },
  { type: "audit_center.role_scope_updated", version: 1, lane: "audit", description: "An audit role scope view was updated" },

  // ─── S4.7 Security Center ─────────────────────────────────────────────────
  { type: "security.device_trusted", version: 1, lane: "audit", description: "A device was marked as trusted" },
  { type: "security.device_revoked", version: 1, lane: "audit", description: "A device was revoked from the security center" },
  { type: "security.wipe_ordered", version: 1, lane: "audit", description: "A remote wipe was ordered for a device" },
  { type: "security.wipe_acknowledged", version: 1, lane: "audit", description: "A device acknowledged the remote wipe order" },
  { type: "security.session_revoked", version: 1, lane: "audit", description: "A session was revoked from security center" },
  { type: "security.encryption_class_changed", version: 1, lane: "audit", description: "Document encryption class was changed" },
  { type: "security.key_rotated", version: 1, lane: "audit", description: "An encryption key was rotated" },
  { type: "security.access_granted", version: 1, lane: "audit", description: "Document access was granted to a principal" },
  { type: "security.access_revoked", version: 1, lane: "audit", description: "Document access was revoked from a principal" },
  { type: "security.recommendation_issued", version: 1, lane: "domain", description: "A security recommendation was issued" },
  { type: "security.recommendation_dismissed", version: 1, lane: "audit", description: "A security recommendation was dismissed" },
  { type: "security.recommendation_actioned", version: 1, lane: "audit", description: "A security recommendation was actioned" },
  { type: "security.history_exported", version: 1, lane: "audit", description: "Security history was exported" },
  { type: "security.cross_workspace_synced", version: 1, lane: "domain", description: "Cross-workspace security state was synced" },

  // ─── S5.1 Billing + Entitlements ──────────────────────────────────────────
  { type: "billing.subscription_created", version: 1, lane: "domain", description: "A billing subscription was created" },
  { type: "billing.subscription_activated", version: 1, lane: "domain", description: "A billing subscription was activated" },
  { type: "billing.subscription_cancelled", version: 1, lane: "domain", description: "A billing subscription was cancelled" },
  { type: "billing.subscription_suspended", version: 1, lane: "audit", description: "A billing subscription was suspended" },
  { type: "billing.payment_captured", version: 1, lane: "domain", description: "A payment was captured successfully" },
  { type: "billing.payment_failed", version: 1, lane: "domain", description: "A payment failed" },
  { type: "billing.refund_issued", version: 1, lane: "audit", description: "A refund was issued" },
  { type: "billing.dunning_started", version: 1, lane: "domain", description: "Dunning process started for a subscription" },
  { type: "billing.dunning_escalated", version: 1, lane: "domain", description: "Dunning escalated to next stage" },
  { type: "billing.dunning_resolved", version: 1, lane: "domain", description: "Dunning resolved (payment received)" },
  { type: "billing.invoice_generated", version: 1, lane: "domain", description: "An invoice was generated" },
  { type: "billing.meter_warning_issued", version: 1, lane: "domain", description: "A meter usage warning was issued" },
  { type: "billing.meter_reset", version: 1, lane: "domain", description: "Meter usage was reset for a new period" },
  { type: "billing.org_trial_requested", version: 1, lane: "domain", description: "An organization trial was requested" },

  // ─── S5.2 Connected Systems ────────────────────────────────────────────────
  { type: "connector.connected", version: 1, lane: "domain", description: "A connector was connected to a provider" },
  { type: "connector.disconnected", version: 1, lane: "domain", description: "A connector was disconnected from a provider" },
  { type: "connector.sync_started", version: 1, lane: "domain", description: "A connector sync was started" },
  { type: "connector.sync_completed", version: 1, lane: "domain", description: "A connector sync completed successfully" },
  { type: "connector.sync_failed", version: 1, lane: "domain", description: "A connector sync failed" },
  { type: "connector.health_degraded", version: 1, lane: "domain", description: "Connector health degraded" },
  { type: "connector.health_restored", version: 1, lane: "domain", description: "Connector health was restored" },
  { type: "connector.credential_expired", version: 1, lane: "audit", description: "Connector credentials expired" },
  { type: "connector.credential_refreshed", version: 1, lane: "audit", description: "Connector credentials were refreshed" },
  { type: "connector.recovery_initiated", version: 1, lane: "audit", description: "A connector recovery was initiated" },
  { type: "connector.recovery_completed", version: 1, lane: "audit", description: "A connector recovery was completed" },
  { type: "connector.paused", version: 1, lane: "domain", description: "A connector was paused" },
  { type: "connector.resumed", version: 1, lane: "domain", description: "A connector was resumed" },
  { type: "connector.removed", version: 1, lane: "audit", description: "A connector was removed" },

  // ─── S5.3 Templates + Themes D2 Maturity ──────────────────────────────────
  { type: "template.contract_validated", version: 1, lane: "domain", description: "A template contract was validated" },
  { type: "template.seed_applied", version: 1, lane: "domain", description: "A seed pack was applied to a workspace" },
  { type: "template.seed_failed", version: 1, lane: "audit", description: "A seed pack application failed" },
  { type: "template.terminology_loaded", version: 1, lane: "domain", description: "Terminology pack was loaded for a template" },
  { type: "template.widget_pack_applied", version: 1, lane: "domain", description: "Widget pack was applied to a workspace" },
  { type: "template.nav_configured", version: 1, lane: "domain", description: "Navigation was configured for a template" },
  { type: "template.role_pack_applied", version: 1, lane: "domain", description: "Role pack was applied to a workspace" },
  { type: "template.maturity_upgraded", version: 1, lane: "domain", description: "A template maturity level was upgraded" },
  { type: "template.limitation_acknowledged", version: 1, lane: "audit", description: "A known limitation was acknowledged by user" },
  { type: "theme.cobrand_applied", version: 1, lane: "domain", description: "Co-branding was applied to a workspace" },
  { type: "theme.cobrand_rejected_contrast", version: 1, lane: "audit", description: "Co-brand colors rejected due to insufficient contrast" },
  { type: "theme.maturity_changed", version: 1, lane: "domain", description: "A theme maturity level changed" },
  { type: "theme.preview_enabled", version: 1, lane: "domain", description: "A preview theme was enabled for a workspace" },
  { type: "theme.accessibility_validated", version: 1, lane: "audit", description: "Theme accessibility was validated" },
  // S5.4 — EA Surfaces
  { type: "ea.feature_announced", version: 1, lane: "domain", description: "An EA feature was announced" },
  { type: "ea.waitlist_joined", version: 1, lane: "domain", description: "A user joined an EA waitlist" },
  { type: "ea.waitlist_approved", version: 1, lane: "domain", description: "A waitlist entry was approved" },
  { type: "ea.waitlist_declined", version: 1, lane: "domain", description: "A waitlist entry was declined" },
  { type: "ea.automation_created", version: 1, lane: "domain", description: "An automation rule was created" },
  { type: "ea.automation_triggered", version: 1, lane: "domain", description: "An automation rule was triggered" },
  { type: "ea.automation_executed", version: 1, lane: "audit", description: "An automation was executed" },
  { type: "ea.automation_blocked", version: 1, lane: "audit", description: "An automation was blocked" },
  { type: "ea.approval_requested", version: 1, lane: "domain", description: "An automation approval was requested" },
  { type: "ea.approval_granted", version: 1, lane: "audit", description: "An automation approval was granted" },
  { type: "ea.approval_rejected", version: 1, lane: "audit", description: "An automation approval was rejected" },
  { type: "ea.card_viewed", version: 1, lane: "analytics", description: "An EA card was viewed" },
  { type: "ea.card_dismissed", version: 1, lane: "analytics", description: "An EA card was dismissed" },
  { type: "ea.feature_graduated", version: 1, lane: "domain", description: "An EA feature graduated to GA" },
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
