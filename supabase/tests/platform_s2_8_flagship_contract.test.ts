// =============================================================================
// Platform S2.8 — Flagship Journey + M2 · Deno contract tests
// =============================================================================
import {
  assertEquals,
  assertExists,
} from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  D0_JOURNEY_STEPS,
  D0_JOURNEY_STEP_COUNT,
  M2_DEMO_STEPS,
  M2_DEMO_STEP_COUNT,
  QUALITY_GATES,
  QUALITY_GATE_COUNT,
  CONNECTIVITY_STATES,
  PHASE2_SPRINTS,
  STEP_TO_SPRINT,
  FLAGSHIP_RPC,
  FLAGSHIP_RPC_COUNT,
  type D0JourneyStep,
  type M2DemoStep,
  type QualityGate,
  type JourneyStepResult,
  type M2Verdict,
} from "../../packages/platform/flagship/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("D0 Journey Steps", async (t) => {
  await t.step("10 journey steps", () => {
    assertEquals(D0_JOURNEY_STEP_COUNT, 10);
    assertEquals(D0_JOURNEY_STEPS.length, 10);
  });

  await t.step("invite_client first, download_report last", () => {
    assertEquals(D0_JOURNEY_STEPS[0], "invite_client");
    assertEquals(D0_JOURNEY_STEPS[9], "download_report");
  });

  await t.step("includes all core steps", () => {
    const steps = D0_JOURNEY_STEPS as readonly string[];
    for (const expected of [
      "create_document_request", "scan_or_upload_document",
      "classify_document", "establish_consent",
      "vault_document", "generate_report",
    ]) {
      assertEquals(steps.includes(expected), true, `missing ${expected}`);
    }
  });

  await t.step("every step maps to a sprint", () => {
    for (const step of D0_JOURNEY_STEPS) {
      assertExists(STEP_TO_SPRINT[step], `${step} has no sprint mapping`);
    }
  });
});

Deno.test("M2 Demo Steps", async (t) => {
  await t.step("12 demo steps", () => {
    assertEquals(M2_DEMO_STEP_COUNT, 12);
    assertEquals(M2_DEMO_STEPS.length, 12);
  });

  await t.step("ca_signs_in first, offline_resilience last", () => {
    assertEquals(M2_DEMO_STEPS[0], "ca_signs_in");
    assertEquals(M2_DEMO_STEPS[11], "offline_resilience");
  });

  await t.step("includes key demo steps", () => {
    const steps = M2_DEMO_STEPS as readonly string[];
    assertEquals(steps.includes("ca_creates_request"), true);
    assertEquals(steps.includes("client_scans_document"), true);
    assertEquals(steps.includes("client_grants_consent"), true);
    assertEquals(steps.includes("ca_downloads_report"), true);
  });
});

Deno.test("Quality Gates", async (t) => {
  await t.step("8 quality gates", () => {
    assertEquals(QUALITY_GATE_COUNT, 8);
    assertEquals(QUALITY_GATES.length, 8);
  });

  await t.step("includes all required gates", () => {
    const gates = QUALITY_GATES as readonly string[];
    for (const expected of [
      "no_dead_actions", "wcag_aa_contrast",
      "security_rls_all_tables", "privacy_d15_no_pii_in_events",
      "offline_read_works", "reconnect_replays",
      "report_permission_scoped",
    ]) {
      assertEquals(gates.includes(expected), true, `missing ${expected}`);
    }
  });
});

Deno.test("Connectivity and Phase 2 Sprints", async (t) => {
  await t.step("3 connectivity states", () => {
    assertEquals(CONNECTIVITY_STATES.length, 3);
  });

  await t.step("online, offline, reconnecting", () => {
    assertEquals(CONNECTIVITY_STATES[0], "online");
    assertEquals(CONNECTIVITY_STATES[1], "offline");
    assertEquals(CONNECTIVITY_STATES[2], "reconnecting");
  });

  await t.step("7 Phase 2 sprints", () => {
    assertEquals(PHASE2_SPRINTS.length, 7);
  });

  await t.step("S2.1 through S2.7", () => {
    const sprints = PHASE2_SPRINTS as readonly string[];
    assertEquals(sprints[0], "S2.1_scanner");
    assertEquals(sprints[6], "S2.7_document_requests");
  });
});

Deno.test("Interface contracts compile", async (t) => {
  await t.step("JourneyStepResult interface", () => {
    const result: JourneyStepResult = {
      step: "vault_document",
      passed: true,
      prerequisite: "S2.2",
      verifiedBy: "platform_m2_flagship.sql step 6",
    };
    assertEquals(result.passed, true);
  });

  await t.step("M2Verdict interface", () => {
    const verdict: M2Verdict = {
      allStepsPassed: true,
      allGatesPassed: true,
      stepResults: [{
        step: "invite_client",
        passed: true,
        prerequisite: "S1.3",
        verifiedBy: "step 1",
      }],
      gateResults: [{ gate: "no_dead_actions", passed: true }],
      timestamp: "2026-07-13T00:00:00Z",
    };
    assertEquals(verdict.allStepsPassed, true);
  });
});

Deno.test("Flagship RPC", async (t) => {
  await t.step("4 RPC endpoints", () => {
    assertEquals(FLAGSHIP_RPC_COUNT, 4);
  });

  await t.step("includes verify and demo", () => {
    assertExists(FLAGSHIP_RPC.verifyJourney);
    assertExists(FLAGSHIP_RPC.runM2Demo);
    assertExists(FLAGSHIP_RPC.checkQualityGates);
    assertExists(FLAGSHIP_RPC.getJourneyStatus);
  });
});

Deno.test("Event catalog lockstep", async (t) => {
  await t.step("catalog has >= 220 entries", () => {
    assertEquals(EVENT_CATALOG_V1.length >= 220, true);
  });
});
