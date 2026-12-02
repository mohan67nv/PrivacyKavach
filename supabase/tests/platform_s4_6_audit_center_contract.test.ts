// =============================================================================
// Platform S4.6 — Audit Center · Deno contract tests
// =============================================================================
import { assertEquals, assertExists } from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  AUDIT_ACTIONS, AUDIT_RESULTS, FILTER_OPERATORS, EXPORT_FORMATS,
  TAMPER_STATUSES, ROLE_SCOPES, REPLAY_STATUSES,
  AUDIT_CENTER_RPC, AUDIT_CENTER_RPC_COUNT,
  type AuditEntry, type AuditFilter, type AuditQuery,
  type AuditExport, type AuditReplay, type TamperCheck, type RoleScopeView,
} from "../../packages/platform/audit-center/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("Audit action enums", async (t) => {
  await t.step("12 actions", () => { assertEquals(AUDIT_ACTIONS.length, 12); });
  await t.step("includes core actions", () => {
    const a = AUDIT_ACTIONS as readonly string[];
    assertEquals(a.includes("create"), true);
    assertEquals(a.includes("read"), true);
    assertEquals(a.includes("update"), true);
    assertEquals(a.includes("delete"), true);
    assertEquals(a.includes("export"), true);
    assertEquals(a.includes("login"), true);
  });
});

Deno.test("Audit result enums", async (t) => {
  await t.step("5 results", () => { assertEquals(AUDIT_RESULTS.length, 5); });
  await t.step("includes success and failure", () => {
    const r = AUDIT_RESULTS as readonly string[];
    assertEquals(r.includes("success"), true);
    assertEquals(r.includes("failure"), true);
    assertEquals(r.includes("denied"), true);
  });
});

Deno.test("Filter operators", async (t) => {
  await t.step("8 operators", () => { assertEquals(FILTER_OPERATORS.length, 8); });
  await t.step("includes eq and between", () => {
    const f = FILTER_OPERATORS as readonly string[];
    assertEquals(f.includes("eq"), true);
    assertEquals(f.includes("between"), true);
    assertEquals(f.includes("contains"), true);
  });
});

Deno.test("Export formats", async (t) => {
  await t.step("3 formats", () => { assertEquals(EXPORT_FORMATS.length, 3); });
  await t.step("includes csv, json, pdf", () => {
    const f = EXPORT_FORMATS as readonly string[];
    assertEquals(f.includes("csv"), true);
    assertEquals(f.includes("json"), true);
    assertEquals(f.includes("pdf"), true);
  });
});

Deno.test("Tamper statuses", async (t) => {
  await t.step("4 statuses", () => { assertEquals(TAMPER_STATUSES.length, 4); });
  await t.step("intact and tampered present", () => {
    assertEquals(TAMPER_STATUSES[0], "intact");
    assertEquals(TAMPER_STATUSES[1], "tampered");
  });
});

Deno.test("Role scopes", async (t) => {
  await t.step("5 scopes", () => { assertEquals(ROLE_SCOPES.length, 5); });
  await t.step("owner is first", () => { assertEquals(ROLE_SCOPES[0], "owner"); });
  await t.step("viewer is last", () => { assertEquals(ROLE_SCOPES[4], "viewer"); });
});

Deno.test("Replay statuses", async (t) => {
  await t.step("5 statuses", () => { assertEquals(REPLAY_STATUSES.length, 5); });
  await t.step("includes pending and completed", () => {
    const r = REPLAY_STATUSES as readonly string[];
    assertEquals(r.includes("pending"), true);
    assertEquals(r.includes("completed"), true);
    assertEquals(r.includes("cancelled"), true);
  });
});

Deno.test("Audit Center RPC", async (t) => {
  await t.step("14 endpoints", () => { assertEquals(AUDIT_CENTER_RPC_COUNT, 14); });
  await t.step("query ops", () => {
    assertExists(AUDIT_CENTER_RPC.queryEntries);
    assertExists(AUDIT_CENTER_RPC.getEntry);
    assertExists(AUDIT_CENTER_RPC.getTimeline);
    assertExists(AUDIT_CENTER_RPC.createFilter);
  });
  await t.step("export ops", () => {
    assertExists(AUDIT_CENTER_RPC.exportEntries);
    assertExists(AUDIT_CENTER_RPC.getExport);
  });
  await t.step("replay ops", () => {
    assertExists(AUDIT_CENTER_RPC.startReplay);
    assertExists(AUDIT_CENTER_RPC.getReplay);
    assertExists(AUDIT_CENTER_RPC.cancelReplay);
  });
  await t.step("tamper ops", () => {
    assertExists(AUDIT_CENTER_RPC.runTamperCheck);
    assertExists(AUDIT_CENTER_RPC.getTamperStatus);
  });
  await t.step("role scope ops", () => {
    assertExists(AUDIT_CENTER_RPC.getRoleScopeView);
    assertExists(AUDIT_CENTER_RPC.listRoleScopeViews);
    assertExists(AUDIT_CENTER_RPC.updateRoleScopeView);
  });
});

Deno.test("Interface contracts", async (t) => {
  await t.step("AuditEntry", () => {
    const e: AuditEntry = { id: "e1", workspaceId: "w1", actor: "user@test.com", role: "admin", device: "Chrome/Linux", ip: "192.168.1.1", time: "2026-07-14T10:00:00Z", action: "create", result: "success", reason: "User created document", evidence: "sha256:abc", resourceType: "document", resourceId: "doc1", prevHash: "sha256:prev", entryHash: "sha256:entry" };
    assertEquals(e.action, "create");
    assertEquals(e.result, "success");
    assertEquals(e.role, "admin");
  });
  await t.step("AuditFilter", () => {
    const f: AuditFilter = { field: "actor", operator: "eq", value: "user@test.com" };
    assertEquals(f.operator, "eq");
  });
  await t.step("AuditQuery", () => {
    const q: AuditQuery = { workspaceId: "w1", filters: [], timeFrom: "2026-07-01", timeTo: "2026-07-14", limit: 50, offset: 0, orderBy: "time", orderDir: "desc" };
    assertEquals(q.limit, 50);
    assertEquals(q.orderDir, "desc");
  });
  await t.step("AuditExport", () => {
    const x: AuditExport = { id: "x1", workspaceId: "w1", format: "csv", query: { workspaceId: "w1", filters: [], limit: 1000, offset: 0, orderBy: "time", orderDir: "desc" }, status: "ready", downloadUrl: "https://cdn/export.csv", requestedAt: "2026-07-14", completedAt: "2026-07-14", entryCount: 500 };
    assertEquals(x.format, "csv");
    assertEquals(x.status, "ready");
  });
  await t.step("AuditReplay", () => {
    const r: AuditReplay = { id: "r1", workspaceId: "w1", status: "completed", fromTime: "2026-07-01", toTime: "2026-07-14", entryCount: 100, processedCount: 100, startedAt: "2026-07-14", completedAt: "2026-07-14" };
    assertEquals(r.status, "completed");
    assertEquals(r.processedCount, 100);
  });
  await t.step("TamperCheck", () => {
    const tc: TamperCheck = { id: "t1", workspaceId: "w1", status: "intact", checkedAt: "2026-07-14", totalChecked: 1000, totalBroken: 0 };
    assertEquals(tc.status, "intact");
    assertEquals(tc.totalBroken, 0);
  });
  await t.step("RoleScopeView", () => {
    const v: RoleScopeView = { roleScope: "auditor", allowedActions: ["read", "export"], allowedFields: ["actor", "action", "time", "result"], maxRetentionDays: 730 };
    assertEquals(v.roleScope, "auditor");
    assertEquals(v.allowedActions.length, 2);
    assertEquals(v.maxRetentionDays, 730);
  });
});

Deno.test("Event catalog lockstep", async (t) => {
  await t.step("catalog >= 356 entries", () => { assertEquals(EVENT_CATALOG_V1.length >= 356, true); });
  await t.step("14 audit_center events", () => {
    const events = EVENT_CATALOG_V1.filter((e) => e.type.startsWith("audit_center."));
    assertEquals(events.length, 14);
  });
});
