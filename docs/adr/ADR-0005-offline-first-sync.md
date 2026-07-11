# ADR-0005: Offline-First with Background Sync Queue

**Status:** Accepted  
**Decided:** 2026-07-08

## Context

Target users (CAs, diagnostic labs, small hospitals) often work in areas with intermittent connectivity. The app must remain useful when offline and sync reliably when connectivity returns.

## Decision

The mobile app will maintain a local SQLite-backed operation queue. All writes that require network are queued locally and processed by WorkManager with exponential backoff.

## Why

1. Indian mobile networks are unreliable, especially in tier 2-3 cities.
2. Document scanning and classification are local operations that should not wait for network.
3. Encryption happens locally before any upload attempt.
4. WorkManager respects battery and network constraints.

## Queue Design

```
LocalOperationQueue (SQLite)
  → upload_pending: { local_path, encrypted_blob, metadata }
  → consent_request_pending: { inventory_id, phone, language }
  → event_pending: { event_type, payload, occurred_at }

WorkManager task runs when: network available + battery not critical
  → Processes queue in order
  → Marks items complete or schedules retry with backoff
```

## Consequences

**Positive:** App works offline. No lost uploads.  
**Negative:** Local queue needs size limits and cleanup to prevent storage bloat.
