# ADR-0013: Transactional Outbox Event Backbone

**Status:** Accepted — implemented in Sprint S0.1
**Decided:** 2026-07-11
**Engine:** A2 Event Backbone (Foundation, P0) · Frozen spec: `PLATFORM_FOUNDATION_ARCHITECTURE.md` §A2
**Supersedes:** the earlier ad-hoc pgmq attempt (unavailable in the CI Postgres image; never load-bearing).

## Context

Surety's "living OS" promise — a state change fans out to the dashboard, privacy score, knowledge graph, search index, inbox, reports, and AI context "automatically" — requires a real event substrate, not per-feature synchronous calls. The frozen architecture (§A2, INV-2) mandates that every state change another engine may care about is emitted as an event, that projections (KG/search/score/audit) are rebuildable from an immutable log, and that the whole thing is transactionally consistent with the producing state change (the event must exist **iff** the state change committed).

## Decision

Implement the Event Backbone as a **transactional outbox** in Postgres:

1. **`platform.outbox`** — producers insert an event here **inside their own transaction** via the `platform.emit_event()` SECURITY DEFINER function. The event commits or rolls back atomically with the state change.
2. **`platform.event_log`** — the immutable, **month-partitioned** append log (a global `log_seq` sequence gives cursor order; a `DEFAULT` partition guarantees inserts never fail on a missing month; PK `(occurred_at, event_id)` makes re-relay idempotent). This is the single source of truth for history; **every projection is rebuildable by replaying it**.
3. **`platform.relay_outbox()`** — moves pending outbox rows into the log (assigning `log_seq`), marking them published; retries with exponential backoff; dead-letters after N attempts. `FOR UPDATE SKIP LOCKED` makes it concurrency-safe. Runs on `pg_cron` where available (guarded so raw-Postgres CI applies cleanly), swappable behind the relay for a streaming transport at scale.
4. **Cursored consumers** — `platform.consume()` (in-DB projections) and `runConsumer()` (app-tier) read the log after a per-consumer cursor, dispatch idempotently, advance the cursor on success, and dead-letter a poison event after `maxAttempts` so one bad event never blocks the stream.
5. **Event Catalog** — `platform.event_types` (DB) mirrored by `packages/platform/events/catalog.ts` (TypeScript); only catalog types may be emitted (enforced by an FK and by `emit_event`).
6. **Consumer Topology** — `packages/platform/events/topology.ts`; frozen default: only the **audit** lane + the direct state change are `sync-critical`, everything else is `async-eventual`.

Transport for V1 is Postgres-native (outbox table + pg_cron relay + cursored log reads). The `relay` is the swap seam: a streaming log (Kafka/Redpanda) can replace it at 1B-event scale without touching producers or consumers.

### Atomicity boundary (important)

Atomicity holds only when `emit_event()` runs in the **same** transaction as the state change — i.e. from a SQL function, a plpgsql trigger, or a single RPC. A producer that performs its write over multiple PostgREST calls (no shared transaction) must emit from a DB function/trigger, not from the client, or the outbox loses its atomicity guarantee.

## Consequences

**Positive.** Projections can never silently disagree with source truth (the event exists iff the state committed); a corrupted KG/search/score is a *rebuild* from the log, never data loss; consumers are decoupled from producers (new consumers — including future autonomous agents — subscribe with zero producer change); the transport is swappable behind the relay.

**Negative.** A double-write (outbox → event_log) — mitigated by idempotent relay + the log PK. Ordering is per-`subject_ref`, not global (accepted, cheaper). Monthly partitions need a maintenance job to create future partitions (a `DEFAULT` partition covers any gap in the meantime). pg_cron sub-minute scheduling varies by build (guarded with a per-minute fallback).

## Verification

`supabase/tests/platform_event_backbone.sql` (9 checks) proves the S0.1 exit criteria — outbox atomicity (rollback and commit paths), relay at-least-once + idempotency, consumer projection + cursor progress, **replay rebuild**, and **DLQ poison isolation with stream continuation** — passing both standalone and inside the full migration chain. `supabase/tests/platform_events_contract.test.ts` proves the catalog/topology contract.
