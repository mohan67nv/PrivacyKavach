# ADR-0043: Federated Search (S3.3)

**Status:** Accepted  
**Date:** 2026-07-13  
**Sprint:** S3.3  
**Phase:** 3 — Intelligence Layer

## Context

Users need to search across all their data regardless of where it lives. Documents may be on-device only (Class-1 E2EE), on server encrypted (Class-2), or server plaintext metadata (Class-3). Search must be honest about provenance — every result carries a label saying WHERE the data lives and what class it is.

## Decision

### Search Modes (4)

- `metadata` (READY) — server-side lexical search over Class-2/3 metadata
- `content` — on-device full-text search over Class-1 content
- `semantic` (BETA) — embedding-based similarity search over Class-2 metadata
- `federated` — merges server + device results with unified ranking

### Provenance Labels

Every search result carries a `ProvenanceLabel` with:
- `location`: on_device, server_encrypted, server_plaintext
- `dataClass`: class_1, class_2, class_3 (D7 three-class model)
- `source`: which adapter/system produced the data
- `maturity`: ready, beta, preview (D2 maturity tiers)

This makes search *honest* — users see where their data lives.

### Index Types (3)

- `lexical` — PostgreSQL tsvector full-text index (READY)
- `semantic` — vector embedding index (384-dim, BETA)
- `device_content` — on-device content index (managed by Flutter)

### Permission Filtering

Results are filtered at query time by the user's workspace membership and role. You never see results you couldn't access directly. The `search.permission_filtered` event fires when results are removed.

### Federation

The `federateResults` RPC merges server metadata results with on-device content results into a single ranked list. Each result's provenance label ensures the user knows where it came from.

### Schema (5 tables)

- `search_indexes` — Index metadata with type/status/maturity
- `search_entries` — Indexed entities with tsvector + optional embedding
- `recent_searches` — Per-user search history
- `search_analytics` — Aggregated search metrics
- `search_suggestions` — Type-ahead suggestions

### Events (10)

search.query_performed, search.result_clicked, search.zero_results, search.index_built, search.index_stale, search.suggestion_used, search.federated_merge, search.device_indexed, search.permission_filtered, search.semantic_fallback

## Consequences

- Search is honest — provenance labels make data location transparent
- Federation allows unified search without moving Class-1 data off device
- Semantic search is BETA — lexical is always available as fallback
- Permission filtering is auditable via events
- D15 compliance maintained — search events carry workspace_id only, never query content
