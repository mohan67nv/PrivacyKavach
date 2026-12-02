// =============================================================================
// Platform S5.2 — Connected Systems · Deno contract tests
// =============================================================================
import {
  assertEquals,
  assertExists,
} from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  CONNECTOR_PROVIDERS,
  CONNECTOR_MATURITIES,
  CONNECTOR_STATUSES,
  CREDENTIAL_TYPES,
  SYNC_FREQUENCIES,
  HEALTH_STATUSES,
  DATA_FLOW_DIRECTIONS,
  PROCESSING_PURPOSES,
  RESIDENCY_REGIONS,
  RECOVERY_ACTIONS,
  CONNECTED_SYSTEMS_RPC,
  CONNECTED_SYSTEMS_RPC_COUNT,
  type ConnectorConfig,
  type SyncHistoryEntry,
  type ConnectorHealth,
  type DataFlow,
  type VendorInfo,
  type ProcessingActivity,
  type CredentialState,
} from "../../packages/platform/connected-systems/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("Connector Providers", async (t) => {
  await t.step("6 providers", () => {
    assertEquals(CONNECTOR_PROVIDERS.length, 6);
    const p = CONNECTOR_PROVIDERS as readonly string[];
    assertEquals(p.includes("google_drive"), true);
    assertEquals(p.includes("gmail"), true);
    assertEquals(p.includes("onedrive"), true);
    assertEquals(p.includes("dropbox"), true);
    assertEquals(p.includes("sharepoint"), true);
    assertEquals(p.includes("outlook"), true);
  });
});

Deno.test("Connector Maturities", async (t) => {
  await t.step("4 maturity levels", () => {
    assertEquals(CONNECTOR_MATURITIES.length, 4);
    const m = CONNECTOR_MATURITIES as readonly string[];
    assertEquals(m.includes("ready"), true);
    assertEquals(m.includes("beta"), true);
    assertEquals(m.includes("preview"), true);
    assertEquals(m.includes("early_access"), true);
  });
});

Deno.test("Connector Statuses", async (t) => {
  await t.step("6 statuses", () => {
    assertEquals(CONNECTOR_STATUSES.length, 6);
    const s = CONNECTOR_STATUSES as readonly string[];
    assertEquals(s.includes("connected"), true);
    assertEquals(s.includes("disconnected"), true);
    assertEquals(s.includes("error"), true);
    assertEquals(s.includes("syncing"), true);
    assertEquals(s.includes("paused"), true);
    assertEquals(s.includes("removing"), true);
  });
});

Deno.test("Credential Types", async (t) => {
  await t.step("3 credential types", () => {
    assertEquals(CREDENTIAL_TYPES.length, 3);
    const c = CREDENTIAL_TYPES as readonly string[];
    assertEquals(c.includes("oauth2"), true);
    assertEquals(c.includes("api_key"), true);
    assertEquals(c.includes("service_account"), true);
  });
});

Deno.test("Sync Frequencies", async (t) => {
  await t.step("5 frequencies", () => {
    assertEquals(SYNC_FREQUENCIES.length, 5);
    const f = SYNC_FREQUENCIES as readonly string[];
    assertEquals(f.includes("realtime"), true);
    assertEquals(f.includes("hourly"), true);
    assertEquals(f.includes("daily"), true);
    assertEquals(f.includes("weekly"), true);
    assertEquals(f.includes("manual"), true);
  });
});

Deno.test("Health Statuses", async (t) => {
  await t.step("4 health statuses", () => {
    assertEquals(HEALTH_STATUSES.length, 4);
    const h = HEALTH_STATUSES as readonly string[];
    assertEquals(h.includes("healthy"), true);
    assertEquals(h.includes("degraded"), true);
    assertEquals(h.includes("unhealthy"), true);
    assertEquals(h.includes("unknown"), true);
  });
});

Deno.test("Data Flow Directions", async (t) => {
  await t.step("3 directions", () => {
    assertEquals(DATA_FLOW_DIRECTIONS.length, 3);
    const d = DATA_FLOW_DIRECTIONS as readonly string[];
    assertEquals(d.includes("inbound"), true);
    assertEquals(d.includes("outbound"), true);
    assertEquals(d.includes("bidirectional"), true);
  });
});

Deno.test("Processing Purposes", async (t) => {
  await t.step("5 purposes", () => {
    assertEquals(PROCESSING_PURPOSES.length, 5);
    const p = PROCESSING_PURPOSES as readonly string[];
    assertEquals(p.includes("compliance"), true);
    assertEquals(p.includes("backup"), true);
    assertEquals(p.includes("analysis"), true);
    assertEquals(p.includes("sharing"), true);
    assertEquals(p.includes("archival"), true);
  });
});

Deno.test("Residency Regions", async (t) => {
  await t.step("5 regions", () => {
    assertEquals(RESIDENCY_REGIONS.length, 5);
    const r = RESIDENCY_REGIONS as readonly string[];
    assertEquals(r.includes("india"), true);
    assertEquals(r.includes("eu"), true);
    assertEquals(r.includes("us"), true);
    assertEquals(r.includes("ap_southeast"), true);
    assertEquals(r.includes("global"), true);
  });
});

Deno.test("Recovery Actions", async (t) => {
  await t.step("4 recovery actions", () => {
    assertEquals(RECOVERY_ACTIONS.length, 4);
    const r = RECOVERY_ACTIONS as readonly string[];
    assertEquals(r.includes("reconnect"), true);
    assertEquals(r.includes("reauthorize"), true);
    assertEquals(r.includes("reset_credentials"), true);
    assertEquals(r.includes("remove_and_readd"), true);
  });
});

Deno.test("RPC endpoints", async (t) => {
  await t.step("14 RPC endpoints", () => {
    assertEquals(CONNECTED_SYSTEMS_RPC_COUNT, 14);
    assertExists(CONNECTED_SYSTEMS_RPC.connectProvider);
    assertExists(CONNECTED_SYSTEMS_RPC.disconnectProvider);
    assertExists(CONNECTED_SYSTEMS_RPC.getProviderStatus);
    assertExists(CONNECTED_SYSTEMS_RPC.listConnectedSystems);
    assertExists(CONNECTED_SYSTEMS_RPC.getSyncHistory);
    assertExists(CONNECTED_SYSTEMS_RPC.triggerSync);
    assertExists(CONNECTED_SYSTEMS_RPC.pauseSync);
    assertExists(CONNECTED_SYSTEMS_RPC.resumeSync);
    assertExists(CONNECTED_SYSTEMS_RPC.getHealth);
    assertExists(CONNECTED_SYSTEMS_RPC.getDataFlows);
    assertExists(CONNECTED_SYSTEMS_RPC.updateFrequency);
    assertExists(CONNECTED_SYSTEMS_RPC.getVendorInfo);
    assertExists(CONNECTED_SYSTEMS_RPC.getProcessingActivities);
    assertExists(CONNECTED_SYSTEMS_RPC.initiateRecovery);
  });
});

Deno.test("Interfaces compile", async (t) => {
  await t.step("ConnectorConfig shape", () => {
    const cfg: ConnectorConfig = {
      id: "test",
      workspaceId: "ws1",
      provider: "google_drive",
      maturity: "ready",
      status: "connected",
      credentialType: "oauth2",
      syncFrequency: "daily",
      residencyRegion: "india",
      connectedAt: "2026-01-01T00:00:00Z",
      lastSyncAt: null,
      errorCount: 0,
      metadata: {},
    };
    assertExists(cfg);
  });

  await t.step("SyncHistoryEntry shape", () => {
    const entry: SyncHistoryEntry = {
      id: "test",
      connectorId: "c1",
      workspaceId: "ws1",
      startedAt: "2026-01-01T00:00:00Z",
      completedAt: "2026-01-01T00:01:00Z",
      itemsSynced: 100,
      errorsCount: 0,
      status: "success",
    };
    assertExists(entry);
  });

  await t.step("ConnectorHealth shape", () => {
    const health: ConnectorHealth = {
      connectorId: "c1",
      workspaceId: "ws1",
      status: "healthy",
      lastCheckedAt: "2026-01-01T00:00:00Z",
      uptimePercent: 99.9,
      responseTimeMs: 150,
      consecutiveFailures: 0,
    };
    assertExists(health);
  });

  await t.step("DataFlow shape", () => {
    const flow: DataFlow = {
      id: "test",
      connectorId: "c1",
      workspaceId: "ws1",
      direction: "inbound",
      purpose: "compliance",
      dataCategories: ["documents"],
      volumePerDay: 1000,
      enabled: true,
    };
    assertExists(flow);
  });

  await t.step("VendorInfo shape", () => {
    const vendor: VendorInfo = {
      provider: "google_drive",
      vendorName: "Google LLC",
      dpaUrl: "https://example.com/dpa",
      privacyPolicyUrl: "https://example.com/privacy",
      residencyRegions: ["us", "eu"],
      certifications: ["SOC2"],
      hasDataProcessingAgreement: true,
    };
    assertExists(vendor);
  });

  await t.step("ProcessingActivity shape", () => {
    const activity: ProcessingActivity = {
      id: "test",
      connectorId: "c1",
      workspaceId: "ws1",
      purpose: "compliance",
      legalBasis: "legitimate_interest",
      dataCategories: ["documents"],
      retentionDays: 365,
      crossBorder: false,
    };
    assertExists(activity);
  });

  await t.step("CredentialState shape", () => {
    const cred: CredentialState = {
      connectorId: "c1",
      workspaceId: "ws1",
      credentialType: "oauth2",
      isValid: true,
      expiresAt: "2026-12-31T00:00:00Z",
      lastRefreshedAt: "2026-01-01T00:00:00Z",
      scopes: ["drive.readonly"],
    };
    assertExists(cred);
  });
});

Deno.test("Event catalog includes connector events", async (t) => {
  await t.step("14 S5.2 connector events in catalog", () => {
    const s52Events = [
      "connector.connected", "connector.disconnected",
      "connector.sync_started", "connector.sync_completed", "connector.sync_failed",
      "connector.health_degraded", "connector.health_restored",
      "connector.credential_expired", "connector.credential_refreshed",
      "connector.recovery_initiated", "connector.recovery_completed",
      "connector.paused", "connector.resumed", "connector.removed",
    ];
    const catalogTypes = EVENT_CATALOG_V1.map((e) => e.type);
    for (const evt of s52Events) {
      assertEquals(catalogTypes.includes(evt as never), true, `Missing event: ${evt}`);
    }
    assertEquals(s52Events.length, 14);
  });

  await t.step("key events present", () => {
    const types = EVENT_CATALOG_V1.map((e) => e.type);
    assertEquals(types.includes("connector.connected" as never), true);
    assertEquals(types.includes("connector.disconnected" as never), true);
    assertEquals(types.includes("connector.sync_started" as never), true);
    assertEquals(types.includes("connector.sync_completed" as never), true);
    assertEquals(types.includes("connector.sync_failed" as never), true);
    assertEquals(types.includes("connector.health_degraded" as never), true);
    assertEquals(types.includes("connector.health_restored" as never), true);
    assertEquals(types.includes("connector.credential_expired" as never), true);
    assertEquals(types.includes("connector.credential_refreshed" as never), true);
    assertEquals(types.includes("connector.recovery_initiated" as never), true);
    assertEquals(types.includes("connector.recovery_completed" as never), true);
    assertEquals(types.includes("connector.paused" as never), true);
    assertEquals(types.includes("connector.resumed" as never), true);
    assertEquals(types.includes("connector.removed" as never), true);
  });
});
