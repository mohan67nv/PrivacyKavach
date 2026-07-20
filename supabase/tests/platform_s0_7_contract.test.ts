import { assert, assertEquals } from "https://deno.land/std@0.192.0/testing/asserts.ts";
import { backoffSeconds, JOB_RPC, JOB_TYPES, willDeadLetter } from "../../packages/platform/jobs/index.ts";
import { fallbackChain, interpolate, isValidStringKey, LOCALES } from "../../packages/platform/i18n/index.ts";
import { REPORT_TEMPLATES, scopeFor } from "../../packages/platform/reports/index.ts";
import { EVENT_CATALOG_V1, isKnownEventType, laneFor } from "../../packages/platform/events/catalog.ts";

Deno.test("backoff grows exponentially and is capped — retries never storm", () => {
  assertEquals(backoffSeconds(1), 2);
  assertEquals(backoffSeconds(2), 4);
  assertEquals(backoffSeconds(3), 8);
  assertEquals(backoffSeconds(20), 3600, "must clamp to the cap, not overflow");
});

Deno.test("a failing job dead-letters instead of retrying forever", () => {
  assert(!willDeadLetter(2, 3));
  assert(willDeadLetter(3, 3), "attempt == maxAttempts must be the last one");
});

Deno.test("worker-side ceremonies are platform.* (service_role); members only enqueue/cancel", () => {
  // A member who could call complete_job could mark an unrun report as done.
  assertEquals(JOB_RPC.enqueue, "enqueue_job");
  assertEquals(JOB_RPC.cancel, "cancel_job");
  for (const fn of [JOB_RPC.lease, JOB_RPC.complete, JOB_RPC.fail, JOB_RPC.heartbeat]) {
    assert(fn.startsWith("platform."), `${fn} must not be reachable by authenticated`);
  }
});

Deno.test("a missing translation degrades down the fallback chain, never blanks", () => {
  assertEquals(fallbackChain("hi"), ["hi", "en"]);
  assertEquals(fallbackChain("en"), ["en"]);
  assertEquals(interpolate("{{count}} consents expire within {{days}} days.", { count: 5, days: 7 }),
    "5 consents expire within 7 days.");
});

Deno.test("RTL exists in the model from day one (ready, not retrofitted)", () => {
  const ar = LOCALES.find((l) => l.code === "ar")!;
  assertEquals(ar.direction, "rtl");
  assertEquals(ar.enabled, false, "present but not launched — the layout tokens must still handle it");
});

Deno.test("string keys are namespaced, never literals", () => {
  assert(isValidStringKey("report.privacy_summary.title"));
  assert(!isValidStringKey("Privacy Summary"), "a literal must not pass as a key");
  for (const t of REPORT_TEMPLATES) {
    assert(isValidStringKey(t.titleKey), `${t.key} title must be an i18n key`);
  }
});

Deno.test("a report is permission-scoped: read_all widens it, nothing else does", () => {
  assertEquals(scopeFor(true), "workspace");
  assertEquals(scopeFor(false), "requester");
});

Deno.test("EVENT CATALOG LOCKSTEP — every S0.7 event is registered with its lane", () => {
  for (const t of ["job.enqueued", "job.succeeded", "job.failed", "job.cancelled",
                   "job.lease_expired", "report.requested", "report.rendered"]) {
    assert(isKnownEventType(t), `${t} missing from the catalog`);
  }
  // Dead-lettering, replay and sealing are AUDIT-lane: they are things an
  // auditor must be able to see, not merely things the system did.
  assertEquals(laneFor("job.dead_lettered"), "audit");
  assertEquals(laneFor("job.replayed"), "audit");
  assertEquals(laneFor("report.sealed"), "audit");
});

Deno.test("every job type in the contract is a registered type", () => {
  assertEquals(new Set(JOB_TYPES).size, JOB_TYPES.length);
  assert(JOB_TYPES.includes("report.generate"), "C2 runs on the job runtime, not inline");
});

Deno.test("the catalog has no duplicate event types", () => {
  const types = EVENT_CATALOG_V1.map((e) => e.type);
  assertEquals(new Set(types).size, types.length);
});
