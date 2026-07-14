// =============================================================================
// Platform S4.5 — Reports & Evidence · Deno contract tests
// =============================================================================
import { assertEquals, assertExists } from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  REPORT_TYPES, REPORT_FORMATS, REPORT_STATUSES, SCHEDULE_FREQUENCIES,
  EVIDENCE_STATUSES, EVIDENCE_BUNDLE_TYPES,
  REPORTS_EVIDENCE_RPC, REPORTS_EVIDENCE_RPC_COUNT,
  type Report, type ReportSchedule, type EvidenceBundle, type EvidenceCertificate,
} from "../../packages/platform/reports/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("Report enums", async (t) => {
  await t.step("8 report types", () => { assertEquals(REPORT_TYPES.length, 8); });
  await t.step("4 report formats incl excel", () => {
    assertEquals(REPORT_FORMATS.length, 4);
    const f = REPORT_FORMATS as readonly string[];
    assertEquals(f.includes("pdf"), true);
    assertEquals(f.includes("csv"), true);
    assertEquals(f.includes("excel"), true);
    assertEquals(f.includes("json"), true);
  });
  await t.step("6 report statuses", () => { assertEquals(REPORT_STATUSES.length, 6); });
  await t.step("6 schedule frequencies", () => { assertEquals(SCHEDULE_FREQUENCIES.length, 6); });
});

Deno.test("Evidence enums", async (t) => {
  await t.step("5 evidence statuses", () => {
    assertEquals(EVIDENCE_STATUSES.length, 5);
    assertEquals(EVIDENCE_STATUSES[1], "sealed");
    assertEquals(EVIDENCE_STATUSES[3], "tampered");
  });
  await t.step("6 evidence bundle types", () => {
    assertEquals(EVIDENCE_BUNDLE_TYPES.length, 6);
    const b = EVIDENCE_BUNDLE_TYPES as readonly string[];
    assertEquals(b.includes("dsar_completion"), true);
    assertEquals(b.includes("breach_notification"), true);
    assertEquals(b.includes("compliance_certificate"), true);
  });
});

Deno.test("Reports & Evidence RPC", async (t) => {
  await t.step("12 endpoints", () => { assertEquals(REPORTS_EVIDENCE_RPC_COUNT, 12); });
  await t.step("report ops", () => {
    assertExists(REPORTS_EVIDENCE_RPC.generateReport);
    assertExists(REPORTS_EVIDENCE_RPC.listReports);
    assertExists(REPORTS_EVIDENCE_RPC.downloadReport);
    assertExists(REPORTS_EVIDENCE_RPC.createSchedule);
  });
  await t.step("evidence ops", () => {
    assertExists(REPORTS_EVIDENCE_RPC.createEvidenceBundle);
    assertExists(REPORTS_EVIDENCE_RPC.sealBundle);
    assertExists(REPORTS_EVIDENCE_RPC.verifyBundle);
    assertExists(REPORTS_EVIDENCE_RPC.issueCertificate);
    assertExists(REPORTS_EVIDENCE_RPC.verifyCertificate);
  });
});

Deno.test("Interface contracts", async (t) => {
  await t.step("Report", () => {
    const r: Report = { id: "r1", workspaceId: "w1", type: "dpdp_compliance", format: "pdf", status: "ready", version: 2, title: "DPDP Q3", generatedAt: "2026-07-14", contentHash: "sha256:abc", sizeBytes: 1024000 };
    assertEquals(r.type, "dpdp_compliance");
    assertEquals(r.version, 2);
  });
  await t.step("ReportSchedule", () => {
    const s: ReportSchedule = { id: "s1", workspaceId: "w1", reportType: "audit_trail", format: "csv", frequency: "monthly", nextRunAt: "2026-08-01", recipientIds: ["u1"], purposeScope: "compliance", enabled: true };
    assertEquals(s.frequency, "monthly");
  });
  await t.step("EvidenceBundle", () => {
    const e: EvidenceBundle = { id: "e1", workspaceId: "w1", bundleType: "dsar_completion", entityId: "r1", status: "sealed", artifacts: ["doc1.pdf", "log.json"], sealHash: "sha256:seal", sealedAt: "2026-07-14" };
    assertEquals(e.status, "sealed");
    assertEquals(e.artifacts.length, 2);
  });
  await t.step("EvidenceCertificate", () => {
    const c: EvidenceCertificate = { id: "c1", bundleId: "e1", workspaceId: "w1", issuerFingerprint: "fp1", signatureHash: "sha256:sig", issuedAt: "2026-07-14", validUntil: "2027-07-14", chainOfCustody: ["sealed", "verified"] };
    assertEquals(c.chainOfCustody.length, 2);
  });
});

Deno.test("Event catalog lockstep", async (t) => {
  await t.step("catalog >= 342 entries", () => { assertEquals(EVENT_CATALOG_V1.length >= 342, true); });
  await t.step(">= 11 new report/evidence events (3 report.* pre-existed)", () => {
    const events = EVENT_CATALOG_V1.filter((e) => e.type.startsWith("report.") || e.type.startsWith("evidence."));
    assertEquals(events.length >= 14, true);
  });
});
