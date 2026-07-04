import { assertEquals, assert } from "https://deno.land/std@0.192.0/testing/asserts.ts";
import {
  parseModelResponse,
  classifyIntent,
  SAFE_AUTO_HANDLE_INTENTS,
  RIGHTS_INTENTS,
  CONFIDENCE_THRESHOLD,
} from "../functions/_shared/intent_classifier.ts";

// --- parseModelResponse: the deterministic, network-free logic ---

Deno.test("parses a well-formed classification response", () => {
  const result = parseModelResponse('{"intent": "erasure", "confidence": 0.92}');
  assertEquals(result, { intent: "erasure", confidence: 0.92 });
});

Deno.test("strips a markdown code fence around the JSON", () => {
  const result = parseModelResponse('```json\n{"intent": "access", "confidence": 0.8}\n```');
  assertEquals(result, { intent: "access", confidence: 0.8 });
});

Deno.test("rejects an intent outside the fixed taxonomy", () => {
  const result = parseModelResponse('{"intent": "delete_everything_now", "confidence": 0.99}');
  assertEquals(result, null);
});

Deno.test("rejects a confidence value outside [0, 1]", () => {
  assertEquals(parseModelResponse('{"intent": "faq", "confidence": 1.5}'), null);
  assertEquals(parseModelResponse('{"intent": "faq", "confidence": -0.1}'), null);
});

Deno.test("rejects a non-numeric confidence", () => {
  const result = parseModelResponse('{"intent": "faq", "confidence": "high"}');
  assertEquals(result, null);
});

Deno.test("rejects unparseable garbage rather than throwing", () => {
  const result = parseModelResponse("the model said something conversational instead of JSON");
  assertEquals(result, null);
});

// --- classifyIntent: the safe-failure-mode contract ---
//
// This environment has no COHERE_API_KEY/DEEPSEEK_API_KEY configured (and
// even where it is, a real network call to a live LLM provider isn't
// something to depend on for a deterministic test) -- so this exercises
// the exact "no providers configured" path for real, which is itself the
// most safety-critical behavior: intent classification must NEVER throw
// or silently guess when the LLM path is entirely unavailable.

Deno.test("classifyIntent falls back to unknown/0 confidence when no provider is configured", async () => {
  const result = await classifyIntent("Please delete all my data");
  assertEquals(result.intent, "unknown");
  assertEquals(result.confidence, 0);
  assert(result.fallback_reason);
});

// --- Taxonomy invariants -- the core safety property this whole module exists for ---

Deno.test("SAFE_AUTO_HANDLE_INTENTS never overlaps RIGHTS_INTENTS", () => {
  for (const intent of SAFE_AUTO_HANDLE_INTENTS) {
    assert(!RIGHTS_INTENTS.includes(intent), `${intent} must not be both safe-auto-handle and a rights intent`);
  }
});

Deno.test("RIGHTS_INTENTS is exactly erasure/access/correction", () => {
  assertEquals([...RIGHTS_INTENTS].sort(), ["access", "correction", "erasure"]);
});

Deno.test("confidence threshold is a sane probability", () => {
  assert(CONFIDENCE_THRESHOLD > 0 && CONFIDENCE_THRESHOLD < 1);
});
