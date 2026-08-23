# ADR-0028: The AI Gateway — on-device first, purpose-gated fallback, eval-gated promotion

**Status:** Accepted — internal-BETA slice implemented in Sprint S0.8
**Decided:** 2026-07-12
**Engine:** B6 AI Gateway · Frozen spec: `PLATFORM_FOUNDATION_ARCHITECTURE.md` §B6 · Decision: **D8**
**Depends on:** ADR-0016 (purpose gate) · ADR-0019 (three-class E2EE) · ADR-0013 (events)

## Context

"AI everywhere" is the product promise and the largest risk surface we have. Three failure modes are not hypothetical — they are what happens by default:

1. **Data leaves the device because a feature found it convenient.** Once one code path does cloud inference "just for this case", the privacy claim is gone and no one can tell you when.
2. **Retrieval becomes the leak.** An assistant that can see everything in a workspace will happily answer a question using a document the asker was never allowed to open.
3. **A model swap silently changes the product.** Confidence thresholds are load-bearing (S0.9 recommends `protect` at ≥ 0.90); swap the model underneath and the same threshold now means something different.

## Decision

**The gateway does not run models. It DECIDES and it RECORDS.**

Inference happens on the device (D8) or at the edge. What lives in the database is the part that must be true *every single time*: the routing decision, the gate that authorises data leaving the device, the calibration, the meter, and the eval gate.

**1. ON-DEVICE FIRST, ALWAYS (D8).** OCR, classification and PII detection have on-device models and therefore run on the device — not "usually", not "on the paid tier". **The privacy posture never varies by tier.** When we route on-device we do not even consult the purpose gate, because nothing is leaving.

**2. Cloud must be EARNED, twice.** A task with no on-device model (`summarize`) wants the cloud. It gets it only if **both** hold:

- (a) the workspace has opted in to Class-3 server-side processing (S0.5 `workspace_privacy_policy`) — and **absence of an opt-in is a NO**, not a maybe; and
- (b) the **purpose gate** (INV-4) allows this subject, this purpose, this data class.

Fail either and we **refuse**. We never silently degrade to cloud. `route_ai_task` returns a `reason`, and the reason is not cosmetic: the UI must be able to tell the user *why* their data stayed on their device, or why we declined.

**3. Calibration makes confidence comparable.** `calibrate_confidence` applies a per-model Platt transform, so a raw 0.9 from a small on-device model and a 0.9 from a large cloud model mean the same thing downstream. Without it, "recommend `protect` at ≥ 0.90" is an accident of whichever model happens to be loaded rather than a product decision.

**4. Promotion is EVAL-GATED.** A candidate that regresses beyond tolerance against the incumbent **cannot be promoted**, and an **unevaluated** model cannot be promoted at all. "The new model is better, trust me" is not a deployment strategy. A blocked promotion emits `model.promotion_blocked` on the **audit** lane — someone trying to ship a worse model is exactly the thing you want a record of. Exactly one version is active per `(model_key, execution)`, enforced by a partial unique index: two would mean the product's behaviour depends on which row the planner returns first.

**5. On-device is free.** `cost_per_1k = 0`. That is not a detail, it is the economic argument for D8: the common path has **zero marginal cost**, which is what makes an honest free tier possible at all.

## Consequences

**Positive.** The privacy claim is structural — you cannot ship a feature that quietly uses the cloud, because routing is a gate rather than a preference. Model swaps are safe. AI cost per DAU is knowable from day one.

**Negative / accepted.** On-device models are weaker than frontier models, so some capabilities are simply worse on the private path. We accept that: a weaker answer that never leaves the device beats a better answer that shouldn't have left it. Class-1 content can only be reasoned over on-device or with an explicit Class-3 opt-in — which means the dashboard (where the keys are not) has genuinely less AI capability than mobile. That asymmetry is a *consequence of the encryption being real*, and we should say so plainly rather than paper over it.

**Deferred to the B6 sprint proper:** permission-scoped retrieval (ContextAssembler), prompt-injection and hallucination guardrails, and the response cache. This sprint delivers the routing/calibration/metering/eval *substrate* that those depend on. **Retrieval is an ACL surface** and must not ship before its scoping is as rigorously tested as C2's report scoping was in S0.7.

## Verification

`supabase/tests/platform_s0_8_ai_policy_usage.sql` — ocr/classify/pii all route on-device at zero cost; a cloud task with **no Class-3 opt-in is REFUSED**; opted-in but **without a lawful basis the purpose gate still refuses** (INV-4 is not routable-around); opted in **and** consented → cloud, and priced; calibration moves a calibrated model's score and is a no-op for an identity calibration; a **regressing model is blocked** (audit event emitted, incumbent survives); an **unevaluated model cannot ship**; a better model promotes atomically to exactly one active version.
