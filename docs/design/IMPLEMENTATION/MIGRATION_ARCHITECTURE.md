# MIGRATION_ARCHITECTURE.md — Kavach → Surety (A7)

**Engine:** A7 Migration Architecture (Foundation, P0) · Frozen spec: `PLATFORM_FOUNDATION_ARCHITECTURE.md` §A7 · Decision: **D1** (evolve in place, strangler-fig — never a greenfield rewrite)
**Status:** Runbook v1 — the operational companion to the runner implemented in **S0.4** (`packages/platform/migration/`, `platform.migration_checkpoints`).
**Version:** 1.0 · **Date:** 2026-07-12

> This is the **highest-risk workstream in the programme**. We are re-keying a *live, tenant-centric* schema (60+ migrations, 64 edge functions, real customer data) onto the workspace model — while the product stays up. For a privacy company, a botched migration is not an outage; it is an incident. Nothing here is optional.

---

## 1. The rules (non-negotiable)

1. **Additive first, destructive last.** Expand → backfill → dual-write → **verify** → contract. A column is never dropped until its replacement has baked.
2. **Every backfill is idempotent, resumable, and verified.** Row counts + checksums + **shadow-read RLS equivalence** (the new predicate must expose *exactly* what the old one did — no more, no less).
3. **Fail-stop, never fail-quiet.** An integrity gate failure **halts** the runner and emits `migration.integrity_failed`. There is no "continue and fix later".
4. **Reversible until contract.** Every step can be rolled back until its contract step runs. Backups precede every contract.
5. **The legacy path keeps working throughout.** Old tenant columns/functions remain until their port is *verified* and its bake window has elapsed (this is why `consent_artifacts` still carries `tenant_id`).
6. **Zero downtime.** Expand/contract is online. Users never see a maintenance window.

## 2. The transform

```
tenants  ──►  organizations  +  workspaces (one default per org)   [1:1, deterministic ids]
profiles ──►  memberships (workspace × user × role)
<every tenant-scoped table>  ──►  gains workspace_id, RLS switches to the workspace predicate
audit subjects               ──►  pseudonymised (so S0.5 crypto-shred works on HISTORICAL data)
key material                 ──►  wrapped under the D7 hierarchy; never plaintext at rest
```

Deterministic ids (UUIDv5 from the tenant id) make the backfill **repeatable**: re-running it converges rather than duplicating.

## 3. The six phases (per entity)

Tracked in `platform.migration_checkpoints (migration_id, entity, phase, status, metrics)`; the runner is ordered and fail-stop.

| Phase | What happens | Exit gate |
|---|---|---|
| `legacy` | Untouched. Baseline metrics captured. | — |
| `expanded` | Add `workspace_id` (nullable), new tables, indexes. **No behaviour change.** | Schema applies; legacy reads unaffected |
| `backfilling` | Populate `workspace_id` from the tenant mapping, in idempotent resumable batches. | **Row counts match; checksums match** |
| `dual_write` | New code writes **both** models; reads move to workspace paths behind a flag. | Shadow reads agree for the full bake window |
| `verified` | Shadow-read RLS equivalence proven; fuzz suite green. | **Old predicate ≡ new predicate** |
| `contracted` | Drop `tenant_id`, legacy policies, legacy functions. | Backup taken; bake window elapsed |

**Integrity gates** (all must pass to advance): row-count parity · content checksum parity · **RLS shadow-read equivalence** · the 90-check tenant-isolation fuzz suite · the full migration chain replays clean on a disposable Postgres.

## 4. Function port (68 edge functions)

`packages/platform/migration/function_ports.ts` is the registry: every function is listed with its port status. A function is ported when it (a) resolves workspace context via `public.resolve_workspace_context`, (b) enforces membership/capability without **widening** legacy authorisation, and (c) passes `deno check` + its contract test. **Porting must never widen access** — that is the one way a migration becomes a breach.

## 5. Operating the runner

```bash
# plan a table; then advance one phase at a time, gated
deno run packages/platform/migration/cli.ts plan     <entity>
deno run packages/platform/migration/cli.ts expand   <entity>
deno run packages/platform/migration/cli.ts backfill <entity>   # idempotent, resumable
deno run packages/platform/migration/cli.ts verify   <entity>   # integrity gates; FAIL-STOP
deno run packages/platform/migration/cli.ts contract <entity>   # destructive; backup first
```

Progress and failures are emitted as events (`migration.step_completed`, `migration.integrity_failed`), so the migration is observable through the same event backbone as everything else.

## 6. Status

| Entity | Phase | Note |
|---|---|---|
| `organizations` / `workspaces` / `memberships` / `groups` / `roles` | `verified` | Created + backfilled from `tenants`/`profiles` (S0.4) |
| `consent_artifacts` | **`verified`** | **First live table.** Row counts, checksums and **RLS shadow-read equivalence** all passed on real data (checkpoint `s0.4-consent-artifacts-workspace`, status `completed`). `tenant_id` is retained until the bake window closes and `contract` runs — `verified` means *proven*, not *contracted*. |
| All other tenant-scoped tables | `legacy` | Ported per their owning engine's sprint |
| 68 edge functions | registry established | Ported incrementally; no widening |

## 7. The brand flip

Kavach → Surety identifiers, app metadata and store presence are a **late, reversible** step, gated on the new shell being READY (D2). It is deliberately decoupled from the schema migration: renaming is cosmetic and reversible, re-keying is neither.

## 8. Rollback

- Before `contracted`: revert the flag, drop the additive columns/tables. The legacy path never stopped working.
- After `contracted`: restore from the pre-contract backup. This is why the bake window exists — to make this branch unnecessary.
- Projections (KG, search, score) are **never** a rollback concern: they rebuild from the immutable event log (ADR-0013).

## 9. Why this becomes the standard

Post-freeze, **every** schema change follows this same expand → backfill → verify → contract discipline with integrity gates. S0.4 did not just migrate one table; it institutionalised how this codebase changes a live schema safely.
