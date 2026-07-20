# M0 Runbook — the Phase-0 exit gate

**Milestone:** M0 · **Sprint:** S0.9 · **Status:** ✅ **MET** (2026-07-12)
**Authority:** `IMPLEMENTATION_MASTER_PLAN.md` §11.2 (frozen). This runbook does not restate the criteria in its own words — it quotes them and answers each one with an executable proof.

---

## 1. What M0 actually asserts

M0 is not "Phase 0's tickets are closed". It is a claim about the **platform spine**: that the pieces built in S0.1–S0.8 are one working system rather than eight adjacent ones. The gate is a single executable test, and it is wired into CI as a **stop-ship** check.

```
supabase/tests/platform_m0_thin_slice.sql
```

If it goes red, Phase 0 is broken and nothing downstream should be trusted. Treat it exactly like that.

## 2. The four criteria, and where each is proven

The frozen exit criteria for S0.9 (§11.2), verbatim, with the step that proves each:

| # | Criterion (verbatim) | Proven by | Engines exercised |
|---|---|---|---|
| 1 | *"Capability→event→ingestion→document→purpose evidence→erasure works"* | **steps 1–8** | S0.3/S0.4 · S0.1 · S0.9 · S0.6 · S0.5 |
| 2 | *"one live table is verified"* | **step 9** | S0.4 / A7 |
| 3 | *"one queued job recovers after failure"* | **step 10** | S0.7 / A2 |
| 4 | *"one projection rebuilds identically"* | **step 11** | S0.1 + S0.8 |

Plus the property the architecture exists to deliver, which is not in the criteria only because it was thought too obvious to state: **the immutable audit survives the erasure** (step 8).

## 3. How each proof is constructed (and why it is honest)

**Steps 1–8 — one causal chain, one workspace, one subject.** A CA firm onboards a client (Rahul); his PAN is scanned, deduped, *recommended*, **approved by a human**, vaulted under a subject key, processed under a recorded lawful basis — and then erased. The events are asserted in the immutable log at each hop. The subject is **pseudonymous throughout**: never raw PII, which is what makes crypto-shredding erasure work on historical audit data.

**Step 8 — the keystone.** After `erase_subject`, the log goes from 9 to 12 events. Nothing was deleted; the erasure only *added*. `consent.granted`, `document.vaulted` and `processing.performed` remain provable, and the erasure itself is recorded on the audit lane. An auditor can still prove **what happened, when, and by whom — with no recoverable content**. That is the erasure⟷immutable-audit contradiction, structurally resolved.

**Step 9 — a live table, verified.** `public.consent_artifacts` is a *real* table with *real* rows, migrated onto the workspace model in S0.4. The runbook could assert this; instead the test reads `platform.migration_checkpoints` and demands phase = `verified`, which is a specific claim: row counts matched, checksums matched, and the **new RLS predicate exposes exactly what the old one did** (shadow-read equivalence). Note `verified` ≠ `contracted`: `tenant_id` is still there, deliberately, until the bake window closes.

**Step 10 — a job recovers from a dead worker.** The honest way to prove this is *not* to call `fail_job` — that is the worker cooperating in its own recovery, which is precisely what a real crash does not do. So the test leases the job and then **kills the worker**: it expires the lease and lets the substrate notice. The job returns to the queue by itself, a healthy worker leases it, and **completes** it. The job is not merely "not lost" — it is *done*.

**Step 11 — a projection rebuilds identically.** This is the promise the whole event-sourced design rests on: every read model is *derived*, so a corrupted projection is a **rebuild**, never a data-loss event. The test proves it destructively:

1. Emit **two** `plan.changed` events (`pro`, then `ca`) — two, not one, so the replay must apply them **in order** and land on the final state. A projection that merely "has a row" proves nothing.
2. Build the projection; take an `md5` of its semantic content (plan, limits, source event, source seq).
3. **`DELETE` the projection.** Assert it is really gone.
4. Rewind the consumer cursor and replay **from the immutable log alone** — no backup, no repair script.
5. Assert the rebuilt row is **byte-identical**.

That test was itself checked adversarially: *without* the cursor rewind, the rebuild produces **nothing** — so the rebuild really is a replay of the log, not an artifact of the row never having gone away.

## 4. Running it

```bash
scripts/platform_local_chain.sh kavach-m0 55480      # disposable PG + full chain
PGPASSWORD=postgres psql -h localhost -p 55480 -U postgres -v ON_ERROR_STOP=1 \
  -f supabase/tests/platform_m0_thin_slice.sql
scripts/platform_regression.sh 55480                 # every suite + deno
```

In CI it runs on every push touching `supabase/**` or `packages/platform/**`.

## 5. What M0 does NOT claim

Being explicit about this matters more than the milestone itself, because a milestone that quietly overclaims is worse than no milestone:

- **It is not a security sign-off.** ADR-0019 §10 lists the open items for the external cryptographic reviewer. **Escrow-key KMS/HSM custody remains a pre-GA requirement.**
- **It is not "the product works".** M0 proves the *spine*. There is no UI, no identity, no navigation, no sync — those are Phase 1 (M1).
- **It is not a claim about scale.** The thin slice is one workspace and one subject. Load and partition behaviour are proven later.
- **The AI gateway's retrieval path is deliberately absent.** S0.8 shipped routing, calibration, metering and the eval gate; **permission-scoped retrieval is an ACL surface** and does not ship until its scoping is tested as rigorously as C2's report scoping was in S0.7.
- **Some engines are present only as internal-BETA slices** (B6, B7, C2, C3). That is exactly what §11.2 asked for at this stage — enough for the surfaces above them to have real dependencies rather than mocks.

## 6. Phase 0 sprint status at the gate

| Sprint | Status |
|---|---|
| S0.1 Event backbone (transactional outbox) | ✅ |
| S0.2 Governance + production security baseline | ✅ (deployment gates tracked separately) |
| S0.3 Capability + preference + RBAC core | ✅ |
| S0.4 Tenancy + migration runner | ✅ |
| S0.5 E2EE architecture + key ceremonies | ✅ |
| S0.6 Document lifecycle + consent gate | ✅ |
| S0.7 Durable jobs + localization/report foundations | ✅ |
| S0.8 AI/model + policy/usage foundations | ✅ |
| S0.9 Ingestion skeleton + thin slice | ✅ **M0** |

**Next: Phase 1 → M1** (S1.1 Identity).
