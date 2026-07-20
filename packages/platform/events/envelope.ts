// =============================================================================
// Platform · Event Backbone (A2) — Event Envelope
// Frozen contract: PLATFORM_FOUNDATION_ARCHITECTURE.md §A2 (ADR-0013).
//
// The canonical shape of every event on the platform. This is the wire contract
// between producers, the outbox/relay, the log, and every consumer. It mirrors
// the columns of platform.outbox / platform.event_log in the S0.1 migration.
// =============================================================================

/** Event lanes with lane-specific guarantees (frozen §A2). */
export type EventLane =
  | "domain" // business facts (the default)
  | "audit" // immutable, security-reviewed record
  | "analytics" // telemetry; obeys the D15 no-content rule
  | "integration"; // outbound/customer-facing (P3 — not consumed in V1)

/** What an event is about (e.g. { kind: "document", id: "<uuid>" }). */
export interface SubjectRef {
  kind: string;
  id: string;
}

/** Who caused the event. `type` is a role/actor-kind, not PII. */
export interface Actor {
  id?: string; // uuid; null for system/anonymous actions
  type?: string; // e.g. "user" | "system" | "end_customer" | "cron"
}

/**
 * The canonical event envelope. Payloads are minimized (references, not raw
 * content — INV-3/INV-4); personal data is referenced by pseudonymous subject
 * key so erasure (crypto-shredding) never breaks the log.
 */
export interface EventEnvelope<P = Record<string, unknown>> {
  eventId: string; // uuid, assigned by emit_event
  type: EventType; // must exist in the catalog
  version: number; // schema version of `type`
  occurredAt: string; // ISO timestamp
  actor: Actor;
  workspaceId?: string; // tenancy scope (INV-3); null for org/system-scoped
  orgId?: string;
  subject?: SubjectRef;
  lane: EventLane;
  payload: P;
  idempotencyKey?: string;
  causationId?: string; // the event that caused this one
  correlationId?: string; // groups a causal chain / request
}

/** Arguments accepted by emit_event() (server helper builds the envelope). */
export interface EmitEventInput<P = Record<string, unknown>> {
  type: EventType;
  payload?: P;
  workspaceId?: string;
  orgId?: string;
  actor?: Actor;
  subject?: SubjectRef;
  lane?: EventLane; // defaults to the catalog's lane for `type`
  idempotencyKey?: string;
  causationId?: string;
  correlationId?: string;
  version?: number;
  occurredAt?: string;
}

// Re-exported for convenience; the authoritative list is in ./catalog.ts.
import type { EventType } from "./catalog.ts";
export type { EventType };
