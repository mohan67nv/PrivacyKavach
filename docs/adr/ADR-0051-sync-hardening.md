# ADR-0051 — Sync Hardening + M4 Milestone

| Field | Value |
|-------|-------|
| Status | Accepted |
| Sprint | S4.8 |
| Deciders | Platform team |
| Date | 2026-07-14 |

## Context

The sync engine (S1.9) handles offline queues, realtime subscriptions, and conflict resolution. Phase 4 hardening adds:
1. **Event propagation SLOs** — every domain event must reach all targets (vault, score, activity, search, AI, reports, notifications) within a measurable SLO.
2. **Offboarding eviction** — secure, staged user removal (keys → sessions → cache → access).
3. **Device connectivity awareness** — the system explicitly tracks online/offline/intermittent/airplane_mode so UI and sync logic can adapt.

## Decision

- Add `platform.event_propagations` to track delivery of each event to each target subsystem with SLO measurement.
- Add `platform.offboarding_processes` with staged boolean flags ensuring deterministic, auditable removal.
- Add `platform.sync_hardening_state` keyed on (device_id, workspace_id) to track per-device connectivity and queue depth.
- 14 new `sync.*` events cover the full propagation and offboarding lifecycle.
- 10 new RPC endpoints extend the existing sync contract.

## Consequences

- Propagation failures are visible and retryable, not silent.
- Offboarding has a clear audit trail — legal can verify each step completed.
- Device-level queue depth enables proactive conflict prevention and UX degradation signals.
- M4 milestone gate: all Phase 4 sprints (S4.1–S4.8) complete with passing tests.
