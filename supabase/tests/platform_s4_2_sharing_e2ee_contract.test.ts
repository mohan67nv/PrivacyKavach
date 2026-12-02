// =============================================================================
// Platform S4.2 — Sharing + E2EE Lifecycle · Deno contract tests
// =============================================================================
import {
  assertEquals,
  assertExists,
} from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  SHARE_DIRECTIONS,
  SHARE_STATUSES,
  SHARE_PURPOSES,
  KEY_LIFECYCLE_ACTIONS,
  ACCESS_AUDIT_VERDICTS,
  DOWNLOAD_LIMITATIONS,
  REENCRYPT_GRANT_STATUSES,
  SHARING_RPC,
  SHARING_RPC_COUNT,
  type ShareRecord,
  type ReencryptionGrant,
  type KeyLifecycleEvent,
  type AccessAuditEntry,
} from "../../packages/platform/sharing/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("Share Directions and Statuses", async (t) => {
  await t.step("3 share directions", () => {
    assertEquals(SHARE_DIRECTIONS.length, 3);
    assertEquals(SHARE_DIRECTIONS[0], "incoming");
    assertEquals(SHARE_DIRECTIONS[1], "outgoing");
    assertEquals(SHARE_DIRECTIONS[2], "requested");
  });

  await t.step("5 share statuses", () => {
    assertEquals(SHARE_STATUSES.length, 5);
    const s = SHARE_STATUSES as readonly string[];
    assertEquals(s.includes("pending"), true);
    assertEquals(s.includes("active"), true);
    assertEquals(s.includes("expired"), true);
    assertEquals(s.includes("revoked"), true);
    assertEquals(s.includes("rejected"), true);
  });

  await t.step("6 share purposes", () => {
    assertEquals(SHARE_PURPOSES.length, 6);
    const p = SHARE_PURPOSES as readonly string[];
    assertEquals(p.includes("compliance"), true);
    assertEquals(p.includes("collaboration"), true);
    assertEquals(p.includes("legal_request"), true);
  });
});

Deno.test("E2EE Key Lifecycle", async (t) => {
  await t.step("7 key lifecycle actions", () => {
    assertEquals(KEY_LIFECYCLE_ACTIONS.length, 7);
    const a = KEY_LIFECYCLE_ACTIONS as readonly string[];
    assertEquals(a.includes("rotation"), true);
    assertEquals(a.includes("recovery"), true);
    assertEquals(a.includes("escrow_deposit"), true);
    assertEquals(a.includes("escrow_release"), true);
    assertEquals(a.includes("member_removal"), true);
    assertEquals(a.includes("grant_cross_workspace"), true);
    assertEquals(a.includes("revoke_cross_workspace"), true);
  });

  await t.step("5 re-encryption grant statuses", () => {
    assertEquals(REENCRYPT_GRANT_STATUSES.length, 5);
    assertEquals(REENCRYPT_GRANT_STATUSES[0], "pending_approval");
    assertEquals(REENCRYPT_GRANT_STATUSES[2], "active");
  });
});

Deno.test("Access Audit and Downloads", async (t) => {
  await t.step("4 access audit verdicts", () => {
    assertEquals(ACCESS_AUDIT_VERDICTS.length, 4);
    assertEquals(ACCESS_AUDIT_VERDICTS[0], "permitted");
    assertEquals(ACCESS_AUDIT_VERDICTS[3], "revoked_after_access");
  });

  await t.step("5 download limitations", () => {
    assertEquals(DOWNLOAD_LIMITATIONS.length, 5);
    const d = DOWNLOAD_LIMITATIONS as readonly string[];
    assertEquals(d.includes("none"), true);
    assertEquals(d.includes("view_only"), true);
    assertEquals(d.includes("watermarked"), true);
    assertEquals(d.includes("time_limited"), true);
    assertEquals(d.includes("device_locked"), true);
  });
});

Deno.test("Sharing RPC", async (t) => {
  await t.step("16 endpoints", () => {
    assertEquals(SHARING_RPC_COUNT, 16);
  });

  await t.step("includes share CRUD + audit", () => {
    assertExists(SHARING_RPC.listShares);
    assertExists(SHARING_RPC.createShare);
    assertExists(SHARING_RPC.revokeShare);
    assertExists(SHARING_RPC.getShareAudit);
  });

  await t.step("includes request flow", () => {
    assertExists(SHARING_RPC.requestAccess);
    assertExists(SHARING_RPC.approveRequest);
    assertExists(SHARING_RPC.rejectRequest);
  });

  await t.step("includes key lifecycle", () => {
    assertExists(SHARING_RPC.rotateKey);
    assertExists(SHARING_RPC.recoverKey);
    assertExists(SHARING_RPC.depositEscrow);
    assertExists(SHARING_RPC.releaseEscrow);
    assertExists(SHARING_RPC.removeMember);
  });

  await t.step("includes re-encryption grants", () => {
    assertExists(SHARING_RPC.createReencryptGrant);
    assertExists(SHARING_RPC.approveReencryptGrant);
    assertExists(SHARING_RPC.revokeReencryptGrant);
  });
});

Deno.test("Interface contracts compile", async (t) => {
  await t.step("ShareRecord interface", () => {
    const s: ShareRecord = {
      id: "s1",
      workspaceId: "w1",
      documentId: "d1",
      direction: "outgoing",
      status: "active",
      purpose: "compliance",
      recipientWorkspaceId: "w2",
      expiresAt: "2026-08-14T00:00:00Z",
      downloadLimitation: "view_only",
      accessCount: 3,
      lastAccessedAt: "2026-07-14T10:00:00Z",
    };
    assertEquals(s.direction, "outgoing");
    assertEquals(s.downloadLimitation, "view_only");
  });

  await t.step("ReencryptionGrant interface", () => {
    const g: ReencryptionGrant = {
      id: "g1",
      sourceWorkspaceId: "w1",
      targetWorkspaceId: "w2",
      documentId: "d1",
      status: "approved",
      grantedBy: "u1",
      approvedBy: "u2",
      sourceKeyFingerprint: "sha256:src",
      targetKeyFingerprint: "sha256:tgt",
    };
    assertEquals(g.status, "approved");
    assertEquals(g.sourceKeyFingerprint, "sha256:src");
  });

  await t.step("KeyLifecycleEvent interface", () => {
    const k: KeyLifecycleEvent = {
      id: "k1",
      workspaceId: "w1",
      action: "rotation",
      keyFingerprint: "sha256:newkey",
      actorId: "u1",
      affectedMembers: ["u2", "u3"],
      reason: "quarterly rotation",
      performedAt: "2026-07-14T00:00:00Z",
    };
    assertEquals(k.action, "rotation");
    assertEquals(k.affectedMembers!.length, 2);
  });

  await t.step("AccessAuditEntry interface", () => {
    const a: AccessAuditEntry = {
      id: "a1",
      shareId: "s1",
      userId: "u1",
      verdict: "permitted",
      accessedAt: "2026-07-14T10:00:00Z",
      ipHash: "abc123",
      deviceFingerprint: "dev001",
    };
    assertEquals(a.verdict, "permitted");
  });
});

Deno.test("Event catalog lockstep", async (t) => {
  await t.step("catalog has >= 299 entries (283 + 16 sharing)", () => {
    assertEquals(EVENT_CATALOG_V1.length >= 299, true);
  });

  await t.step(">= 16 sharing.* events in catalog", () => {
    const sharingEvents = EVENT_CATALOG_V1.filter((e) => e.type.startsWith("sharing."));
    assertEquals(sharingEvents.length >= 16, true);
  });
});
