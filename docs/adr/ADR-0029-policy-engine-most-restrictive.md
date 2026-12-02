# ADR-0029: The Policy Engine — policies as data, conflicts resolve most-restrictive

**Status:** Accepted — minimum-rules slice implemented in Sprint S0.8
**Decided:** 2026-07-12
**Engine:** B7 Policy Engine · Frozen spec: `PLATFORM_FOUNDATION_ARCHITECTURE.md` §B7
**Depends on:** ADR-0017 (document lifecycle / retention) · ADR-0016 (lawful basis) · ADR-0013 (events)

## Context

The compliance moat is the ability to say, for any document: *how long may we keep this, on what basis, and what happens when that expires?* Three ways to get it wrong:

- Encode policies as code, and a jurisdiction pack becomes a release instead of a dataset.
- Resolve policy conflicts arbitrarily, and the answer to "how long do we keep a medical record?" depends on row order.
- Let the engine delete on a timer, and one day it deletes something under litigation hold.

## Decision

**1. Policies are DATA.** `{scope, obligation, priority}` rows. A GDPR pack, a CCPA pack, a customer's internal policy — all rows. Platform-wide baselines carry `workspace_id IS NULL`; a workspace can add its own.

**2. Conflicts resolve MOST-RESTRICTIVE.** Explicit `priority` first, then: the **shorter** retention wins and boolean obligations **latch on**. In our own seed data the health-record rule (7 years) *loses* to the default rule (5 years), and that is deliberate — **a privacy engine that resolves conflicts in the permissive direction is not a privacy engine.** If a customer genuinely needs the longer retention, that is an explicit priority override, made visibly and on purpose.

**3. An unmatched document is NOT compliant.** If no policy matched, the engine does not conclude "no obligations" — it records the violation `no_policy_matched`, emits `policy.violated`, and flags the document for human policy review. **Silence is the one answer a compliance engine may never give.**

**4. B7 REQUESTS deletion; it never performs it.** The retention obligation walks `active → warn (evented) → grace → deletion_requested`, and then **A6 takes over** — and A6 still honours legal hold (ADR-0017). An engine with the power to delete on a timer will eventually delete something it must not. The state machine deliberately has no `deleted` terminal.

**5. Encryption obligations are satisfied by construction.** S0.6 refuses to vault a document without an S0.5 subject key, so `encryption_required` is already true. We record the obligation as `satisfied` anyway: **evidence that a control holds is worth more than the control holding silently** — a RoPA needs the record, not the reassurance.

## Consequences

**Positive.** Adding a jurisdiction is data entry. Conflict resolution is deterministic and defensible to a regulator. Retention drives A6 through events rather than direct calls, so evaluation is rebuildable from the event log. Every evaluation lands in `policy_evaluations` and becomes RoPA evidence automatically.

**Negative / accepted.** Most-restrictive-wins will occasionally surprise a customer who expected their 7-year rule to apply; the fix is an explicit priority, which is exactly the conversation we want to force. Scope matching in v1 is exact-match on `classification` — richer predicates (date ranges, subject attributes, jurisdictions) extend the `scope` JSONB without a schema change, but the evaluator will need a real expression language before the DSL is customer-facing.

## Verification

`supabase/tests/platform_s0_8_ai_policy_usage.sql` — a health record matches both the default and the health policy, and the conflict resolves to **1825 days, not 2555** (most-restrictive); obligations are emitted and re-evaluation is **idempotent** (upsert, not duplicate); a document **no policy matched** is flagged `no_policy_matched` and emits `policy.violated` rather than passing silently; the retention machine walks active → warn (evented) → grace → deletion_requested and **the document is still `vaulted` at the end** — the policy engine requested deletion and did not perform it.
