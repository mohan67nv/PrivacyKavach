import { assertEquals } from "https://deno.land/std@0.192.0/testing/asserts.ts";
import { checkGrounding } from "../functions/_shared/hallucination_guard.ts";

// --- Well-grounded answers must NOT be flagged (false-positive check) ---

Deno.test("does not flag a compliance_state answer backed by a real snapshot", () => {
  const result = checkGrounding({
    intent: 'compliance_state',
    answer: 'Your current compliance score is 82/100, with 3 rules failing that need attention.',
    contextData: { latest_score: { score: 82 }, failing_rules: [{ rule_id: 'r1' }] },
    contextFetchFailed: false,
  });
  assertEquals(result.flagged, false);
});

Deno.test("does not flag a fully-compliant answer with zero failing rules (real data, not missing data)", () => {
  const result = checkGrounding({
    intent: 'compliance_state',
    answer: 'Your compliance score is 100/100. There are currently no failing rules on your account.',
    contextData: { latest_score: { score: 100 }, failing_rules: [] },
    contextFetchFailed: false,
  });
  assertEquals(result.flagged, false);
});

Deno.test("does not flag a rights answer with a real empty pending_requests array", () => {
  const result = checkGrounding({
    intent: 'rights',
    answer: 'You currently have no pending rights requests. All requests have been resolved.',
    contextData: { pending_requests: [] },
    contextFetchFailed: false,
  });
  assertEquals(result.flagged, false);
});

Deno.test("does not flag a data_location answer with a real empty vendor list", () => {
  const result = checkGrounding({
    intent: 'data_location',
    answer: 'No vendors are currently configured as processing personal data for your tenant.',
    contextData: { graph_findings: { results: [] } },
    contextFetchFailed: false,
  });
  assertEquals(result.flagged, false);
});

Deno.test("does not flag a guidance answer backed by real seeded obligations", () => {
  const result = checkGrounding({
    intent: 'guidance',
    answer: 'Section 8 requires reasonable security safeguards to protect personal data.',
    contextData: { obligations: [{ code: 'DPDP-S8-DATA-FIDUCIARY' }] },
    contextFetchFailed: false,
  });
  assertEquals(result.flagged, false);
});

Deno.test("does not flag a short answer even if context is sparse", () => {
  const result = checkGrounding({
    intent: 'compliance_state',
    answer: 'No data yet.',
    contextData: { latest_score: null, failing_rules: [] },
    contextFetchFailed: false,
  });
  assertEquals(result.flagged, false);
});

Deno.test("does not flag an empty answer", () => {
  const result = checkGrounding({
    intent: 'compliance_state',
    answer: '',
    contextData: { latest_score: null, failing_rules: [] },
    contextFetchFailed: false,
  });
  assertEquals(result.flagged, false);
});

// --- Genuine hallucination risk must be flagged ---

Deno.test("flags a confident compliance_state answer when no snapshot has ever been computed", () => {
  const result = checkGrounding({
    intent: 'compliance_state',
    answer: 'Your compliance score is currently strong, with most obligations well covered across your organization.',
    contextData: { latest_score: null, failing_rules: [] },
    contextFetchFailed: false,
  });
  assertEquals(result.flagged, true);
  assertEquals(result.reasons.includes('sparse_context_confident_answer'), true);
});

Deno.test("flags an unclassified-intent answer that doesn't ask for clarification", () => {
  const result = checkGrounding({
    intent: 'unknown',
    answer: 'Based on typical compliance practices, your organization is likely in reasonably good standing overall.',
    contextData: { message: 'Intent could not be classified. Need clarification.' },
    contextFetchFailed: false,
  });
  assertEquals(result.flagged, true);
});

Deno.test("flags any intent when the context fetch genuinely failed and the answer doesn't hedge", () => {
  const result = checkGrounding({
    intent: 'rights',
    answer: 'You have 2 pending erasure requests that are overdue for review.',
    contextData: { pending_requests: [] },
    contextFetchFailed: true,
  });
  assertEquals(result.flagged, true);
  assertEquals(result.reasons.includes('context_fetch_failed_no_hedge'), true);
});

Deno.test("does not flag a failed fetch if the answer honestly hedges", () => {
  const result = checkGrounding({
    intent: 'data_location',
    answer: "I couldn't retrieve that data right now due to a system error. Please try again shortly.",
    contextData: { graph_findings: null },
    contextFetchFailed: true,
  });
  assertEquals(result.flagged, false);
});

Deno.test("sparse-context flag requires a non-trivial answer length", () => {
  const result = checkGrounding({
    intent: 'compliance_state',
    answer: 'Looks fine.',
    contextData: { latest_score: null, failing_rules: [] },
    contextFetchFailed: false,
  });
  assertEquals(result.flagged, false);
});
