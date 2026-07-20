# ADR-0034: Vault + Document Page Feature Surface

**Status:** Accepted  
**Sprint:** S2.2  
**Date:** 2026-07-13

## Context

The frozen plan (§11.2 S2.2) requires the vault to be READY-grade: approval-gated encrypt→R2→event (already built in S0.6/A6); folders/tags/categories/smart collections, duplicates, versions, OCR, relationships, owner/source, consent, retention, sharing/deletion/audit history and all actions; who-can-read/class indicators visible. S2.2 builds the feature surface atop the A6 document lifecycle spine (S0.6), which owns the state machine, keys, and erasure.

## Decision

1. **Folders (hierarchical, max depth 5):** `document_folders` with self-referencing `parent_id`, enforced by a trigger that computes depth from parent and rejects depth > 5. Workspace-scoped. Documents gain a `folder_id` FK on the existing `platform.documents` table.

2. **Tags (workspace-scoped, colored):** `document_tags` with 10-color palette (red/orange/amber/green/teal/blue/indigo/purple/pink/gray). Many-to-many via `document_tag_assignments`. Unique per workspace by label.

3. **Categories (scanner-aligned):** `document_categories` seeded from scanner's 16 DocumentType values (S2.1). Documents gain a `category_id` FK. Auto-categorization from scanner classification is a preference (`vault_auto_categorize`).

4. **Smart Collections:** `smart_collections` with JSONB filters over 14 fields using 13 operators. Per-user, `match_all` toggle for AND/OR semantics. Filters are evaluated client-side against cached document summaries.

5. **Document Relationships (5 types):** `document_relationships` — duplicate, parent_child, related, supersedes, references. Self-join prevented by CHECK constraint. Confidence score for auto-detected relationships (dedup, scanner). Workspace-scoped.

6. **Document Metadata (extended):** `document_metadata` per document — source provenance (7 sources: 4 scanner + connector_import + manual_upload + migration), original filename, MIME type, OCR text, OCR language, PII fields detected, scanner session ID, connector ID, page count, thumbnail path.

7. **Document Action Log:** `document_action_log` — 18 actions covering view/download/preview, tag/move/categorize, share/unshare, hold, version, deletion/erasure, relationship, metadata update. Append-only audit trail per document.

8. **Access & Class Indicators:** `AccessIndicator` (canRead/canWrite/canShare/canDelete, accessLevel, sharedWith count, activeShares count) and `ClassIndicator` (dataClass 1/2/3, label E2EE/Encrypted/Standard, legalHold, retentionState, consentStatus). Visible on every document card.

9. **Vault Page Sections (8):** overview, details, versions, shares, relationships, consent, retention, history — the document detail page tabs.

10. **View Preferences:** 3 view modes (list/grid/detail), 7 sort fields, asc/desc. Stored via A4 preference cascade.

11. **DB Impact:** 8 new tables (document_folders, document_tags, document_tag_assignments, document_categories, smart_collections, document_relationships, document_metadata, document_action_log — all RLS-enabled). 3 new columns on `platform.documents` (folder_id, category_id, source). 4 preference keys, 12 events on domain/analytics/audit lanes.

## Consequences

- The vault surface is a pure feature layer: it never bypasses A6's state machine, keys, or purpose gate. Folders/tags/categories are Class-2 metadata (server-readable by design).
- Adding a new category requires only a row in `document_categories`, not code changes.
- Smart collections are evaluated client-side, avoiding server-side query injection surface.
- The action log is append-only and complements the event backbone's domain events with user-facing audit history.
- Access and class indicators are computed from existing A6/A1 data, not stored separately — they are view models, not authority.
