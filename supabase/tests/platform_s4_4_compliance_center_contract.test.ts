// =============================================================================
// Platform S4.4 — Compliance Center · Deno contract tests
// =============================================================================
import { assertEquals, assertExists } from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  GRIEVANCE_STATUSES, BREACH_SEVERITIES, BREACH_STATUSES,
  NOTIFICATION_CHANNELS, ROPA_CATEGORIES, POLICY_DOC_STATUSES,
  CONSENT_CHANNELS, TEMPLATE_LANGUAGES, STATUTORY_TIMER_TYPES,
  COMPLIANCE_RPC, COMPLIANCE_RPC_COUNT,
  type Grievance, type BreachAssessment, type RopaEntry,
  type PolicyDocument, type ConsentTemplate, type StatutoryTimer,
} from "../../packages/platform/compliance/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("Grievance and Breach enums", async (t) => {
  await t.step("6 grievance statuses", () => {
    assertEquals(GRIEVANCE_STATUSES.length, 6);
    assertEquals(GRIEVANCE_STATUSES[0], "submitted");
    assertEquals(GRIEVANCE_STATUSES[3], "resolved");
  });
  await t.step("4 breach severities", () => {
    assertEquals(BREACH_SEVERITIES.length, 4);
    assertEquals(BREACH_SEVERITIES[3], "critical");
  });
  await t.step("7 breach statuses", () => {
    assertEquals(BREACH_STATUSES.length, 7);
    assertEquals(BREACH_STATUSES[0], "detected");
    assertEquals(BREACH_STATUSES[4], "notified");
  });
  await t.step("5 notification channels incl whatsapp", () => {
    assertEquals(NOTIFICATION_CHANNELS.length, 5);
    const c = NOTIFICATION_CHANNELS as readonly string[];
    assertEquals(c.includes("whatsapp"), true);
    assertEquals(c.includes("email"), true);
  });
});

Deno.test("RoPA and Policy enums", async (t) => {
  await t.step("6 RoPA categories", () => {
    assertEquals(ROPA_CATEGORIES.length, 6);
    const r = ROPA_CATEGORIES as readonly string[];
    assertEquals(r.includes("collection"), true);
    assertEquals(r.includes("cross_border"), true);
  });
  await t.step("5 policy doc statuses", () => {
    assertEquals(POLICY_DOC_STATUSES.length, 5);
    assertEquals(POLICY_DOC_STATUSES[0], "draft");
    assertEquals(POLICY_DOC_STATUSES[3], "published");
  });
  await t.step("6 consent channels incl whatsapp + guardian", () => {
    assertEquals(CONSENT_CHANNELS.length, 6);
    const c = CONSENT_CHANNELS as readonly string[];
    assertEquals(c.includes("whatsapp"), true);
    assertEquals(c.includes("guardian"), true);
  });
  await t.step("8 template languages", () => {
    assertEquals(TEMPLATE_LANGUAGES.length, 8);
    assertEquals(TEMPLATE_LANGUAGES[0], "en");
    assertEquals(TEMPLATE_LANGUAGES[1], "hi");
  });
  await t.step("6 statutory timer types", () => {
    assertEquals(STATUTORY_TIMER_TYPES.length, 6);
    const t2 = STATUTORY_TIMER_TYPES as readonly string[];
    assertEquals(t2.includes("breach_notification_72h"), true);
    assertEquals(t2.includes("dsar_response_30d"), true);
    assertEquals(t2.includes("grievance_acknowledgement_48h"), true);
  });
});

Deno.test("Compliance RPC", async (t) => {
  await t.step("14 endpoints", () => { assertEquals(COMPLIANCE_RPC_COUNT, 14); });
  await t.step("grievance ops", () => {
    assertExists(COMPLIANCE_RPC.submitGrievance);
    assertExists(COMPLIANCE_RPC.acknowledgeGrievance);
    assertExists(COMPLIANCE_RPC.resolveGrievance);
  });
  await t.step("breach ops", () => {
    assertExists(COMPLIANCE_RPC.reportBreach);
    assertExists(COMPLIANCE_RPC.assessBreach);
    assertExists(COMPLIANCE_RPC.notifyBreach);
  });
  await t.step("policy + consent + timer ops", () => {
    assertExists(COMPLIANCE_RPC.createPolicyDoc);
    assertExists(COMPLIANCE_RPC.publishPolicyDoc);
    assertExists(COMPLIANCE_RPC.createConsentTemplate);
    assertExists(COMPLIANCE_RPC.startTimer);
    assertExists(COMPLIANCE_RPC.completeTimer);
  });
});

Deno.test("Interface contracts compile", async (t) => {
  await t.step("Grievance", () => {
    const g: Grievance = { id: "g1", workspaceId: "w1", status: "submitted", submitterEmail: "a@b.com", subject: "Privacy concern", description: "Details", deadlineAt: "2026-07-16T00:00:00Z" };
    assertEquals(g.status, "submitted");
  });
  await t.step("BreachAssessment", () => {
    const b: BreachAssessment = { id: "b1", workspaceId: "w1", severity: "critical", status: "notifying", affectedCount: 5000, dataCategories: ["aadhaar", "pan"], detectedAt: "2026-07-14T00:00:00Z", notificationChannels: ["email", "whatsapp"], regulatorNotified: true };
    assertEquals(b.severity, "critical");
    assertEquals(b.regulatorNotified, true);
  });
  await t.step("RopaEntry", () => {
    const r: RopaEntry = { id: "r1", workspaceId: "w1", category: "collection", purpose: "KYC", dataCategories: ["name", "aadhaar"], legalBasis: "consent", retentionDays: 365, crossBorder: false, lastReviewedAt: "2026-07-14" };
    assertEquals(r.category, "collection");
  });
  await t.step("PolicyDocument with versioning", () => {
    const p: PolicyDocument = { id: "p1", workspaceId: "w1", title: "Privacy Policy", version: 3, status: "published", language: "en", contentHash: "sha256:xyz", publishedAt: "2026-07-14", approvedBy: "u1" };
    assertEquals(p.version, 3);
    assertEquals(p.status, "published");
  });
  await t.step("ConsentTemplate multilingual + guardian", () => {
    const c: ConsentTemplate = { id: "ct1", workspaceId: "w1", channel: "whatsapp", language: "hi", purpose: "marketing", templateBody: "क्या आप सहमत हैं?", guardianRequired: true, version: 1 };
    assertEquals(c.channel, "whatsapp");
    assertEquals(c.guardianRequired, true);
    assertEquals(c.language, "hi");
  });
  await t.step("StatutoryTimer", () => {
    const s: StatutoryTimer = { id: "st1", workspaceId: "w1", timerType: "breach_notification_72h", entityId: "b1", startedAt: "2026-07-14T00:00:00Z", deadlineAt: "2026-07-17T00:00:00Z", breached: false };
    assertEquals(s.timerType, "breach_notification_72h");
    assertEquals(s.breached, false);
  });
});

Deno.test("Event catalog lockstep", async (t) => {
  await t.step("catalog >= 331 entries", () => { assertEquals(EVENT_CATALOG_V1.length >= 331, true); });
  await t.step(">= 16 compliance.* events", () => {
    assertEquals(EVENT_CATALOG_V1.filter((e) => e.type.startsWith("compliance.")).length >= 16, true);
  });
});
