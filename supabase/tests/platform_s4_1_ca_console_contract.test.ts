// =============================================================================
// Platform S4.1 — CA Firm Console · Deno contract tests
// =============================================================================
import {
  assertEquals,
  assertExists,
} from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  CLIENT_STATUSES,
  ASSIGNMENT_STATUSES,
  ASSIGNMENT_PRIORITIES,
  STAFF_ROLES,
  TAX_CATEGORIES,
  DEADLINE_STATUSES,
  APPROVAL_TEMPLATE_TYPES,
  VAULT_BOUNDARY_TYPES,
  CA_CONSOLE_RPC,
  CA_CONSOLE_RPC_COUNT,
  type ClientProfile,
  type Assignment,
  type Deadline,
  type ApprovalTemplate,
  type VaultBoundary,
} from "../../packages/platform/ca-console/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("Client Management enums", async (t) => {
  await t.step("5 client statuses", () => {
    assertEquals(CLIENT_STATUSES.length, 5);
    const s = CLIENT_STATUSES as readonly string[];
    assertEquals(s.includes("active"), true);
    assertEquals(s.includes("onboarding"), true);
    assertEquals(s.includes("suspended"), true);
    assertEquals(s.includes("offboarded"), true);
    assertEquals(s.includes("archived"), true);
  });

  await t.step("6 staff roles", () => {
    assertEquals(STAFF_ROLES.length, 6);
    const r = STAFF_ROLES as readonly string[];
    assertEquals(r.includes("partner"), true);
    assertEquals(r.includes("manager"), true);
    assertEquals(r.includes("senior_associate"), true);
    assertEquals(r.includes("associate"), true);
    assertEquals(r.includes("intern"), true);
    assertEquals(r.includes("admin"), true);
  });

  await t.step("12 tax categories", () => {
    assertEquals(TAX_CATEGORIES.length, 12);
    const tc = TAX_CATEGORIES as readonly string[];
    assertEquals(tc.includes("itr_individual"), true);
    assertEquals(tc.includes("gst_monthly"), true);
    assertEquals(tc.includes("tds_quarterly"), true);
    assertEquals(tc.includes("audit_statutory"), true);
    assertEquals(tc.includes("roc_compliance"), true);
  });
});

Deno.test("Assignment enums", async (t) => {
  await t.step("6 assignment statuses", () => {
    assertEquals(ASSIGNMENT_STATUSES.length, 6);
    assertEquals(ASSIGNMENT_STATUSES[0], "draft");
    assertEquals(ASSIGNMENT_STATUSES[4], "completed");
    assertEquals(ASSIGNMENT_STATUSES[5], "cancelled");
  });

  await t.step("4 assignment priorities", () => {
    assertEquals(ASSIGNMENT_PRIORITIES.length, 4);
    assertEquals(ASSIGNMENT_PRIORITIES[0], "low");
    assertEquals(ASSIGNMENT_PRIORITIES[3], "urgent");
  });
});

Deno.test("Deadlines and Approvals", async (t) => {
  await t.step("6 deadline statuses", () => {
    assertEquals(DEADLINE_STATUSES.length, 6);
    const ds = DEADLINE_STATUSES as readonly string[];
    assertEquals(ds.includes("upcoming"), true);
    assertEquals(ds.includes("due_soon"), true);
    assertEquals(ds.includes("overdue"), true);
    assertEquals(ds.includes("completed"), true);
    assertEquals(ds.includes("extended"), true);
    assertEquals(ds.includes("not_applicable"), true);
  });

  await t.step("6 approval template types", () => {
    assertEquals(APPROVAL_TEMPLATE_TYPES.length, 6);
    const at = APPROVAL_TEMPLATE_TYPES as readonly string[];
    assertEquals(at.includes("document_share"), true);
    assertEquals(at.includes("filing_submission"), true);
    assertEquals(at.includes("data_export"), true);
  });

  await t.step("3 vault boundary types", () => {
    assertEquals(VAULT_BOUNDARY_TYPES.length, 3);
    assertEquals(VAULT_BOUNDARY_TYPES[0], "client_private");
    assertEquals(VAULT_BOUNDARY_TYPES[1], "firm_shared");
    assertEquals(VAULT_BOUNDARY_TYPES[2], "staff_workspace");
  });
});

Deno.test("CA Console RPC", async (t) => {
  await t.step("14 endpoints", () => {
    assertEquals(CA_CONSOLE_RPC_COUNT, 14);
  });

  await t.step("includes client management", () => {
    assertExists(CA_CONSOLE_RPC.listClients);
    assertExists(CA_CONSOLE_RPC.getClient);
    assertExists(CA_CONSOLE_RPC.onboardClient);
    assertExists(CA_CONSOLE_RPC.offboardClient);
  });

  await t.step("includes assignment ops", () => {
    assertExists(CA_CONSOLE_RPC.assignStaff);
    assertExists(CA_CONSOLE_RPC.createAssignment);
    assertExists(CA_CONSOLE_RPC.updateAssignment);
    assertExists(CA_CONSOLE_RPC.completeAssignment);
  });

  await t.step("includes deadlines + approvals + vault", () => {
    assertExists(CA_CONSOLE_RPC.getDeadlines);
    assertExists(CA_CONSOLE_RPC.createDeadline);
    assertExists(CA_CONSOLE_RPC.createApprovalTemplate);
    assertExists(CA_CONSOLE_RPC.useApprovalTemplate);
    assertExists(CA_CONSOLE_RPC.getVaultBoundary);
    assertExists(CA_CONSOLE_RPC.updateVaultAccess);
  });
});

Deno.test("Interface contracts compile", async (t) => {
  await t.step("ClientProfile interface", () => {
    const c: ClientProfile = {
      id: "c1",
      workspaceId: "w1",
      name: "Acme Corp",
      status: "active",
      taxCategories: ["itr_business", "gst_monthly"],
      assignedStaffId: "s1",
      vaultBoundary: "client_private",
      onboardedAt: "2026-01-01T00:00:00Z",
      nextDeadline: "2026-07-31",
    };
    assertEquals(c.status, "active");
    assertEquals(c.taxCategories.length, 2);
  });

  await t.step("Assignment interface", () => {
    const a: Assignment = {
      id: "a1",
      workspaceId: "w1",
      clientId: "c1",
      staffId: "s1",
      taxCategory: "gst_monthly",
      status: "in_progress",
      priority: "high",
      title: "GST July Filing",
      dueDate: "2026-07-20",
    };
    assertEquals(a.priority, "high");
    assertEquals(a.status, "in_progress");
  });

  await t.step("Deadline interface", () => {
    const d: Deadline = {
      id: "d1",
      workspaceId: "w1",
      taxCategory: "gst_monthly",
      title: "GSTR-3B July",
      dueDate: "2026-07-20",
      status: "due_soon",
      clientIds: ["c1", "c2"],
      assignmentIds: ["a1"],
      statutory: true,
    };
    assertEquals(d.statutory, true);
    assertEquals(d.status, "due_soon");
  });

  await t.step("ApprovalTemplate interface", () => {
    const t2: ApprovalTemplate = {
      id: "at1",
      workspaceId: "w1",
      type: "filing_submission",
      name: "Partner Sign-off",
      requiredRole: "partner",
      autoExpireDays: 3,
      reusable: true,
    };
    assertEquals(t2.requiredRole, "partner");
    assertEquals(t2.reusable, true);
  });

  await t.step("VaultBoundary interface", () => {
    const v: VaultBoundary = {
      clientId: "c1",
      workspaceId: "w1",
      boundaryType: "client_private",
      canAccessStaffIds: ["s1", "s2"],
      encryptionKeyFingerprint: "sha256:abc123",
    };
    assertEquals(v.boundaryType, "client_private");
    assertEquals(v.canAccessStaffIds.length, 2);
  });
});

Deno.test("Event catalog lockstep", async (t) => {
  await t.step("catalog has >= 283 entries (269 + 14 ca events)", () => {
    assertEquals(EVENT_CATALOG_V1.length >= 283, true);
  });

  await t.step(">= 14 ca.* events in catalog", () => {
    const caEvents = EVENT_CATALOG_V1.filter((e) => e.type.startsWith("ca."));
    assertEquals(caEvents.length >= 14, true);
  });
});
