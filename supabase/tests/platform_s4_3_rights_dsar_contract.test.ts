// =============================================================================
// Platform S4.3 — Rights + Complete DSAR · Deno contract tests
// =============================================================================
import {
  assertEquals,
  assertExists,
} from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  DSAR_REQUEST_TYPES,
  DSAR_STAGES,
  VERIFICATION_METHODS,
  LEGAL_HOLD_REASONS,
  EXEMPTION_TYPES,
  ERASURE_TARGETS,
  ERASURE_STATUSES,
  RIGHTS_RPC,
  RIGHTS_RPC_COUNT,
  type DsarRequest,
  type ErasurePropagation,
  type DsarCertificate,
  type LegalHold,
} from "../../packages/platform/rights/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("DSAR Request Types and Stages", async (t) => {
  await t.step("7 request types", () => {
    assertEquals(DSAR_REQUEST_TYPES.length, 7);
    const types = DSAR_REQUEST_TYPES as readonly string[];
    assertEquals(types.includes("access"), true);
    assertEquals(types.includes("erasure"), true);
    assertEquals(types.includes("portability"), true);
    assertEquals(types.includes("rectification"), true);
  });

  await t.step("11 DSAR stages (full pipeline)", () => {
    assertEquals(DSAR_STAGES.length, 11);
    assertEquals(DSAR_STAGES[0], "intake");
    assertEquals(DSAR_STAGES[1], "identity_verification");
    assertEquals(DSAR_STAGES[2], "locate");
    assertEquals(DSAR_STAGES[3], "review");
    assertEquals(DSAR_STAGES[4], "package");
    assertEquals(DSAR_STAGES[5], "export");
    assertEquals(DSAR_STAGES[6], "delete");
    assertEquals(DSAR_STAGES[7], "reject");
    assertEquals(DSAR_STAGES[8], "respond");
    assertEquals(DSAR_STAGES[9], "certificate");
    assertEquals(DSAR_STAGES[10], "closed");
  });

  await t.step("5 verification methods", () => {
    assertEquals(VERIFICATION_METHODS.length, 5);
    const m = VERIFICATION_METHODS as readonly string[];
    assertEquals(m.includes("email_otp"), true);
    assertEquals(m.includes("government_id"), true);
  });
});

Deno.test("Legal Holds and Exemptions", async (t) => {
  await t.step("5 legal hold reasons", () => {
    assertEquals(LEGAL_HOLD_REASONS.length, 5);
    const r = LEGAL_HOLD_REASONS as readonly string[];
    assertEquals(r.includes("litigation"), true);
    assertEquals(r.includes("regulatory_investigation"), true);
    assertEquals(r.includes("tax_retention"), true);
  });

  await t.step("6 exemption types", () => {
    assertEquals(EXEMPTION_TYPES.length, 6);
    const e = EXEMPTION_TYPES as readonly string[];
    assertEquals(e.includes("legal_obligation"), true);
    assertEquals(e.includes("manifestly_unfounded"), true);
  });
});

Deno.test("Erasure Propagation", async (t) => {
  await t.step("8 erasure targets", () => {
    assertEquals(ERASURE_TARGETS.length, 8);
    const t2 = ERASURE_TARGETS as readonly string[];
    assertEquals(t2.includes("search_index"), true);
    assertEquals(t2.includes("knowledge_graph"), true);
    assertEquals(t2.includes("ai_training"), true);
    assertEquals(t2.includes("reports"), true);
    assertEquals(t2.includes("connectors"), true);
    assertEquals(t2.includes("device_cache"), true);
    assertEquals(t2.includes("vault"), true);
    assertEquals(t2.includes("backups"), true);
  });

  await t.step("5 erasure statuses", () => {
    assertEquals(ERASURE_STATUSES.length, 5);
    assertEquals(ERASURE_STATUSES[0], "pending");
    assertEquals(ERASURE_STATUSES[4], "held");
  });
});

Deno.test("Rights RPC", async (t) => {
  await t.step("14 endpoints", () => {
    assertEquals(RIGHTS_RPC_COUNT, 14);
  });

  await t.step("includes full DSAR pipeline", () => {
    assertExists(RIGHTS_RPC.submitRequest);
    assertExists(RIGHTS_RPC.verifyIdentity);
    assertExists(RIGHTS_RPC.locateData);
    assertExists(RIGHTS_RPC.reviewData);
    assertExists(RIGHTS_RPC.packageExport);
    assertExists(RIGHTS_RPC.executeErasure);
    assertExists(RIGHTS_RPC.rejectRequest);
    assertExists(RIGHTS_RPC.respondToSubject);
    assertExists(RIGHTS_RPC.issueCertificate);
  });

  await t.step("includes legal holds and exemptions", () => {
    assertExists(RIGHTS_RPC.createLegalHold);
    assertExists(RIGHTS_RPC.releaseLegalHold);
    assertExists(RIGHTS_RPC.applyExemption);
  });
});

Deno.test("Interface contracts compile", async (t) => {
  await t.step("DsarRequest interface", () => {
    const r: DsarRequest = {
      id: "r1",
      workspaceId: "w1",
      requestType: "erasure",
      stage: "locate",
      subjectEmail: "user@example.com",
      subjectName: "Test User",
      verificationMethod: "email_otp",
      verifiedAt: "2026-07-14T00:00:00Z",
      deadlineAt: "2026-08-13T00:00:00Z",
      submittedAt: "2026-07-14T00:00:00Z",
    };
    assertEquals(r.requestType, "erasure");
    assertEquals(r.stage, "locate");
  });

  await t.step("ErasurePropagation interface", () => {
    const e: ErasurePropagation = {
      id: "ep1",
      dsarId: "r1",
      target: "search_index",
      status: "completed",
      itemCount: 50,
      erasedCount: 50,
      completedAt: "2026-07-14T01:00:00Z",
    };
    assertEquals(e.target, "search_index");
    assertEquals(e.erasedCount, 50);
  });

  await t.step("DsarCertificate interface", () => {
    const c: DsarCertificate = {
      id: "c1",
      dsarId: "r1",
      workspaceId: "w1",
      requestType: "erasure",
      subjectName: "Test User",
      completedStages: ["intake", "identity_verification", "locate", "review", "delete", "respond", "certificate"],
      erasureTargets: ["search_index", "knowledge_graph", "ai_training"],
      allPropagationsComplete: true,
      issuedAt: "2026-07-14T02:00:00Z",
      signatureHash: "sha256:cert123",
    };
    assertEquals(c.allPropagationsComplete, true);
    assertEquals(c.completedStages.length, 7);
  });

  await t.step("LegalHold interface", () => {
    const h: LegalHold = {
      id: "h1",
      workspaceId: "w1",
      reason: "litigation",
      documentIds: ["d1", "d2"],
      holdStartedAt: "2026-07-14T00:00:00Z",
      createdBy: "u1",
      explanation: "Pending court case #123",
    };
    assertEquals(h.reason, "litigation");
    assertEquals(h.documentIds.length, 2);
  });
});

Deno.test("Event catalog lockstep", async (t) => {
  await t.step("catalog has >= 315 entries (299 + 16 rights)", () => {
    assertEquals(EVENT_CATALOG_V1.length >= 315, true);
  });

  await t.step(">= 16 rights.* events in catalog", () => {
    const rightsEvents = EVENT_CATALOG_V1.filter((e) => e.type.startsWith("rights."));
    assertEquals(rightsEvents.length >= 16, true);
  });
});
