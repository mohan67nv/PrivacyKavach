// =============================================================================
// Platform S6.5 — Accessibility + Launch · Deno contract tests
// =============================================================================
import { assertEquals, assertExists } from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  WCAG_LEVELS, AUDIT_TYPES, AUDIT_STATUSES,
  CONTRAST_TARGETS, ASSISTIVE_TECHNOLOGIES,
  RELEASE_STAGES, ROLLOUT_PERCENTAGES, PLATFORM_CLIENTS,
  ACCESSIBILITY_RPC, ACCESSIBILITY_RPC_COUNT,
  type A11yAudit, type ContrastResult, type AssistiveTechResult,
  type ReleaseWave, type RollbackRecord, type GaReadiness, type LaunchChecklist,
} from "../../packages/platform/accessibility/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("WCAG levels", async (t) => {
  await t.step("3 levels", () => assertEquals(WCAG_LEVELS.length, 3));
  await t.step("includes aa", () => {
    const l = WCAG_LEVELS as readonly string[];
    assertEquals(l.includes("aa"), true);
  });
  await t.step("order: a, aa, aaa", () => {
    assertEquals(WCAG_LEVELS[0], "a");
    assertEquals(WCAG_LEVELS[2], "aaa");
  });
});

Deno.test("Audit types", async (t) => {
  await t.step("7 types", () => assertEquals(AUDIT_TYPES.length, 7));
  await t.step("includes screen_reader", () => {
    const t2 = AUDIT_TYPES as readonly string[];
    assertEquals(t2.includes("screen_reader"), true);
  });
  await t.step("includes real_device", () => {
    const t2 = AUDIT_TYPES as readonly string[];
    assertEquals(t2.includes("real_device"), true);
  });
});

Deno.test("Audit statuses", async (t) => {
  await t.step("5 statuses", () => assertEquals(AUDIT_STATUSES.length, 5));
  await t.step("starts scheduled", () => assertEquals(AUDIT_STATUSES[0], "scheduled"));
  await t.step("ends remediated", () => assertEquals(AUDIT_STATUSES[4], "remediated"));
});

Deno.test("Contrast targets", async (t) => {
  await t.step("2 targets", () => assertEquals(CONTRAST_TARGETS.length, 2));
  await t.step("includes aaa_7_0", () => {
    const c = CONTRAST_TARGETS as readonly string[];
    assertEquals(c.includes("aaa_7_0"), true);
  });
});

Deno.test("Assistive technologies", async (t) => {
  await t.step("5 technologies", () => assertEquals(ASSISTIVE_TECHNOLOGIES.length, 5));
  await t.step("includes voiceover", () => {
    const a = ASSISTIVE_TECHNOLOGIES as readonly string[];
    assertEquals(a.includes("voiceover"), true);
  });
  await t.step("includes jaws", () => {
    const a = ASSISTIVE_TECHNOLOGIES as readonly string[];
    assertEquals(a.includes("jaws"), true);
  });
});

Deno.test("Release stages and rollout", async (t) => {
  await t.step("5 release stages", () => assertEquals(RELEASE_STAGES.length, 5));
  await t.step("starts canary ends rollback", () => {
    assertEquals(RELEASE_STAGES[0], "canary");
    assertEquals(RELEASE_STAGES[4], "rollback");
  });
  await t.step("5 rollout percentages", () => assertEquals(ROLLOUT_PERCENTAGES.length, 5));
  await t.step("4 platform clients", () => assertEquals(PLATFORM_CLIENTS.length, 4));
  await t.step("includes mobile_ios", () => {
    const p = PLATFORM_CLIENTS as readonly string[];
    assertEquals(p.includes("mobile_ios"), true);
  });
});

Deno.test("Accessibility RPC", async (t) => {
  await t.step("14 endpoints", () => assertEquals(ACCESSIBILITY_RPC_COUNT, 14));
  await t.step("includes runAudit", () => {
    const r = ACCESSIBILITY_RPC as readonly string[];
    assertEquals(r.includes("runAudit"), true);
  });
  await t.step("includes signOffLaunch", () => {
    const r = ACCESSIBILITY_RPC as readonly string[];
    assertEquals(r.includes("signOffLaunch"), true);
  });
  await t.step("includes rollbackRelease", () => {
    const r = ACCESSIBILITY_RPC as readonly string[];
    assertEquals(r.includes("rollbackRelease"), true);
  });
});

Deno.test("Interface contracts", async (t) => {
  await t.step("A11yAudit", () => {
    const a: A11yAudit = { id: "a1", workspace_id: "ws1", audit_type: "automated", wcag_level: "aa", client: "mobile_ios", status: "passed", findings_count: 0, critical_count: 0, started_at: "2026-07-15T00:00:00Z", created_at: "2026-07-15T00:00:00Z" };
    assertEquals(a.status, "passed");
  });
  await t.step("ContrastResult", () => {
    const c: ContrastResult = { id: "c1", workspace_id: "ws1", target: "aaa_7_0", foreground: "#000000", background: "#ffffff", ratio: 21.0, passes: true, client: "web_dashboard", tested_at: "2026-07-15T00:00:00Z" };
    assertEquals(c.passes, true);
  });
  await t.step("AssistiveTechResult", () => {
    const r: AssistiveTechResult = { id: "r1", workspace_id: "ws1", technology: "voiceover", client: "mobile_ios", passed: true, issues_found: 0, tested_at: "2026-07-15T00:00:00Z" };
    assertEquals(r.passed, true);
  });
  await t.step("ReleaseWave", () => {
    const w: ReleaseWave = { id: "w1", workspace_id: "ws1", stage: "canary", percentage: "ten", client: "mobile_ios", started_at: "2026-07-15T00:00:00Z", error_count: 0, rollback_triggered: false };
    assertEquals(w.rollback_triggered, false);
  });
  await t.step("RollbackRecord", () => {
    const r: RollbackRecord = { id: "rb1", workspace_id: "ws1", wave_id: "w1", reason: "Error threshold exceeded", triggered_by: "u1", triggered_at: "2026-07-15T00:00:00Z" };
    assertEquals(r.reason, "Error threshold exceeded");
  });
  await t.step("GaReadiness", () => {
    const g: GaReadiness = { wcag_aa_passed: true, contrast_aaa_passed: true, screen_reader_passed: true, keyboard_passed: true, zoom_passed: true, reduced_motion_passed: true, real_device_passed: true, canary_clean: true, rollback_tested: true, all_clients_passed: true, ready: true };
    assertEquals(g.ready, true);
  });
  await t.step("LaunchChecklist", () => {
    const l: LaunchChecklist = { id: "l1", workspace_id: "ws1", ga_readiness: { wcag_aa_passed: true, contrast_aaa_passed: true, screen_reader_passed: true, keyboard_passed: true, zoom_passed: true, reduced_motion_passed: true, real_device_passed: true, canary_clean: true, rollback_tested: true, all_clients_passed: true, ready: true }, signed_off_by: "u1", signed_off_at: "2026-07-15T00:00:00Z", created_at: "2026-07-15T00:00:00Z", updated_at: "2026-07-15T00:00:00Z" };
    assertEquals(l.signed_off_by, "u1");
  });
});

Deno.test("Event catalog has >= 14 accessibility/launch events", () => {
  const a11yEvents = EVENT_CATALOG_V1.filter((e) => e.type.startsWith("accessibility.") || e.type.startsWith("launch."));
  assertEquals(a11yEvents.length >= 14, true);
});
