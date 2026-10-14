// =============================================================================
// Platform S5.4 — EA Surfaces · Deno contract tests
// =============================================================================
import { assertEquals, assertExists } from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  EA_FEATURES, EA_STATUSES, WAITLIST_STATUSES,
  AUTOMATION_TRIGGERS, AUTOMATION_ACTIONS,
  APPROVAL_REQUIREMENTS, CARD_DISPLAY_MODES,
  EA_SURFACES_RPC, EA_SURFACES_RPC_COUNT,
  type EaFeatureRecord, type WaitlistEntry, type AutomationRule,
  type AutomationExecution, type ApprovalRequest, type EaCard,
} from "../../packages/platform/ea-surfaces/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("EA feature enums", async (t) => {
  await t.step("5 EA features", () => assertEquals(EA_FEATURES.length, 5));
  await t.step("includes e_sign and desktop_agent", () => {
    const f = EA_FEATURES as readonly string[];
    assertEquals(f.includes("e_sign"), true);
    assertEquals(f.includes("desktop_agent"), true);
  });
  await t.step("5 EA statuses", () => assertEquals(EA_STATUSES.length, 5));
  await t.step("starts announced ends sunset", () => {
    assertEquals(EA_STATUSES[0], "announced");
    assertEquals(EA_STATUSES[4], "sunset");
  });
});

Deno.test("Waitlist and approval enums", async (t) => {
  await t.step("5 waitlist statuses", () => assertEquals(WAITLIST_STATUSES.length, 5));
  await t.step("4 approval requirements", () => assertEquals(APPROVAL_REQUIREMENTS.length, 4));
  await t.step("includes single_approver", () => {
    const a = APPROVAL_REQUIREMENTS as readonly string[];
    assertEquals(a.includes("single_approver"), true);
  });
});

Deno.test("Automation enums", async (t) => {
  await t.step("4 triggers", () => assertEquals(AUTOMATION_TRIGGERS.length, 4));
  await t.step("5 actions", () => assertEquals(AUTOMATION_ACTIONS.length, 5));
  await t.step("includes auto_remediate", () => {
    const a = AUTOMATION_ACTIONS as readonly string[];
    assertEquals(a.includes("auto_remediate"), true);
  });
  await t.step("4 card display modes", () => assertEquals(CARD_DISPLAY_MODES.length, 4));
});

Deno.test("EA Surfaces RPC", async (t) => {
  await t.step("12 endpoints", () => assertEquals(EA_SURFACES_RPC_COUNT, 12));
  await t.step("includes joinWaitlist", () => {
    const r = EA_SURFACES_RPC as readonly string[];
    assertEquals(r.includes("joinWaitlist"), true);
  });
  await t.step("includes approveAutomation", () => {
    const r = EA_SURFACES_RPC as readonly string[];
    assertEquals(r.includes("approveAutomation"), true);
  });
});

Deno.test("Interface contracts", async (t) => {
  await t.step("EaFeatureRecord", () => {
    const f: EaFeatureRecord = { id: "f1", feature: "e_sign", status: "waitlist_open", title: "E-Sign", description: "Digital signatures", created_at: "2026-07-14T00:00:00Z", updated_at: "2026-07-14T00:00:00Z" };
    assertEquals(f.feature, "e_sign");
  });
  await t.step("WaitlistEntry", () => {
    const w: WaitlistEntry = { id: "w1", workspace_id: "ws1", feature: "desktop_agent", user_id: "u1", status: "joined", position: 42, joined_at: "2026-07-14T00:00:00Z" };
    assertEquals(w.position, 42);
  });
  await t.step("AutomationRule", () => {
    const r: AutomationRule = { id: "r1", workspace_id: "ws1", name: "Auto-quarantine", trigger: "policy_violation", action: "quarantine", approval_requirement: "single_approver", enabled: true, created_by: "u1", created_at: "2026-07-14T00:00:00Z", updated_at: "2026-07-14T00:00:00Z" };
    assertEquals(r.approval_requirement, "single_approver");
  });
  await t.step("AutomationExecution", () => {
    const e: AutomationExecution = { id: "e1", workspace_id: "ws1", rule_id: "r1", trigger_event: "policy.violated", action: "quarantine", status: "pending_approval", created_at: "2026-07-14T00:00:00Z" };
    assertEquals(e.status, "pending_approval");
  });
  await t.step("ApprovalRequest", () => {
    const a: ApprovalRequest = { id: "a1", workspace_id: "ws1", execution_id: "e1", rule_id: "r1", requested_by: "u1", status: "pending", expires_at: "2026-07-15T00:00:00Z", created_at: "2026-07-14T00:00:00Z" };
    assertEquals(a.status, "pending");
  });
  await t.step("EaCard", () => {
    const c: EaCard = { id: "c1", feature: "e_sign", display_mode: "waitlist_form", title: "E-Sign", subtitle: "Coming soon", cta_label: "Join Waitlist", priority: 1, active: true, created_at: "2026-07-14T00:00:00Z" };
    assertEquals(c.display_mode, "waitlist_form");
  });
});

Deno.test("Event catalog has >= 14 ea.* events", () => {
  const eaEvents = EVENT_CATALOG_V1.filter((e) => e.type.startsWith("ea."));
  assertEquals(eaEvents.length >= 14, true);
});
