// =============================================================================
// Platform S3.2 — Copilot + Insights · Deno contract tests
// =============================================================================
import {
  assertEquals,
  assertExists,
} from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  COPILOT_SCOPES,
  COPILOT_ROLES,
  CITATION_TYPES,
  COPILOT_RESPONSE_STATUSES,
  ABSTENTION_REASONS,
  INSIGHT_TYPES,
  INSIGHT_ACTIONS,
  INSIGHT_PRIORITIES,
  INSIGHT_STATUSES,
  EVAL_METRICS,
  EVAL_VERDICTS,
  COPILOT_RPC,
  COPILOT_RPC_COUNT,
  type CopilotQuery,
  type CopilotResponse,
  type Citation,
  type Insight,
  type EvalRun,
  type EvalThreshold,
} from "../../packages/platform/copilot/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("Copilot Scopes and Roles", async (t) => {
  await t.step("6 copilot scopes", () => {
    assertEquals(COPILOT_SCOPES.length, 6);
  });

  await t.step("includes workspace, document, consent, score", () => {
    const scopes = COPILOT_SCOPES as readonly string[];
    assertEquals(scopes.includes("workspace"), true);
    assertEquals(scopes.includes("document"), true);
    assertEquals(scopes.includes("consent"), true);
    assertEquals(scopes.includes("score"), true);
  });

  await t.step("3 roles: user, assistant, system", () => {
    assertEquals(COPILOT_ROLES.length, 3);
    assertEquals(COPILOT_ROLES[0], "user");
    assertEquals(COPILOT_ROLES[1], "assistant");
    assertEquals(COPILOT_ROLES[2], "system");
  });
});

Deno.test("Citations and Responses", async (t) => {
  await t.step("6 citation types", () => {
    assertEquals(CITATION_TYPES.length, 6);
    const types = CITATION_TYPES as readonly string[];
    assertEquals(types.includes("document"), true);
    assertEquals(types.includes("event"), true);
    assertEquals(types.includes("policy"), true);
    assertEquals(types.includes("kg_node"), true);
  });

  await t.step("4 response statuses", () => {
    assertEquals(COPILOT_RESPONSE_STATUSES.length, 4);
    assertEquals(COPILOT_RESPONSE_STATUSES[0], "answered");
    assertEquals(COPILOT_RESPONSE_STATUSES[1], "abstained");
  });

  await t.step("6 abstention reasons", () => {
    assertEquals(ABSTENTION_REASONS.length, 6);
    const reasons = ABSTENTION_REASONS as readonly string[];
    assertEquals(reasons.includes("insufficient_context"), true);
    assertEquals(reasons.includes("low_confidence"), true);
    assertEquals(reasons.includes("guardrail_blocked"), true);
  });
});

Deno.test("Insights", async (t) => {
  await t.step("8 insight types", () => {
    assertEquals(INSIGHT_TYPES.length, 8);
    const types = INSIGHT_TYPES as readonly string[];
    assertEquals(types.includes("risk_detected"), true);
    assertEquals(types.includes("recommendation"), true);
    assertEquals(types.includes("compliance_gap"), true);
    assertEquals(types.includes("anomaly"), true);
  });

  await t.step("3 insight actions: fix, ignore, learn_more", () => {
    assertEquals(INSIGHT_ACTIONS.length, 3);
    assertEquals(INSIGHT_ACTIONS[0], "fix");
    assertEquals(INSIGHT_ACTIONS[1], "ignore");
    assertEquals(INSIGHT_ACTIONS[2], "learn_more");
  });

  await t.step("4 insight priorities", () => {
    assertEquals(INSIGHT_PRIORITIES.length, 4);
    assertEquals(INSIGHT_PRIORITIES[0], "critical");
    assertEquals(INSIGHT_PRIORITIES[3], "low");
  });

  await t.step("5 insight statuses", () => {
    assertEquals(INSIGHT_STATUSES.length, 5);
    assertEquals(INSIGHT_STATUSES[0], "active");
    assertEquals(INSIGHT_STATUSES[4], "expired");
  });
});

Deno.test("Eval Harness", async (t) => {
  await t.step("6 eval metrics", () => {
    assertEquals(EVAL_METRICS.length, 6);
    const metrics = EVAL_METRICS as readonly string[];
    assertEquals(metrics.includes("accuracy"), true);
    assertEquals(metrics.includes("citation_recall"), true);
    assertEquals(metrics.includes("hallucination_rate"), true);
    assertEquals(metrics.includes("cost_per_query"), true);
  });

  await t.step("3 eval verdicts: pass, fail, degraded", () => {
    assertEquals(EVAL_VERDICTS.length, 3);
    assertEquals(EVAL_VERDICTS[0], "pass");
    assertEquals(EVAL_VERDICTS[1], "fail");
    assertEquals(EVAL_VERDICTS[2], "degraded");
  });
});

Deno.test("Copilot RPC", async (t) => {
  await t.step("12 endpoints", () => {
    assertEquals(COPILOT_RPC_COUNT, 12);
  });

  await t.step("includes query and conversation management", () => {
    assertExists(COPILOT_RPC.query);
    assertExists(COPILOT_RPC.getConversation);
    assertExists(COPILOT_RPC.listConversations);
    assertExists(COPILOT_RPC.deleteConversation);
  });

  await t.step("includes insight operations", () => {
    assertExists(COPILOT_RPC.getInsights);
    assertExists(COPILOT_RPC.acknowledgeInsight);
    assertExists(COPILOT_RPC.actOnInsight);
    assertExists(COPILOT_RPC.dismissInsight);
  });

  await t.step("includes eval operations", () => {
    assertExists(COPILOT_RPC.runEval);
    assertExists(COPILOT_RPC.getEvalResults);
    assertExists(COPILOT_RPC.getEvalThresholds);
    assertExists(COPILOT_RPC.updateEvalThresholds);
  });
});

Deno.test("Interface contracts compile", async (t) => {
  await t.step("CopilotQuery interface", () => {
    const q: CopilotQuery = {
      workspaceId: "w1",
      userId: "u1",
      scope: "document",
      scopeEntityId: "d1",
      question: "Why was this document classified as PAN?",
    };
    assertEquals(q.scope, "document");
  });

  await t.step("CopilotResponse interface", () => {
    const r: CopilotResponse = {
      conversationId: "c1",
      messageId: "m1",
      status: "answered",
      content: "The document was classified as PAN because...",
      citations: [{ type: "document", entityId: "d1", snippet: "PAN: ABCDE1234F", confidence: 0.95 }],
      confidence: 0.92,
      costUnits: 0.5,
      latencyMs: 230,
      modelKey: "classify-explain",
      modelVersion: "v2",
    };
    assertEquals(r.status, "answered");
    assertEquals(r.citations.length, 1);
  });

  await t.step("CopilotResponse with abstention", () => {
    const r: CopilotResponse = {
      conversationId: "c1",
      messageId: "m2",
      status: "abstained",
      content: "",
      citations: [],
      confidence: 0.0,
      abstentionReason: "insufficient_context",
      costUnits: 0.1,
      latencyMs: 50,
      modelKey: "copilot",
      modelVersion: "v1",
    };
    assertEquals(r.status, "abstained");
    assertEquals(r.abstentionReason, "insufficient_context");
  });

  await t.step("Insight interface", () => {
    const i: Insight = {
      id: "i1",
      workspaceId: "w1",
      type: "risk_detected",
      title: "Unencrypted PII found",
      explanation: "3 documents contain PII without E2EE protection",
      citations: [{ type: "document", entityId: "d1", snippet: "PAN visible", confidence: 0.98 }],
      priority: "high",
      status: "active",
      createdAt: "2026-07-13T00:00:00Z",
    };
    assertEquals(i.type, "risk_detected");
    assertEquals(i.priority, "high");
  });

  await t.step("EvalRun interface", () => {
    const e: EvalRun = {
      id: "e1",
      modelKey: "copilot",
      modelVersion: "v2",
      datasetId: "copilot-qa-v1",
      metrics: {
        accuracy: 0.92,
        citation_recall: 0.88,
        abstention_rate: 0.05,
        hallucination_rate: 0.02,
        latency_p95: 450,
        cost_per_query: 0.003,
      },
      verdict: "pass",
      thresholds: {
        accuracy: 0.85,
        citation_recall: 0.80,
        abstention_rate: 0.15,
        hallucination_rate: 0.05,
        latency_p95: 1000,
        cost_per_query: 0.01,
      },
      startedAt: "2026-07-13T00:00:00Z",
      completedAt: "2026-07-13T00:05:00Z",
    };
    assertEquals(e.verdict, "pass");
    assertEquals(e.metrics.accuracy, 0.92);
  });

  await t.step("EvalThreshold interface", () => {
    const t2: EvalThreshold = {
      metric: "hallucination_rate",
      minValue: 0,
      maxValue: 0.05,
    };
    assertEquals(t2.metric, "hallucination_rate");
  });
});

Deno.test("Event catalog lockstep", async (t) => {
  await t.step("catalog has >= 246 entries", () => {
    assertEquals(EVENT_CATALOG_V1.length >= 246, true);
  });

  await t.step(">= 14 copilot/insight/eval events", () => {
    const events = EVENT_CATALOG_V1.filter((e) =>
      e.type.startsWith("copilot.") || e.type.startsWith("insight.") || e.type.startsWith("eval.")
    );
    assertEquals(events.length >= 14, true);
  });
});
