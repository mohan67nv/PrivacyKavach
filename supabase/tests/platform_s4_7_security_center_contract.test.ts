// =============================================================================
// Platform S4.7 — Security Center · Deno contract tests
// =============================================================================
import {
  assertEquals,
  assertExists,
} from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  DEVICE_TRUST_LEVELS,
  SESSION_STATUSES,
  ENCRYPTION_CLASSES,
  KEY_RECOVERY_STATUSES,
  RECOMMENDATION_SEVERITIES,
  SECURITY_EVENT_KINDS,
  WIPE_STATUSES,
  SECURITY_CENTER_RPC,
  SECURITY_CENTER_RPC_COUNT,
  type DeviceRecord,
  type SessionRecord,
  type EncryptionIndicator,
  type WhoCanRead,
  type SecurityHistoryEntry,
  type SecurityRecommendation,
  type RemoteWipeOrder,
} from "../../packages/platform/security-center/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("Device Management enums", async (t) => {
  await t.step("5 device trust levels", () => {
    assertEquals(DEVICE_TRUST_LEVELS.length, 5);
    const levels = DEVICE_TRUST_LEVELS as readonly string[];
    assertEquals(levels.includes("trusted"), true);
    assertEquals(levels.includes("verified"), true);
    assertEquals(levels.includes("unverified"), true);
    assertEquals(levels.includes("revoked"), true);
    assertEquals(levels.includes("wiped"), true);
  });

  await t.step("4 wipe statuses", () => {
    assertEquals(WIPE_STATUSES.length, 4);
    const ws = WIPE_STATUSES as readonly string[];
    assertEquals(ws.includes("pending"), true);
    assertEquals(ws.includes("acknowledged"), true);
    assertEquals(ws.includes("completed"), true);
    assertEquals(ws.includes("failed"), true);
  });
});

Deno.test("Session enums", async (t) => {
  await t.step("4 session statuses", () => {
    assertEquals(SESSION_STATUSES.length, 4);
    assertEquals(SESSION_STATUSES[0], "active");
    assertEquals(SESSION_STATUSES[1], "idle");
    assertEquals(SESSION_STATUSES[2], "expired");
    assertEquals(SESSION_STATUSES[3], "revoked");
  });
});

Deno.test("Encryption and Key enums", async (t) => {
  await t.step("4 encryption classes", () => {
    assertEquals(ENCRYPTION_CLASSES.length, 4);
    const ec = ENCRYPTION_CLASSES as readonly string[];
    assertEquals(ec.includes("class_1_server"), true);
    assertEquals(ec.includes("class_2_e2ee"), true);
    assertEquals(ec.includes("class_3_zero_knowledge"), true);
    assertEquals(ec.includes("unencrypted"), true);
  });

  await t.step("4 key recovery statuses", () => {
    assertEquals(KEY_RECOVERY_STATUSES.length, 4);
    const kr = KEY_RECOVERY_STATUSES as readonly string[];
    assertEquals(kr.includes("recoverable"), true);
    assertEquals(kr.includes("escrowed"), true);
    assertEquals(kr.includes("unrecoverable"), true);
    assertEquals(kr.includes("pending_escrow"), true);
  });
});

Deno.test("Recommendations and History enums", async (t) => {
  await t.step("5 recommendation severities", () => {
    assertEquals(RECOMMENDATION_SEVERITIES.length, 5);
    assertEquals(RECOMMENDATION_SEVERITIES[0], "critical");
    assertEquals(RECOMMENDATION_SEVERITIES[4], "informational");
  });

  await t.step("10 security event kinds", () => {
    assertEquals(SECURITY_EVENT_KINDS.length, 10);
    const ek = SECURITY_EVENT_KINDS as readonly string[];
    assertEquals(ek.includes("device_added"), true);
    assertEquals(ek.includes("device_revoked"), true);
    assertEquals(ek.includes("device_wiped"), true);
    assertEquals(ek.includes("session_started"), true);
    assertEquals(ek.includes("session_revoked"), true);
    assertEquals(ek.includes("key_rotated"), true);
    assertEquals(ek.includes("access_granted"), true);
    assertEquals(ek.includes("access_revoked"), true);
    assertEquals(ek.includes("recommendation_issued"), true);
    assertEquals(ek.includes("recommendation_actioned"), true);
  });
});

Deno.test("Security Center RPC", async (t) => {
  await t.step("14 endpoints", () => {
    assertEquals(SECURITY_CENTER_RPC_COUNT, 14);
  });

  await t.step("includes device management", () => {
    assertExists(SECURITY_CENTER_RPC.listDevices);
    assertExists(SECURITY_CENTER_RPC.trustDevice);
    assertExists(SECURITY_CENTER_RPC.revokeDevice);
    assertExists(SECURITY_CENTER_RPC.orderWipe);
    assertExists(SECURITY_CENTER_RPC.acknowledgeWipe);
  });

  await t.step("includes session management", () => {
    assertExists(SECURITY_CENTER_RPC.listSessions);
    assertExists(SECURITY_CENTER_RPC.revokeSession);
  });

  await t.step("includes encryption + who-can-read + history + recommendations", () => {
    assertExists(SECURITY_CENTER_RPC.getEncryptionIndicators);
    assertExists(SECURITY_CENTER_RPC.getWhoCanRead);
    assertExists(SECURITY_CENTER_RPC.getSecurityHistory);
    assertExists(SECURITY_CENTER_RPC.getRecommendations);
    assertExists(SECURITY_CENTER_RPC.dismissRecommendation);
    assertExists(SECURITY_CENTER_RPC.getCrossWorkspaceState);
    assertExists(SECURITY_CENTER_RPC.getOfflineState);
  });
});

Deno.test("Interface contracts compile", async (t) => {
  await t.step("DeviceRecord interface", () => {
    const d: DeviceRecord = {
      id: "d1",
      workspaceId: "w1",
      userId: "u1",
      name: "iPhone 15",
      trustLevel: "trusted",
      lastSeenAt: "2026-07-14T00:00:00Z",
      enrolledAt: "2026-01-01T00:00:00Z",
      publicKeyFingerprint: "sha256:abc",
      platform: "ios",
    };
    assertEquals(d.trustLevel, "trusted");
    assertEquals(d.platform, "ios");
  });

  await t.step("SessionRecord interface", () => {
    const s: SessionRecord = {
      id: "s1",
      deviceId: "d1",
      userId: "u1",
      workspaceId: "w1",
      status: "active",
      startedAt: "2026-07-14T00:00:00Z",
      lastActiveAt: "2026-07-14T01:00:00Z",
      ipAddress: "192.168.1.1",
      userAgent: "Mozilla/5.0",
    };
    assertEquals(s.status, "active");
  });

  await t.step("EncryptionIndicator interface", () => {
    const e: EncryptionIndicator = {
      documentId: "doc1",
      workspaceId: "w1",
      encryptionClass: "class_2_e2ee",
      keyVersion: 3,
      recoveryStatus: "escrowed",
    };
    assertEquals(e.encryptionClass, "class_2_e2ee");
    assertEquals(e.keyVersion, 3);
  });

  await t.step("WhoCanRead interface", () => {
    const w: WhoCanRead = {
      documentId: "doc1",
      workspaceId: "w1",
      principalId: "u1",
      principalType: "user",
      grantedAt: "2026-07-14T00:00:00Z",
      expiresAt: null,
    };
    assertEquals(w.principalType, "user");
    assertEquals(w.expiresAt, null);
  });

  await t.step("SecurityHistoryEntry interface", () => {
    const h: SecurityHistoryEntry = {
      id: "h1",
      workspaceId: "w1",
      eventKind: "device_revoked",
      actorId: "u1",
      targetId: "d1",
      occurredAt: "2026-07-14T00:00:00Z",
      metadata: { reason: "lost" },
    };
    assertEquals(h.eventKind, "device_revoked");
  });

  await t.step("SecurityRecommendation interface", () => {
    const r: SecurityRecommendation = {
      id: "r1",
      workspaceId: "w1",
      severity: "high",
      title: "Enable 2FA",
      description: "Two-factor authentication is not enabled",
      actionUrl: "/settings/security",
      dismissed: false,
      createdAt: "2026-07-14T00:00:00Z",
    };
    assertEquals(r.severity, "high");
    assertEquals(r.dismissed, false);
  });

  await t.step("RemoteWipeOrder interface", () => {
    const w: RemoteWipeOrder = {
      id: "rw1",
      deviceId: "d1",
      workspaceId: "w1",
      orderedBy: "u1",
      status: "pending",
      orderedAt: "2026-07-14T00:00:00Z",
      acknowledgedAt: null,
      completedAt: null,
    };
    assertEquals(w.status, "pending");
    assertEquals(w.acknowledgedAt, null);
  });
});

Deno.test("Event catalog lockstep", async (t) => {
  await t.step("catalog has >= 297 entries (283 + 14 security events)", () => {
    assertEquals(EVENT_CATALOG_V1.length >= 297, true);
  });

  await t.step(">= 14 security.* events in catalog", () => {
    const secEvents = EVENT_CATALOG_V1.filter((e) => e.type.startsWith("security."));
    assertEquals(secEvents.length >= 14, true);
  });
});
