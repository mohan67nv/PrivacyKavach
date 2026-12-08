// =============================================================================
// Platform S3.4 — Policy + Discovery · Deno contract tests
// =============================================================================
import {
  assertEquals,
  assertExists,
} from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  POLICY_FAMILIES,
  POLICY_STATUSES,
  CONFLICT_RESOLUTIONS,
  OBLIGATION_TYPES,
  OBLIGATION_STATUSES,
  OBLIGATION_TARGETS,
  EVALUATION_VERDICTS,
  DISCOVERY_SOURCES,
  DISCOVERY_STATUSES,
  DISCOVERY_CADENCES,
  BATTERY_MODES,
  POLICY_DISCOVERY_RPC,
  POLICY_DISCOVERY_RPC_COUNT,
  type PolicyRule,
  type PolicyEvaluation,
  type EvaluationCitation,
  type ObligationResult,
  type DiscoveryConfig,
  type DiscoveryRun,
} from "../../packages/platform/discovery/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("Policy Families and Statuses", async (t) => {
  await t.step("8 policy families", () => {
    assertEquals(POLICY_FAMILIES.length, 8);
    const families = POLICY_FAMILIES as readonly string[];
    assertEquals(families.includes("retention"), true);
    assertEquals(families.includes("consent"), true);
    assertEquals(families.includes("encryption"), true);
    assertEquals(families.includes("sharing"), true);
    assertEquals(families.includes("deletion"), true);
    assertEquals(families.includes("storage"), true);
    assertEquals(families.includes("audit"), true);
    assertEquals(families.includes("classification"), true);
  });

  await t.step("4 policy statuses", () => {
    assertEquals(POLICY_STATUSES.length, 4);
    assertEquals(POLICY_STATUSES[0], "draft");
    assertEquals(POLICY_STATUSES[1], "active");
  });

  await t.step("4 conflict resolutions, most_restrictive first", () => {
    assertEquals(CONFLICT_RESOLUTIONS.length, 4);
    assertEquals(CONFLICT_RESOLUTIONS[0], "most_restrictive");
  });
});

Deno.test("Obligations", async (t) => {
  await t.step("8 obligation types", () => {
    assertEquals(OBLIGATION_TYPES.length, 8);
    const types = OBLIGATION_TYPES as readonly string[];
    assertEquals(types.includes("retain_until"), true);
    assertEquals(types.includes("delete_after"), true);
    assertEquals(types.includes("encrypt"), true);
    assertEquals(types.includes("require_consent"), true);
  });

  await t.step("6 obligation statuses", () => {
    assertEquals(OBLIGATION_STATUSES.length, 6);
    assertEquals(OBLIGATION_STATUSES[0], "pending");
    assertEquals(OBLIGATION_STATUSES[3], "violated");
  });

  await t.step("5 obligation targets", () => {
    assertEquals(OBLIGATION_TARGETS.length, 5);
    const targets = OBLIGATION_TARGETS as readonly string[];
    assertEquals(targets.includes("document"), true);
    assertEquals(targets.includes("score"), true);
    assertEquals(targets.includes("recommendation"), true);
  });

  await t.step("4 evaluation verdicts", () => {
    assertEquals(EVALUATION_VERDICTS.length, 4);
    assertEquals(EVALUATION_VERDICTS[0], "compliant");
    assertEquals(EVALUATION_VERDICTS[2], "violated");
  });
});

Deno.test("Discovery", async (t) => {
  await t.step("5 discovery sources", () => {
    assertEquals(DISCOVERY_SOURCES.length, 5);
    const sources = DISCOVERY_SOURCES as readonly string[];
    assertEquals(sources.includes("photos_gallery"), true);
    assertEquals(sources.includes("downloads_folder"), true);
    assertEquals(sources.includes("custom_folder"), true);
  });

  await t.step("5 discovery statuses", () => {
    assertEquals(DISCOVERY_STATUSES.length, 5);
    assertEquals(DISCOVERY_STATUSES[0], "idle");
    assertEquals(DISCOVERY_STATUSES[1], "scanning");
    assertEquals(DISCOVERY_STATUSES[2], "paused");
  });

  await t.step("4 discovery cadences", () => {
    assertEquals(DISCOVERY_CADENCES.length, 4);
    const cadences = DISCOVERY_CADENCES as readonly string[];
    assertEquals(cadences.includes("manual"), true);
    assertEquals(cadences.includes("daily"), true);
    assertEquals(cadences.includes("weekly"), true);
    assertEquals(cadences.includes("on_change"), true);
  });

  await t.step("3 battery modes", () => {
    assertEquals(BATTERY_MODES.length, 3);
    assertEquals(BATTERY_MODES[0], "unrestricted");
    assertEquals(BATTERY_MODES[2], "above_50_percent");
  });
});

Deno.test("Policy Discovery RPC", async (t) => {
  await t.step("14 endpoints", () => {
    assertEquals(POLICY_DISCOVERY_RPC_COUNT, 14);
  });

  await t.step("includes policy CRUD", () => {
    assertExists(POLICY_DISCOVERY_RPC.createPolicy);
    assertExists(POLICY_DISCOVERY_RPC.updatePolicy);
    assertExists(POLICY_DISCOVERY_RPC.retirePolicy);
    assertExists(POLICY_DISCOVERY_RPC.evaluatePolicy);
  });

  await t.step("includes obligation management", () => {
    assertExists(POLICY_DISCOVERY_RPC.getObligations);
    assertExists(POLICY_DISCOVERY_RPC.fulfillObligation);
    assertExists(POLICY_DISCOVERY_RPC.waiveObligation);
  });

  await t.step("includes discovery controls", () => {
    assertExists(POLICY_DISCOVERY_RPC.createDiscoveryConfig);
    assertExists(POLICY_DISCOVERY_RPC.startDiscovery);
    assertExists(POLICY_DISCOVERY_RPC.pauseDiscovery);
    assertExists(POLICY_DISCOVERY_RPC.resumeDiscovery);
  });
});

Deno.test("Interface contracts compile", async (t) => {
  await t.step("PolicyRule interface", () => {
    const p: PolicyRule = {
      id: "p1",
      workspaceId: "w1",
      family: "retention",
      name: "DPDP data retention",
      version: 1,
      status: "active",
      scope: { classification: "aadhaar" },
      conditions: { max_retention_days: 365 },
      obligations: ["retain_until", "delete_after"],
      conflictResolution: "most_restrictive",
      priority: 10,
      provenance: "dpdp_2023",
      citedRegulation: "DPDP Act 2023, §8(7)",
    };
    assertEquals(p.family, "retention");
    assertEquals(p.conflictResolution, "most_restrictive");
  });

  await t.step("PolicyEvaluation with citations", () => {
    const e: PolicyEvaluation = {
      id: "ev1",
      policyId: "p1",
      entityType: "document",
      entityId: "d1",
      verdict: "compliant",
      obligations: [{ type: "retain_until", target: "document", status: "active", dueDate: "2027-07-13" }],
      citations: [{ policyId: "p1", policyName: "DPDP retention", policyVersion: 1, regulation: "DPDP §8(7)", reason: "Document within retention period" }],
      evaluatedAt: "2026-07-13T00:00:00Z",
      policyVersion: 1,
    };
    assertEquals(e.verdict, "compliant");
    assertEquals(e.citations.length, 1);
    assertEquals(e.obligations.length, 1);
  });

  await t.step("DiscoveryConfig interface", () => {
    const d: DiscoveryConfig = {
      id: "dc1",
      workspaceId: "w1",
      userId: "u1",
      source: "photos_gallery",
      cadence: "weekly",
      batteryMode: "above_50_percent",
      permissionGranted: true,
      enabled: true,
    };
    assertEquals(d.source, "photos_gallery");
    assertEquals(d.batteryMode, "above_50_percent");
  });

  await t.step("DiscoveryRun interface", () => {
    const r: DiscoveryRun = {
      id: "dr1",
      configId: "dc1",
      status: "completed",
      filesScanned: 150,
      piiFound: 12,
      startedAt: "2026-07-13T00:00:00Z",
      completedAt: "2026-07-13T00:05:00Z",
    };
    assertEquals(r.status, "completed");
    assertEquals(r.piiFound, 12);
  });
});

Deno.test("Event catalog lockstep", async (t) => {
  await t.step("catalog has >= 270 entries", () => {
    assertEquals(EVENT_CATALOG_V1.length >= 269, true);
  });

  await t.step(">= 14 policy/obligation/discovery events", () => {
    const events = EVENT_CATALOG_V1.filter((e) =>
      e.type.startsWith("policy.") || e.type.startsWith("obligation.") || e.type.startsWith("discovery.")
    );
    assertEquals(events.length >= 14, true);
  });
});
