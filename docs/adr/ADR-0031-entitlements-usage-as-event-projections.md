# ADR-0031: Entitlements, usage (D13) and trial (C1) as event projections — never a synchronous Billing call

**Status:** Accepted — implemented in Sprint S0.8
**Decided:** 2026-07-12
**Engine:** C1 Billing & Entitlement (the read side) · Frozen spec: `PLATFORM_FOUNDATION_ARCHITECTURE.md` §A1, §C1
**Depends on:** ADR-0013 (event backbone) · Decisions **D13**, **D4**

## Context

At the architecture freeze, one clarification was applied directly to §A1: the Capability Engine reads Billing entitlements and Membership as **event-projected read models, never synchronously**. That removed the A1↔C1 cycle — but only on paper. This sprint is where it becomes true or doesn't.

The temptation is obvious and wrong: `resolve()` needs to know the plan, Billing knows the plan, so call Billing. Do that and **authorization now depends on Razorpay's uptime.** Every gated action in the product fails when a payment provider has a bad afternoon.

## Decision

**Entitlements are a projection of `plan.changed` events. There is no synchronous path from authorization to Billing, and there must never be one.**

**1. `entitlements_projection` is written by an event consumer, and by nothing else.** `project_entitlements` is a cursored, idempotent consumer of the S0.1 event log (so it is replayable and rebuildable), and it guards against out-of-order delivery by refusing to let an older `log_seq` resurrect a stale plan.

**2. ABSENCE OF A ROW IS NOT AN ERROR — IT IS THE FREE TIER.** A workspace Billing has never heard of resolves to `free`, not to an exception and emphatically not to unlimited. **Fail-closed means failing to the smallest entitlement, never the largest.** If the projection lags, we resolve to the last known plan; if it has never run, everyone is on free. Both are safe.

**3. D13: WE METER AI ANALYSES, NEVER DOCUMENTS.** This is enforced as a `CHECK` constraint on `usage_counters.metric`, not as a convention — a future engineer cannot casually start metering documents, because the database refuses the insert. Metering documents would price people out of protecting their own data, which inverts the entire product.

**4. The meter fails closed.** `consume_usage` increments under the row lock, then checks; over the line, it **rolls the increment back** and refuses, so a refused request consumes nothing. Unlimited plans (`-1`) short-circuit the check but **still record usage** — we always know what an enterprise customer costs us, even when we don't cap them.

**5. A trial LENDS the `pro` limits without changing the plan.** Eligibility is consumed **once** and the record of that consumption survives the trial — otherwise "start a trial" is an infinite free tier. Keeping `plan = free` during a trial means the trial ending is not a downgrade event and eligibility stays unambiguous.

## Consequences

**Positive.** Authorization keeps resolving when the billing provider is down — the single most valuable property here. Entitlements are rebuildable from the log like every other projection. The free tier is the default everywhere, by construction.

**Negative / accepted.** The projection is **eventually** consistent: a customer who upgrades sees their new limits a beat later, not instantly. That is the correct trade (the alternative couples authorization to a payment provider), and the UI should reflect it honestly — "upgrading…" rather than pretending it is instantaneous. Writing the `plan.changed` producer is C1's own sprint; this ADR delivers the **read side** and the contract it must satisfy.

## Verification

`supabase/tests/platform_s0_8_ai_policy_usage.sql` — an unprojected workspace resolves to **free** with free limits (never-widen); `plan.changed` → relay → projector → `resolve_entitlements` returns `ca` limits **with no Billing call anywhere in the path**, and the projection carries its **source event** for provenance; the meter allows 20 and **refuses the 21st** on a 20-unit plan, and the refusal **consumes nothing**; inserting a `documents` metric is **rejected by the database** (D13); trial eligibility is true once, the trial **lends pro limits without changing the plan**, and a second trial is refused.
