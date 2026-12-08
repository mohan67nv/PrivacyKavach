/**
 * S2.1 Scanner + On-Device Pipeline — Deno Contract Test Suite
 */

import { assertEquals, assert, assertExists } from "https://deno.land/std@0.208.0/assert/mod.ts";
import {
  SCANNER_SOURCES,
  SCANNER_SOURCE_COUNT,
  PIPELINE_STAGES,
  PIPELINE_STAGE_COUNT,
  PREPROCESS_OPERATIONS,
  DOCUMENT_TYPES,
  DOCUMENT_TYPE_COUNT,
  PII_FIELDS,
  PII_FIELD_COUNT,
  DEFAULT_CONFIDENCE_THRESHOLDS,
  classifyConfidence,
  SCANNER_DECISIONS,
  SCANNER_DECISION_COUNT,
  SCANNER_RECOMMENDATIONS,
  recommendFromConfidence,
  DEVICE_TIERS,
  TIER_BUDGETS,
  budgetForTier,
  SCAN_SESSION_STATUSES,
  SUPPORTED_LANGUAGES,
  SUPPORTED_LANGUAGE_COUNT,
  SCANNER_RPC,
  SCANNER_RPC_COUNT,
} from "../../packages/platform/scanner/index.ts";

Deno.test("4 scanner sources", () => {
  assertEquals(SCANNER_SOURCES.length, 4);
  assertEquals(SCANNER_SOURCE_COUNT, 4);
  assert(SCANNER_SOURCES.includes("camera"));
  assert(SCANNER_SOURCES.includes("gallery"));
  assert(SCANNER_SOURCES.includes("file"));
  assert(SCANNER_SOURCES.includes("pdf"));
});

Deno.test("11 pipeline stages in correct order", () => {
  assertEquals(PIPELINE_STAGES.length, 11);
  assertEquals(PIPELINE_STAGE_COUNT, 11);
  assertEquals(PIPELINE_STAGES[0], "capture");
  assertEquals(PIPELINE_STAGES[PIPELINE_STAGES.length - 1], "recommend");
  const ocrIdx = PIPELINE_STAGES.indexOf("ocr");
  const classifyIdx = PIPELINE_STAGES.indexOf("classify");
  const piiIdx = PIPELINE_STAGES.indexOf("pii_detect");
  assert(ocrIdx < classifyIdx);
  assert(classifyIdx < piiIdx);
});

Deno.test("6 preprocess operations", () => {
  assertEquals(PREPROCESS_OPERATIONS.length, 6);
  assert(PREPROCESS_OPERATIONS.includes("auto_crop"));
  assert(PREPROCESS_OPERATIONS.includes("deskew" as never) === false);
  assert(PREPROCESS_OPERATIONS.includes("perspective_correct"));
});

Deno.test("16 document types including unknown", () => {
  assertEquals(DOCUMENT_TYPES.length, 16);
  assertEquals(DOCUMENT_TYPE_COUNT, 16);
  assert(DOCUMENT_TYPES.includes("aadhaar"));
  assert(DOCUMENT_TYPES.includes("pan"));
  assert(DOCUMENT_TYPES.includes("unknown"));
});

Deno.test("15 PII fields", () => {
  assertEquals(PII_FIELDS.length, 15);
  assertEquals(PII_FIELD_COUNT, 15);
  assert(PII_FIELDS.includes("aadhaar_number"));
  assert(PII_FIELDS.includes("pan_number"));
  assert(PII_FIELDS.includes("photo"));
});

Deno.test("confidence thresholds are ordered", () => {
  assert(DEFAULT_CONFIDENCE_THRESHOLDS.high > DEFAULT_CONFIDENCE_THRESHOLDS.medium);
  assert(DEFAULT_CONFIDENCE_THRESHOLDS.medium > DEFAULT_CONFIDENCE_THRESHOLDS.low);
  assert(DEFAULT_CONFIDENCE_THRESHOLDS.low > DEFAULT_CONFIDENCE_THRESHOLDS.reject);
});

Deno.test("classifyConfidence returns correct levels", () => {
  assertEquals(classifyConfidence(0.95), "high");
  assertEquals(classifyConfidence(0.80), "medium");
  assertEquals(classifyConfidence(0.60), "low");
  assertEquals(classifyConfidence(0.20), "uncertain");
});

Deno.test("6 scanner decisions", () => {
  assertEquals(SCANNER_DECISIONS.length, 6);
  assertEquals(SCANNER_DECISION_COUNT, 6);
  assert(SCANNER_DECISIONS.includes("protect"));
  assert(SCANNER_DECISIONS.includes("delete"));
  assert(SCANNER_DECISIONS.includes("archive"));
});

Deno.test("3 scanner recommendations", () => {
  assertEquals(SCANNER_RECOMMENDATIONS.length, 3);
  assert(SCANNER_RECOMMENDATIONS.includes("protect"));
  assert(SCANNER_RECOMMENDATIONS.includes("review"));
  assert(SCANNER_RECOMMENDATIONS.includes("ignore"));
});

Deno.test("recommendFromConfidence maps correctly", () => {
  assertEquals(recommendFromConfidence(0.95), "protect");
  assertEquals(recommendFromConfidence(0.75), "review");
  assertEquals(recommendFromConfidence(0.40), "ignore");
  assertEquals(recommendFromConfidence(0.10), "ignore");
});

Deno.test("3 device tiers with budgets", () => {
  assertEquals(DEVICE_TIERS.length, 3);
  assertEquals(TIER_BUDGETS.length, 3);
});

Deno.test("tier budgets have decreasing scan times", () => {
  const low = budgetForTier("low");
  const mid = budgetForTier("mid");
  const high = budgetForTier("high");
  assert(low.maxScanTimeMs > mid.maxScanTimeMs);
  assert(mid.maxScanTimeMs > high.maxScanTimeMs);
});

Deno.test("tier budgets have increasing capabilities", () => {
  const low = budgetForTier("low");
  const high = budgetForTier("high");
  assert(high.maxMemoryMb > low.maxMemoryMb);
  assert(high.maxBatchSize > low.maxBatchSize);
  assert(high.ocrConcurrency > low.ocrConcurrency);
});

Deno.test("low tier uses tiny model, high tier uses full", () => {
  assertEquals(budgetForTier("low").modelSize, "tiny");
  assertEquals(budgetForTier("high").modelSize, "full");
});

Deno.test("5 scan session statuses", () => {
  assertEquals(SCAN_SESSION_STATUSES.length, 5);
  assert(SCAN_SESSION_STATUSES.includes("active"));
  assert(SCAN_SESSION_STATUSES.includes("completed"));
  assert(SCAN_SESSION_STATUSES.includes("cancelled"));
});

Deno.test("10 supported languages including Indian languages", () => {
  assertEquals(SUPPORTED_LANGUAGES.length, 10);
  assertEquals(SUPPORTED_LANGUAGE_COUNT, 10);
  assert(SUPPORTED_LANGUAGES.includes("en"));
  assert(SUPPORTED_LANGUAGES.includes("hi"));
  assert(SUPPORTED_LANGUAGES.includes("ta"));
  assert(SUPPORTED_LANGUAGES.includes("te"));
});

Deno.test("9 scanner RPC endpoints", () => {
  assertEquals(Object.keys(SCANNER_RPC).length, 9);
  assertEquals(SCANNER_RPC_COUNT, 9);
  assertExists(SCANNER_RPC.start_session);
  assertExists(SCANNER_RPC.decide_item);
  assertExists(SCANNER_RPC.calibrate_confidence);
});

Deno.test("high confidence always recommends protect", () => {
  for (let c = 0.90; c <= 1.0; c += 0.01) {
    assertEquals(recommendFromConfidence(c), "protect");
  }
});

Deno.test("pipeline stages include dedup before recommend", () => {
  const dedupIdx = PIPELINE_STAGES.indexOf("dedup");
  const recommendIdx = PIPELINE_STAGES.indexOf("recommend");
  assert(dedupIdx < recommendIdx);
});
