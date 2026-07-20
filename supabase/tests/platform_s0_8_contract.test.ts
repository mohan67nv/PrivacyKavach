import { assert, assertEquals } from "https://deno.land/std@0.192.0/testing/asserts.ts";
import { AI_RPC, calibrate, canPromote, mustRunOnDevice } from "../../packages/platform/ai/index.ts";
import { POLICY_ENGINE_NEVER_DELETES, resolveRetention, UNMATCHED_IS_A_VIOLATION } from "../../packages/platform/policy/index.ts";
import { DEFAULT_PLAN, effectiveLimits, isMeterable, METERABLE_METRICS, PLAN_LIMITS } from "../../packages/platform/entitlements/index.ts";
import { isKnownEventType, laneFor } from "../../packages/platform/events/catalog.ts";

Deno.test("D8 — OCR, classification and PII never leave the device", () => {
  for (const t of ["ocr", "classify", "pii"] as const) {
    assert(mustRunOnDevice(t), `${t} must run on-device`);
  }
  assert(!mustRunOnDevice("summarize"), "summarize has no on-device model; it must be purpose-gated");
});

Deno.test("calibration makes confidences comparable across models", () => {
  assertEquals(calibrate(0.75, 1.0, 0.0), 0.75, "identity calibration must be a no-op");
  const c = calibrate(0.9, 1.15, -0.05);
  assert(c !== 0.9, "a calibrated model must not return its raw score");
  assert(c > 0 && c < 1);
  // The S0.9 pipeline recommends `protect` at >= 0.90. That threshold is only
  // meaningful because the number reaching it is calibrated.
  assert(calibrate(0.99, 1.0, 0.0) > 0.9);
});

Deno.test("the eval gate blocks regressions and unevaluated models", () => {
  assert(!canPromote(null, 0.91), "an UNEVALUATED model can never ship");
  assert(!canPromote(0.85, 0.91), "a regressing model must be blocked");
  assert(canPromote(0.945, 0.912), "a better model promotes");
  assert(canPromote(0.905, 0.912), "within tolerance is not a regression");
  assert(canPromote(0.5, null), "no incumbent means nothing to regress against");
});

Deno.test("most-restrictive wins: the SHORTER retention, not the first seen", () => {
  assertEquals(resolveRetention([2555, 1825]), 1825);
  assertEquals(resolveRetention([]), null);
  assert(POLICY_ENGINE_NEVER_DELETES, "B7 requests deletion; A6 performs it, honouring legal hold");
  assertEquals(UNMATCHED_IS_A_VIOLATION, "no_policy_matched");
});

Deno.test("D13 — documents are NOT meterable, and never will be", () => {
  assert(!isMeterable("documents"), "metering documents would invert the entire product");
  assert(isMeterable("ai_analysis"));
  assertEquals([...METERABLE_METRICS].sort(), ["ai_analysis", "connectors", "reports"]);
});

Deno.test("an unknown workspace gets the FREE tier, not an error and not unlimited", () => {
  assertEquals(DEFAULT_PLAN, "free");
  assertEquals(PLAN_LIMITS.free.ai_analysis, 20);
  assertEquals(PLAN_LIMITS.enterprise.ai_analysis, -1, "-1 is unlimited, but still metered");
});

Deno.test("a trial LENDS pro limits without changing the plan", () => {
  assertEquals(effectiveLimits("free", true), PLAN_LIMITS.pro);
  assertEquals(effectiveLimits("free", false), PLAN_LIMITS.free);
});

Deno.test("routing and promotion are service_role ceremonies", () => {
  for (const fn of [AI_RPC.calibrate, AI_RPC.canPromote, AI_RPC.promote]) {
    assert(fn.startsWith("platform."), `${fn} must not be client-callable`);
  }
});

Deno.test("EVENT CATALOG LOCKSTEP — S0.8 events registered with the right lanes", () => {
  for (const t of ["ai.routed", "policy.evaluated", "retention.warning", "plan.changed",
                   "usage.recorded", "trial.started"]) {
    assert(isKnownEventType(t), `${t} missing from the catalog`);
  }
  // A refused AI call and a blocked model promotion are things an auditor must
  // be able to see, not merely things the system did.
  assertEquals(laneFor("ai.refused"), "audit");
  assertEquals(laneFor("model.promoted"), "audit");
  assertEquals(laneFor("model.promotion_blocked"), "audit");
  // policy.violated stays on `domain`: S0.1's frozen §A2 catalog declared it, and
  // S0.8 implements its producer rather than redeclaring its lane. (Whether it
  // belongs on the audit lane is a real question — logged in KNOWN_GAPS, to be
  // settled by ADR, not by a silent edit during implementation.)
  assertEquals(laneFor("policy.violated"), "domain");
});
