// =============================================================================
// Platform · Event Backbone (A2) — Consumer Topology v1
// Frozen contract: PLATFORM_FOUNDATION_ARCHITECTURE.md §A2/§A3 (ADR-0013).
//
// The fan-out contract: for each domain event, which consumers react and in
// which mode. Default rule (frozen §A3): only the audit lane + the direct state
// change are synchronous; everything else is async-eventual, which means every
// consuming surface must have a defined "stale/refreshing" state.
//
// In V1 the transport is the Postgres event_log + cursored consumers; consumers
// are registered operationally (a pg_cron job or edge function per consumer_id
// running platform.consume(...)). This file is the source of truth for WHICH
// consumers exist and their mode; it is consulted when wiring each consumer as
// its owning engine is implemented in later sprints.
//
// NOTE (S0.1): the consumer implementations below are DECLARED, not yet built.
// Their owning engines implement them in their sprints (see the traceability
// matrix, IMPLEMENTATION_MASTER_PLAN.md §17). The Event Backbone provides the
// substrate (emit → outbox → relay → log → cursored consume); this topology is
// the map those future consumers register against.
// =============================================================================

import type { EventType } from "./catalog.ts";

/** How promptly a consumer must react to an event. */
export type ConsumerMode =
  | "sync-critical" // must complete before the user action returns (audit, the direct state change)
  | "async-eventual"; // fire-and-forget; the consuming UI shows a "refreshing" affordance

export interface ConsumerBinding {
  consumerId: string; // stable id; also the platform.consume() cursor id
  owningEngine: string; // §12 owner
  mode: ConsumerMode;
}

/** consumer_id → the events it subscribes to (declared for V1; wired per sprint). */
export const CONSUMER_SUBSCRIPTIONS: Record<string, EventType[]> = {
  "audit-projector": [
    // The audit lane is populated sync-critically at commit; this projector
    // maintains the queryable, pseudonymized audit view over the log.
    "processing.performed",
    "document.vaulted",
    "document.deleted",
    "document.erased",
    "consent.granted",
    "consent.withdrawn",
    "member.joined",
    "member.removed",
  ],
  "knowledge-graph-projector": [
    "document.vaulted",
    "document.shared",
    "document.deleted",
    "document.erased",
    "consent.granted",
    "consent.withdrawn",
    "policy.evaluated",
  ],
  "search-indexer": ["document.vaulted", "document.version_added", "document.deleted", "document.erased"],
  "privacy-score-engine": [
    "consent.granted",
    "consent.withdrawn",
    "consent.expired",
    "document.vaulted",
    "policy.violated",
    "retention.warning",
    "connector.synced",
  ],
  "inbox-notifications": [
    // Frozen §A2 example lists Inbox/notifications as a document.vaulted consumer.
    "document.vaulted",
    "document.shared",
    "consent.requested",
    "consent.expired",
    "retention.warning",
    "member.invited",
    "policy.violated",
  ],
  "capability-manifest-invalidator": [
    "plan.changed",
    "maturity.promoted",
    "maturity.demoted",
    "feature_flag.toggled",
    "membership.changed",
    "workspace.template_updated",
  ],
};

/** The declared consumers and their reaction mode (frozen default: audit sync, rest eventual). */
export const CONSUMER_TOPOLOGY_V1: ConsumerBinding[] = [
  { consumerId: "audit-projector", owningEngine: "A2 Event Backbone (audit lane)", mode: "sync-critical" },
  { consumerId: "knowledge-graph-projector", owningEngine: "B6 AI Gateway (KG)", mode: "async-eventual" },
  { consumerId: "search-indexer", owningEngine: "B4 Search", mode: "async-eventual" },
  { consumerId: "privacy-score-engine", owningEngine: "B8 Privacy Score", mode: "async-eventual" },
  { consumerId: "inbox-notifications", owningEngine: "B5 Notification", mode: "async-eventual" },
  { consumerId: "capability-manifest-invalidator", owningEngine: "A1 Capability Resolution", mode: "async-eventual" },
];

/** All consumers that react to a given event type (used when wiring a producer's fan-out). */
export function consumersFor(type: EventType): ConsumerBinding[] {
  const ids = Object.entries(CONSUMER_SUBSCRIPTIONS)
    .filter(([, types]) => types.includes(type))
    .map(([id]) => id);
  return CONSUMER_TOPOLOGY_V1.filter((c) => ids.includes(c.consumerId));
}
