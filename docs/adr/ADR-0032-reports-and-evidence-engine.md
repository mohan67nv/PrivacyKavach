# ADR-0032: Reports & Evidence — queued, permission-scoped, sealed

**Status:** Accepted — internal-BETA contract implemented in Sprint S0.7 (engine generalises before GA)
**Decided:** 2026-07-12
**Engine:** C2 Reports & Evidence · Frozen spec: `PLATFORM_FOUNDATION_ARCHITECTURE.md` §C2
**Depends on:** ADR-0015 (job runtime) · ADR-0013 (events) · ADR-0017 (documents) · ADR-0033 (i18n)

## Context

Reports are the compliance *deliverable* — the artefact a client actually hands to a regulator or an auditor. Three things can go wrong with them, and two are severe:

1. Generated inline, a large evidence bundle holds a request open and times out.
2. **Generated with the worker's authority instead of the requester's, a report becomes a data leak** — and it is a leak with a paper trail, exported and emailed.
3. Generated without a seal, the artefact proves nothing: any PDF can claim to be our output.

## Decision

**Every report is QUEUED, PERMISSION-SCOPED, and SEALED.**

**1. QUEUED.** `request_report` capability-checks, inserts a `queued` row, enqueues a `report.generate` job (ADR-0015) and returns. The C2 engine is a **job client**, like every other async surface. A 40-minute evidence bundle reports progress instead of timing out.

**2. PERMISSION-SCOPED — the property that matters.** The scope is re-derived **from the requester, at render time**:

```sql
v_read_all := platform.has_permission(r.workspace_id, r.requested_by, 'documents.read_all');
...
WHERE d.workspace_id = r.workspace_id
  AND (v_read_all OR d.created_by = r.requested_by)   -- the scope
```

The worker runs privileged — it must, to render for anyone. So it **re-derives the requester's authority rather than inheriting its own**. Two members of the same workspace requesting the same template legitimately receive *different* reports, and that is correct, not a bug. A report is an ACL surface, and this is precisely where compliance products leak.

The RLS policy on `platform.reports` follows the same logic: a member reads **their own** reports, not the workspace's. Letting a member read the admin's rendered report would undo the scoping at the last step.

**3. SEALED.** `seal_hash = sha256(prev_seal_hash ‖ sha256(content) ‖ report_id)`, chained per workspace. An auditor holding the output and the chain head can prove it is the artefact we generated; tampering with any earlier report breaks **every** later seal. `verify_report_seal` is the auditor's primitive.

**4. A report NEVER contains Class-1 content (D7).** It is built from Class-2 derived metadata. The server cannot read Class-1 content, and a report that *could* would be an E2EE violation, not a feature. Content-bearing exports must be assembled client-side, where the keys are.

**5. Titles are i18n keys, never literals** (ADR-0033). A report generated for a Hindi-speaking client is in Hindi, including the parts the server rendered.

## Consequences

**Positive.** The leak class is closed structurally rather than by reviewer vigilance. Reports are reproducible, progress-reporting, and cryptographically attributable. New report types are template rows plus a scoped query.

**Negative / accepted.** Per-requester scoping defeats naive caching: two users cannot share a rendered artefact. That is the correct trade — a shared cache keyed only by workspace is the exact bug this ADR exists to prevent. The V1 renderer emits JSON; PDF/XLSX renderers plug in behind the same `format` column before GA. The seal chain is per workspace and is therefore *tamper-evident*, not tamper-*proof* — an attacker with full DB write could rewrite the whole chain. Binding the chain head to the S0.1 append-only audit lane closes that, and is a pre-GA item.

## Verification

`supabase/tests/platform_s0_7_jobs_i18n_reports.sql` — **the same template, in the same workspace, rendered by the same privileged worker: the owner sees 2 documents (`scope=workspace`), the member sees only their own 1 (`scope=requester`)**; a viewer's request is **refused**, not silently emptied; the request returns `queued` and the job runtime renders + seals it; a sealed report verifies and a **tampered** report does not; INV-3 refuses a report request in a foreign workspace.
