// =============================================================================
// Platform S3.1 — AI Gateway + Knowledge Graph · Deno contract tests
// =============================================================================
import {
  assertEquals,
  assertExists,
} from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  GUARDRAIL_TYPES,
  GUARDRAIL_VERDICTS,
  CALIBRATION_DIMENSIONS,
  CACHE_STRATEGIES,
  COST_METRICS,
  DELETION_ATTESTATION_STATUSES,
  KG_NODE_TYPES,
  KG_EDGE_TYPES,
  KG_SENSITIVE_EDGES,
  GATEWAY_RPC,
  GATEWAY_RPC_COUNT,
  type GuardrailType,
  type GatewayRequest,
  type GatewayResponse,
  type GuardrailResult,
  type CalibrationProfile,
  type CostBudget,
  type KGNode,
  type KGEdge,
} from "../../packages/platform/gateway/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("Guardrails", async (t) => {
  await t.step("6 guardrail types", () => {
    assertEquals(GUARDRAIL_TYPES.length, 6);
  });

  await t.step("includes injection, hallucination, pii_leak", () => {
    const types = GUARDRAIL_TYPES as readonly string[];
    assertEquals(types.includes("injection_detection"), true);
    assertEquals(types.includes("hallucination_flag"), true);
    assertEquals(types.includes("pii_leak_prevention"), true);
    assertEquals(types.includes("purpose_scope_check"), true);
  });

  await t.step("3 verdicts: pass, warn, block", () => {
    assertEquals(GUARDRAIL_VERDICTS.length, 3);
    assertEquals(GUARDRAIL_VERDICTS[0], "pass");
    assertEquals(GUARDRAIL_VERDICTS[2], "block");
  });
});

Deno.test("Calibration", async (t) => {
  await t.step("4 calibration dimensions", () => {
    assertEquals(CALIBRATION_DIMENSIONS.length, 4);
  });

  await t.step("includes language, document_class, device_tier", () => {
    const dims = CALIBRATION_DIMENSIONS as readonly string[];
    assertEquals(dims.includes("language"), true);
    assertEquals(dims.includes("document_class"), true);
    assertEquals(dims.includes("device_tier"), true);
    assertEquals(dims.includes("model_version"), true);
  });
});

Deno.test("Cache and Cost", async (t) => {
  await t.step("3 cache strategies", () => {
    assertEquals(CACHE_STRATEGIES.length, 3);
  });

  await t.step("3 cost metrics", () => {
    assertEquals(COST_METRICS.length, 3);
    const metrics = COST_METRICS as readonly string[];
    assertEquals(metrics.includes("inference_count"), true);
    assertEquals(metrics.includes("token_count"), true);
    assertEquals(metrics.includes("compute_seconds"), true);
  });
});

Deno.test("Deletion Attestation", async (t) => {
  await t.step("4 statuses", () => {
    assertEquals(DELETION_ATTESTATION_STATUSES.length, 4);
  });

  await t.step("pending first, expired last", () => {
    assertEquals(DELETION_ATTESTATION_STATUSES[0], "pending");
    assertEquals(DELETION_ATTESTATION_STATUSES[3], "expired");
  });
});

Deno.test("Knowledge Graph", async (t) => {
  await t.step("6 node types", () => {
    assertEquals(KG_NODE_TYPES.length, 6);
  });

  await t.step("includes person, document, consent, purpose", () => {
    const types = KG_NODE_TYPES as readonly string[];
    assertEquals(types.includes("person"), true);
    assertEquals(types.includes("document"), true);
    assertEquals(types.includes("consent"), true);
    assertEquals(types.includes("purpose"), true);
  });

  await t.step("8 edge types", () => {
    assertEquals(KG_EDGE_TYPES.length, 8);
  });

  await t.step("includes owns, shared_with, consented_to", () => {
    const edges = KG_EDGE_TYPES as readonly string[];
    assertEquals(edges.includes("owns"), true);
    assertEquals(edges.includes("shared_with"), true);
    assertEquals(edges.includes("consented_to"), true);
    assertEquals(edges.includes("requested_by"), true);
  });

  await t.step("2 sensitive edges", () => {
    assertEquals(KG_SENSITIVE_EDGES.length, 2);
    const sensitive = KG_SENSITIVE_EDGES as readonly string[];
    assertEquals(sensitive.includes("consented_to"), true);
    assertEquals(sensitive.includes("shared_with"), true);
  });
});

Deno.test("Gateway RPC", async (t) => {
  await t.step("12 endpoints", () => {
    assertEquals(GATEWAY_RPC_COUNT, 12);
  });

  await t.step("includes routing and guardrails", () => {
    assertExists(GATEWAY_RPC.routeTask);
    assertExists(GATEWAY_RPC.checkGuardrails);
    assertExists(GATEWAY_RPC.getCalibratedConfidence);
  });

  await t.step("includes cost and cache", () => {
    assertExists(GATEWAY_RPC.getCostBudget);
    assertExists(GATEWAY_RPC.updateCostBudget);
    assertExists(GATEWAY_RPC.getCacheEntry);
  });

  await t.step("includes deletion attestation", () => {
    assertExists(GATEWAY_RPC.attestDeletion);
  });

  await t.step("includes KG operations", () => {
    assertExists(GATEWAY_RPC.queryKG);
    assertExists(GATEWAY_RPC.rebuildKG);
    assertExists(GATEWAY_RPC.getKGNode);
    assertExists(GATEWAY_RPC.getKGEdges);
    assertExists(GATEWAY_RPC.checkSensitiveEdge);
  });
});

Deno.test("Interface contracts compile", async (t) => {
  await t.step("GatewayRequest interface", () => {
    const req: GatewayRequest = {
      workspaceId: "w1",
      requesterId: "u1",
      task: "classify",
      inputHash: "sha256_abc",
      purposeId: "p1",
      language: "hi",
      deviceClass: "mid",
    };
    assertEquals(req.task, "classify");
  });

  await t.step("GatewayResponse interface", () => {
    const resp: GatewayResponse = {
      requestId: "r1",
      execution: "on_device",
      modelKey: "classify",
      modelVersion: "v2",
      calibratedConfidence: 0.92,
      rawConfidence: 0.88,
      guardrails: [{ type: "pii_leak_prevention", verdict: "pass" }],
      cached: false,
      costUnits: 0,
      latencyMs: 45,
    };
    assertEquals(resp.execution, "on_device");
    assertEquals(resp.cached, false);
  });

  await t.step("CalibrationProfile interface", () => {
    const p: CalibrationProfile = {
      id: "cp1",
      modelKey: "ocr",
      dimension: "language",
      dimensionValue: "hi",
      paramA: 1.2,
      paramB: -0.1,
      sampleCount: 5000,
      lastCalibrated: "2026-07-13T00:00:00Z",
    };
    assertEquals(p.dimension, "language");
  });

  await t.step("CostBudget interface", () => {
    const b: CostBudget = {
      workspaceId: "w1",
      metric: "inference_count",
      budgetLimit: 1000,
      currentUsage: 450,
      periodStart: "2026-07-01",
      periodEnd: "2026-07-31",
    };
    assertEquals(b.currentUsage, 450);
  });

  await t.step("KGNode interface", () => {
    const n: KGNode = {
      id: "n1",
      workspaceId: "w1",
      type: "document",
      entityId: "d1",
      properties: { classification: "pan" },
      projectedFromEvent: "document.classified",
    };
    assertEquals(n.type, "document");
  });

  await t.step("KGEdge interface", () => {
    const e: KGEdge = {
      id: "e1",
      workspaceId: "w1",
      type: "consented_to",
      sourceNodeId: "n1",
      targetNodeId: "n2",
      sensitive: true,
      projectedFromEvent: "consent.granted",
    };
    assertEquals(e.sensitive, true);
  });
});

Deno.test("Event catalog lockstep", async (t) => {
  await t.step("catalog has >= 232 entries", () => {
    assertEquals(EVENT_CATALOG_V1.length >= 232, true);
  });

  await t.step(">= 12 gateway/kg events", () => {
    const events = EVENT_CATALOG_V1.filter((e) =>
      e.type.startsWith("gateway.") || e.type.startsWith("kg.")
    );
    assertEquals(events.length >= 12, true);
  });
});
