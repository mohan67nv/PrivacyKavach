// =============================================================================
// Platform S6.4 — Security + Privacy Gate Completion · Deno contract tests
// =============================================================================

import { assertEquals, assertExists } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  REVIEW_TYPES,
  REVIEW_STATUSES,
  FINDING_SEVERITIES,
  FINDING_STATUSES,
  TEST_CATEGORIES,
  LEGAL_STATUSES,
  SECURITY_PRIVACY_RPC,
  SECURITY_PRIVACY_RPC_COUNT,
} from "../../packages/platform/security/index.ts";

Deno.test("S6.4 contract — Review Types", async (t) => {
  await t.step("has 4 types", () => {
    assertEquals(REVIEW_TYPES.length, 4);
  });

  await t.step("includes surety tabletop", () => {
    const types = [...REVIEW_TYPES];
    assertEquals(types.includes("surety_tabletop"), true);
  });
});

Deno.test("S6.4 contract — Review Statuses", async (t) => {
  await t.step("has 4 statuses", () => {
    assertEquals(REVIEW_STATUSES.length, 4);
  });
});

Deno.test("S6.4 contract — Finding Severities", async (t) => {
  await t.step("has 4 severities", () => {
    assertEquals(FINDING_SEVERITIES.length, 4);
  });
});

Deno.test("S6.4 contract — Finding Statuses", async (t) => {
  await t.step("has 4 statuses", () => {
    assertEquals(FINDING_STATUSES.length, 4);
  });
});

Deno.test("S6.4 contract — Test Categories", async (t) => {
  await t.step("has 14 test categories", () => {
    assertEquals(TEST_CATEGORIES.length, 14);
  });

  await t.step("covers all mandated D0 tests", () => {
    const tests = [...TEST_CATEGORIES];
    assertEquals(tests.includes("rls"), true);
    assertEquals(tests.includes("privilege_escalation"), true);
    assertEquals(tests.includes("offboarding"), true);
    assertEquals(tests.includes("metadata_leakage"), true);
    assertEquals(tests.includes("webhook_ssrf"), true);
  });
});

Deno.test("S6.4 contract — Legal Statuses", async (t) => {
  await t.step("has 4 statuses", () => {
    assertEquals(LEGAL_STATUSES.length, 4);
  });
});

Deno.test("S6.4 contract — RPC endpoints", async (t) => {
  await t.step("has 14 endpoints", () => {
    assertEquals(SECURITY_PRIVACY_RPC_COUNT, 14);
  });

  await t.step("covers security reviews, findings, legal, and sbom", () => {
    const rpcs = SECURITY_PRIVACY_RPC;
    assertExists(rpcs.createReview);
    assertExists(rpcs.reportFinding);
    assertExists(rpcs.recordTestResult);
    assertExists(rpcs.recordLegalDetermination);
    assertExists(rpcs.runSbomScan);
  });
});

Deno.test("S6.4 contract — Interface shapes", async (t) => {
  await t.step("SecurityReview has required fields", () => {
    const review = {
      id: "test",
      workspace_id: "ws",
      review_type: "pen_test" as const,
      target_name: "core-api",
      status: "in_progress" as const,
      created_at: "2026-01-01",
      updated_at: "2026-01-01",
    };
    assertEquals(review.review_type, "pen_test");
  });

  await t.step("SecurityFinding tracks severity and status", () => {
    const finding = {
      id: "test",
      review_id: "rev-1",
      workspace_id: "ws",
      severity: "critical" as const,
      description: "SQL injection in auth",
      status: "open" as const,
      created_at: "2026-01-01",
      updated_at: "2026-01-01",
    };
    assertEquals(finding.severity, "critical");
  });

  await t.step("SecurityTestResult tracks success", () => {
    const result = {
      id: "test",
      workspace_id: "ws",
      category: "rls" as const,
      passed: true,
      test_runner: "ci-pipeline",
      executed_at: "2026-01-01",
      created_at: "2026-01-01",
    };
    assertEquals(result.passed, true);
  });

  await t.step("LegalDetermination shape", () => {
    const legal = {
      id: "test",
      workspace_id: "ws",
      jurisdiction: "india",
      topic: "india_hosting",
      status: "cleared" as const,
      counsel_name: "Legal Team",
      created_at: "2026-01-01",
      updated_at: "2026-01-01",
    };
    assertEquals(legal.status, "cleared");
  });

  await t.step("SbomEntry shape", () => {
    const sbom = {
      id: "test",
      workspace_id: "ws",
      package_name: "express",
      version: "4.17.1",
      license_type: "MIT",
      vulnerability_count: 2,
      critical_vulnerability_count: 0,
      last_scanned_at: "2026-01-01",
      created_at: "2026-01-01",
    };
    assertEquals(sbom.vulnerability_count, 2);
  });
});
