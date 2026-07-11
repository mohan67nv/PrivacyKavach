# `@platform/events` — Event Backbone (A2)

The platform's nervous system. Frozen architecture: `docs/design/IMPLEMENTATION/PLATFORM_FOUNDATION_ARCHITECTURE.md` §A2 · decision record: `docs/adr/ADR-0013-transactional-outbox-event-backbone.md` · implemented in Sprint **S0.1**.

## What this is

A single, ordered, at-least-once, transactionally-consistent event substrate. Every state change another engine may care about is emitted here (INV-2); every projection (Knowledge Graph, search index, privacy score, audit) is a **rebuildable** read model over the immutable log.

```
producer tx ──> platform.emit_event() ──> platform.outbox
                                              │  (relay, pg_cron, at-least-once)
                                              ▼
                                    platform.event_log  (immutable, month-partitioned, log_seq)
                                              │  (cursored, idempotent)
                                              ▼
                        consumers ── platform.consume() / runConsumer() ──> projections
                                              │  (poison after N attempts)
                                              ▼
                                    platform.dead_letter
```

## Contract (this package)

- **`envelope.ts`** — the canonical `EventEnvelope` wire shape (mirrors the DB columns).
- **`catalog.ts`** — `EVENT_CATALOG_V1`, the enumerated/versioned event types. **Kept in lockstep** with the `platform.event_types` seed in the S0.1 migration. Only catalog types may be emitted.
- **`topology.ts`** — the Consumer Topology: which consumers react to which events, and in which mode (`sync-critical` = the audit lane + the direct state change; everything else `async-eventual`). Consumers are *declared* here in V1 and *wired* by their owning engines in later sprints (see `IMPLEMENTATION_MASTER_PLAN.md` §17).

## Backend helpers

`supabase/functions/_platform/events/`:
- **`emit.ts`** — `emitEvent(client, input)` calls `platform.emit_event()`. **Atomicity rule:** the event lives or dies with the producer's transaction, so emit inside the same DB transaction/function/trigger as the state change (see the ADR's atomicity note — do not emit from a separate HTTP call and expect atomicity).
- **`consumer.ts`** — `runConsumer(client, { consumerId, handler, ... })`, the app-tier cursored/idempotent consumer for handlers that must run in the edge tier. DB-side projections use the in-database `platform.consume()` runner instead; both share the same cursor + dead-letter tables.

## Guarantees

- **Transactional outbox** — the event exists iff the producer's state change commits.
- **At-least-once** — consumers are idempotent (dedupe by `event_id`/`idempotency_key`).
- **Ordering** — per `subject_ref` (per-document), not global; cursors advance by the global `log_seq`.
- **Rebuildable** — `reset_cursor(consumer)` + re-consume rebuilds any projection from the log; a corrupted projection is a rebuild, never a data-loss event.
- **Poison isolation** — a repeatedly-failing event is dead-lettered after `maxAttempts`; the stream continues.

## Tests

- `supabase/tests/platform_event_backbone.sql` — the 9-check suite proving the S0.1 exit criteria (atomicity, relay at-least-once, replay rebuild, DLQ) in Postgres.
- `supabase/tests/platform_events_contract.test.ts` — the catalog/topology contract tests (deno).

## Operating the relay

The relay is pure plpgsql and runs on `pg_cron` where available (scheduled by the migration, guarded so raw-Postgres CI applies cleanly). To run it manually: `SELECT platform.relay_outbox(500);`. Monthly partitions are added ahead of time via `SELECT platform.ensure_event_log_partition('YYYY-MM-01');` (a maintenance job; a DEFAULT partition catches any gap).
