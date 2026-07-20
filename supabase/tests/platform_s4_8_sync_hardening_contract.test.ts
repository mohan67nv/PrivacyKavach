// =============================================================================
// Platform S4.8 — Sync Hardening + M4 · Deno contract tests
// =============================================================================
import { assertEquals, assertExists } from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  PROPAGATION_TARGETS, PROPAGATION_STATUSES,
  OFFBOARDING_STAGES, DEVICE_CONNECTIVITY,
  SYNC_HARDENING_RPC, SYNC_HARDENING_RPC_COUNT,
  type EventPropagation, type OffboardingProcess, type SyncHardeningState,
} from "../../packages/platform/sync/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("Propagation enums", async (t) => {
  await t.step("7 propagation targets", () => {
    assertEquals(PROPAGATION_TARGETS.length, 7);
    const targets = PROPAGATION_TARGETS as readonly string[];
    assertEquals(targets.includes("vault"), true);
    assertEquals(targets.includes("score"), true);
    assertEquals(targets.includes("activity"), true);
    assertEquals(targets.includes("search"), true);
    assertEquals(targets.includes("ai"), true);
    assertEquals(targets.includes("reports"), true);
    assertEquals(targets.includes("notifications"), true);
  });
  await t.step("5 propagation statuses", () => {
    assertEquals(PROPAGATION_STATUSES.length, 5);
    assertEquals(PROPAGATION_STATUSES[0], "pending");
    assertEquals(PROPAGATION_STATUSES[2], "delivered");
  });
});

Deno.test("Offboarding and connectivity", async (t) => {
  await t.step("6 offboarding stages", () => {
    assertEquals(OFFBOARDING_STAGES.length, 6);
    assertEquals(OFFBOARDING_STAGES[0], "initiated");
    assertEquals(OFFBOARDING_STAGES[5], "completed");
  });
  await t.step("4 connectivity states", () => {
    assertEquals(DEVICE_CONNECTIVITY.length, 4);
    const c = DEVICE_CONNECTIVITY as readonly string[];
    assertEquals(c.includes("online"), true);
    assertEquals(c.includes("offline"), true);
    assertEquals(c.includes("intermittent"), true);
    assertEquals(c.includes("airplane_mode"), true);
  });
});

Deno.test("Sync Hardening RPC", async (t) => {
  await t.step("10 endpoints", () => { assertEquals(SYNC_HARDENING_RPC_COUNT, 10); });
  await t.step("propagation ops", () => {
    assertExists(SYNC_HARDENING_RPC.getPropagationStatus);
    assertExists(SYNC_HARDENING_RPC.retryPropagation);
    assertExists(SYNC_HARDENING_RPC.listPropagationFailures);
  });
  await t.step("offboarding ops", () => {
    assertExists(SYNC_HARDENING_RPC.initiateOffboarding);
    assertExists(SYNC_HARDENING_RPC.getOffboardingStatus);
  });
  await t.step("device ops", () => {
    assertExists(SYNC_HARDENING_RPC.getDeviceConnectivity);
    assertExists(SYNC_HARDENING_RPC.flushOfflineQueue);
    assertExists(SYNC_HARDENING_RPC.forceSync);
    assertExists(SYNC_HARDENING_RPC.getHardeningState);
  });
});

Deno.test("Interface contracts", async (t) => {
  await t.step("EventPropagation", () => {
    const p: EventPropagation = { id: "p1", eventId: "e1", target: "vault", status: "delivered", attempts: 1, deliveredAt: "2026-07-14T00:01:00Z", sloMs: 5000, actualMs: 1200 };
    assertEquals(p.target, "vault");
    assertEquals(p.actualMs, 1200);
  });
  await t.step("OffboardingProcess", () => {
    const o: OffboardingProcess = { id: "o1", workspaceId: "w1", userId: "u1", stage: "access_evicted", keysRevoked: true, sessionsTerminated: true, cacheWiped: true, accessEvicted: true, initiatedAt: "2026-07-14T00:00:00Z" };
    assertEquals(o.stage, "access_evicted");
    assertEquals(o.keysRevoked, true);
  });
  await t.step("SyncHardeningState", () => {
    const s: SyncHardeningState = { deviceId: "d1", workspaceId: "w1", connectivity: "offline", pendingOpsCount: 5, conflictCount: 1, lastSyncedAt: "2026-07-14T00:00:00Z", offlineQueueSize: 50 };
    assertEquals(s.connectivity, "offline");
    assertEquals(s.offlineQueueSize, 50);
  });
});

Deno.test("Event catalog includes sync events", async (t) => {
  await t.step(">= 14 sync.* events in catalog", () => {
    const syncEvents = EVENT_CATALOG_V1.filter((e) => e.type.startsWith("sync."));
    assertEquals(syncEvents.length >= 14, true);
  });
});
