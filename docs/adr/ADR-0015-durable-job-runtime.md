# ADR-0015: The Durable Job Runtime (leases, backoff, DLQ, replay)

**Status:** Accepted — implemented in Sprint S0.7
**Decided:** 2026-07-12
**Engine:** A2-backed shared runtime · Frozen spec: `PLATFORM_FOUNDATION_ARCHITECTURE.md` §A2
**Depends on:** ADR-0013 (event backbone) · ADR-0018/§A7 (tenancy)

## Context

Six surfaces in the frozen plan are asynchronous: report generation (C2), connector sync (A3), policy evaluation and retention sweeps (B7), score recompute (B8), and AI batch work (B6). Each one needs retries, idempotency, progress, cancellation and a place for poison work to land.

Left to their own sprints, they would each grow their own half-queue — five inconsistent retry policies, five ways to lose a job, five places to look when something is stuck. This is why S0.7 exists **before** the surfaces that need it, and why the plan places it in Phase 0.

The failed `pgmq` attempt already in the codebase is the cautionary tale: a queue you do not control is a queue you cannot reason about when it drops something.

## Decision

**A queue table with LEASES, in the same Postgres as the state it mutates.**

A worker does not *take* a job. It **borrows** one until `lease_expires_at`.

```
queued ──lease──> leased ──complete──> succeeded
   ^                 │
   │                 ├──fail (attempts < max) ── backoff ──┐
   └─────────────────┴──lease expired (worker died) ───────┘
                     │
                     └──fail (attempts = max) ──> dead ──> DLQ ──replay──> queued
```

**1. The lease is the entire design.** Claiming uses `FOR UPDATE SKIP LOCKED`, so N workers drain one queue with no coordinator. The claim predicate is:

```sql
(state = 'queued' AND run_after <= now())
OR (state = 'leased' AND lease_expires_at < now())   -- the worker died
```

That second disjunct is the whole recovery story. **A worker killed `-9` mid-job does not lose the job, and no worker code participates in its own recovery.** It is a property of the substrate. This is what makes the M0 criterion *"one queued job recovers after failure"* provable rather than aspirational.

**2. Idempotency is a unique index, not a convention.** `(workspace_id, type, idempotency_key)`. Re-enqueueing the same key returns the *same* job id. An at-least-once producer — the outbox relay is one — can enqueue freely.

**3. Retry is exponential and bounded.** `run_after = now() + base · 2^(attempts−1)`, capped. Infinite retry is how a queue takes down the database it is retrying against. At `max_attempts` the job goes **dead**, lands in the S0.1 `dead_letter` table, and emits `job.dead_lettered` on the **audit** lane. A dead job is not a lost job: `replay_dead_job` returns it to the queue once the cause is fixed.

**4. Cancellation is COOPERATIVE.** `cancel_job` on a *queued* job cancels it outright — nobody is mid-write. On an *in-flight* job it only sets `cancel_requested`; the worker learns of it when `heartbeat_job` returns **false**, and stops at a safe point. We never kill a worker mid-write: half-written state is worse than a slow cancel.

**5. `heartbeat_job` does double duty** — it extends the lease *and* answers the only question a long job needs to keep asking: *should I still be running?* It returns false on cancellation **and** on lease loss (the job took so long that someone else legitimately reclaimed it). A handler that ignores the return value is a handler that keeps writing after it was cancelled.

**6. Scheduling reduces to enqueueing.** A due `job_schedule` becomes an ordinary job whose idempotency key encodes the schedule *and its window*, so a double tick cannot double-enqueue.

**7. INV-3 applies.** The queue is a write surface like any other: you cannot enqueue into a workspace you do not belong to.

## Consequences

**Positive.** One retry policy, one DLQ, one progress model, one place to look. Recovery is structural. `job_queue_health` gives depth / in-flight / dead / **oldest-queued age** — the number that actually tells you the queue is falling behind. Adding an async surface is a `job_types` row and a handler.

**Negative / accepted.** Postgres-as-a-queue has a throughput ceiling (thousands/sec, not millions). At our scale that is irrelevant, and the transactional coupling with the state it mutates is worth far more than the headroom. If that ever changes, the `JOB_RPC` boundary is what a different transport swaps behind. Lease expiry means a very slow job can be reclaimed while still running — hence `heartbeat_job` returning false on lease loss, which the handler must honour.

## Verification

`supabase/tests/platform_s0_7_jobs_i18n_reports.sql` — idempotency (one key = one job); lease exclusivity (worker B gets nothing); **crash recovery** (a killed worker's job returns to the queue and a healthy worker finishes it); backoff grows; DLQ + audit event + replay; progress; cooperative cancellation (heartbeat → false → stop); scheduling fires once per window; INV-3 on enqueue; queue observability.
