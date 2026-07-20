# ADR-0031: Sync Engine Foundations

**Status:** Accepted  
**Sprint:** S1.9  
**Date:** 2026-07-13

## Context

The frozen plan (§11.2 S1.9) requires offline/sync foundations before M1 can close. The PFA (§B9) specifies a sync engine that reconciles offline queues, realtime pushes, and E2EE keys into one coherent model. §0.4 defines conflict-resolution policies per entity class that the engine enforces.

## Decision

1. **Conflict Resolution Policies (§0.4):** Four entity classes, four strategies — each settled at schema time (P0) and enforced at sync time (P1):
   - **mutable_metadata** → LWW (tags, layout, preferences)
   - **legal_artifact** → append-only, surface conflicts (consents, deletion, audit)
   - **document_content** → immutable-version (a change is a new version)
   - **derived_projection** → rebuildable from event log (KG, search, score)

2. **State Machine:** `online → offline(queuing) → reconnecting → replaying → reconciling → synced`. Legal-artifact conflicts surface to the user (`conflict_surfaced`); they are never auto-merged.

3. **Write Queue:** Offline mutations enqueue with idempotency keys, per-device. On reconnect: replay → server applies → reconcile → cursor advances. Queued mutations always replay against their **original workspace**, not the current one (confused-deputy prevention).

4. **Workspace Key Cache:** Per-device, per-workspace E2EE key fingerprints tracked server-side. Keys are remote-wipe-evictable (device loss). Status: cached → expired → wiped.

5. **Workspace Switch Contract (confused-deputy prevention):** Switching clears 8 context targets: realtime subscriptions, preference cache, capability cache, widget state, search context, AI context, sync cursor, key cache. Capabilities are re-resolved from server, not carried from the previous workspace. Target: < 300ms.

6. **Offline Read:** 5 cached sources available offline: local vault cache (encrypted, requires key cache), preferences, capabilities, widget layout, nav manifest. All marked stale until next sync.

7. **DB Impact:** `conflict_resolution_policies` (4 rows), `sync_write_queue` (RLS own), `sync_cursors` (per-device per-workspace, RLS own), `tombstones` (90-day retention, RLS workspace-scoped), `workspace_key_cache` (RLS own), `sync_conflicts` (RLS own), extended `workspace_switch_log` with `cleared_targets` and `capabilities_revalidated`, 3 preference keys (sync_mode, offline_cache_ttl, conflict_notify), 10 events on domain/audit/analytics lanes.

## Consequences

- Adding a new entity class requires a row in `conflict_resolution_policies` — the strategy is data, not code.
- Legal artifacts (consents, deletion requests) can never be silently merged; the user always sees the conflict.
- Offline vault reads require the key cache to be populated; if wiped (remote wipe), offline vault access is unavailable until next online sync.
- The confused-deputy checks are contractually defined and testable — workspace switching is safe by construction, not by convention.
