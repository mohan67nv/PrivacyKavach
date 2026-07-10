# Down-migrations

Sprint 8 Story 4: rollback scripts for this sprint's migrations, plus CI
that tests the up/down/up round-trip.

## Why a separate directory, not `<name>_down.sql` next to each migration

Supabase CLI tracks applied migrations by filename and auto-applies any
new file in `supabase/migrations/` that matches its
`<timestamp>_<name>.sql` pattern on the next `supabase db push`. A file
like `20260714000000_sprint_8_remediation_tasks_down.sql` sitting in that
same directory would satisfy that pattern (timestamp
`20260714000000`, name `sprint_8_remediation_tasks_down`) and would look
like a brand-new forward migration to `db push` -- it would get applied
as a normal migration, not treated as a rollback. Keeping down-migrations
in `supabase/migrations_down/`, which the Supabase CLI never scans, avoids
that entirely.

## Convention

Each file here has the **same filename** as the up-migration it reverses,
living in `supabase/migrations/`. Pairing is "same basename, different
directory," not a suffix.

Only migrations from Sprint 8 itself have a down-migration (scoped
decision -- see `docs/Audit/SPRINT_PLAN_V4.md` Sprint 8 Story 4 and
`docs/Audit/KNOWN_GAPS.md` for older migrations that don't have one yet):

| Up-migration | Down-migration reverts |
|---|---|
| `20260714000000_sprint_8_remediation_tasks.sql` | Drops `remediation_tasks` table, its types, triggers, functions |
| `20260715000000_sprint_9_vendors_processing.sql` | Drops `vendors` + `processing_activities` tables, triggers, functions |
| `20260721000000_sprint_18_scanner_findings.sql` | Drops `scanner_findings` table, triggers, functions |
| `20260801000000_sprint_8_hot_path_indexes.sql` | Drops the 3 composite indexes |
| `20260802000000_sprint_8_fix_remediation_tasks_rls.sql` | **Deliberate no-op** -- see file |
| `20260802000001_sprint_8_fix_public_users_rls_bugs.sql` | **Deliberate no-op** -- see file |
| `20260803000000_sprint_8_fix_consent_logs_insert_bugs.sql` | **Deliberate no-op** -- see file |
| `20260803000001_sprint_8_bulk_consent_batching.sql` | Drops `consent_send_batches`, `claim_delivery_jobs()`, `delivery_queues.batch_id` |
| `20260804000000_sprint_8_fix_profiles_rls_recursion.sql` | **Deliberate no-op** -- see file |

The two `_fix_` migrations are policy/trigger *remediations*, not new
schema. They don't create any object that didn't already exist in some
form -- they replace broken RLS policies and triggers with correct ones.
Reverting them would mean deliberately restoring the wide-open
`USING(true)` policies (missing `TO service_role`) and the
never-created tenant-scoped policies they fixed -- i.e. reintroducing a
real security bug on purpose. There is no safe rollback for "undo a
security fix," so their down-migrations are documented no-ops rather than
scripts that would make the schema less correct.

## Run order

Down-migrations must run in **reverse chronological order** of their
up-migrations (newest first), same as any migration rollback:

```
20260804000000 down (no-op)
20260803000001 down (drop consent_send_batches, claim_delivery_jobs, batch_id)
20260803000000 down (no-op)
20260802000001 down (no-op)
20260802000000 down (no-op)
20260801000000 down (drop indexes)
20260721000000 down (drop scanner_findings)
20260715000000 down (drop vendors, processing_activities)
20260714000000 down (drop remediation_tasks)
```

`processing_activities` has a `vendor_id` FK to `vendors`, so within the
`20260715000000` down-migration processing_activities is dropped before
vendors. `knowledge_nodes`/`knowledge_edges` (a later, non-Sprint-8
migration) reference vendors/processing_activities only via a plain
`ref_id UUID` column with no real FK constraint, so dropping
vendors/processing_activities does not cascade into the knowledge graph
tables -- but the `sync_vendor_graph`/`sync_pa_graph` triggers (defined on
vendors/processing_activities themselves) do get dropped along with their
tables, silently stopping graph auto-population. That's expected for a
full down-migration of these tables, not a bug -- noted here so it isn't
mistaken for one during a staging rollback drill.

## How to run a rollback (staging only)

```bash
# newest first
psql "$STAGING_DB_URL" -v ON_ERROR_STOP=1 -f supabase/migrations_down/20260801000000_sprint_8_hot_path_indexes.sql
psql "$STAGING_DB_URL" -v ON_ERROR_STOP=1 -f supabase/migrations_down/20260721000000_sprint_18_scanner_findings.sql
psql "$STAGING_DB_URL" -v ON_ERROR_STOP=1 -f supabase/migrations_down/20260715000000_sprint_9_vendors_processing.sql
psql "$STAGING_DB_URL" -v ON_ERROR_STOP=1 -f supabase/migrations_down/20260714000000_sprint_8_remediation_tasks.sql
```

CI (`.github/workflows/supabase-migration-tests.yml`) runs the full
up-chain, then this down sequence, then re-applies the same up-migrations
to prove a clean round-trip -- on every push/PR that touches
`supabase/migrations/` or `supabase/migrations_down/`, against a
disposable Postgres container. Never run these against production; they
are destructive (`DROP TABLE`).
