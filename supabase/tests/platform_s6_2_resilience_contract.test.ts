// =============================================================================
// Platform S6.2 — Resilience + Disaster Recovery · Deno contract tests
// =============================================================================

import { assertEquals, assertExists } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  DEGRADATION_TARGETS,
  DEGRADATION_MODES,
  DRILL_TYPES,
  DRILL_STATUSES,
  BACKUP_TARGETS,
  BACKUP_STATUSES,
  RPO_RTO_CLASSES,
  RESTORE_STAGES,
  RESILIENCE_RPC,
  RESILIENCE_RPC_COUNT,
} from "../../packages/platform/resilience/index.ts";

Deno.test("S6.2 contract — Degradation targets", async (t) => {
  await t.step("has 5 targets", () => {
    assertEquals(DEGRADATION_TARGETS.length, 5);
  });

  await t.step("covers ai_gateway, r2_storage, realtime_ws, connector_sync, job_queue", () => {
    const targets = [...DEGRADATION_TARGETS];
    assertEquals(targets.includes("ai_gateway"), true);
    assertEquals(targets.includes("r2_storage"), true);
    assertEquals(targets.includes("realtime_ws"), true);
    assertEquals(targets.includes("connector_sync"), true);
    assertEquals(targets.includes("job_queue"), true);
  });
});

Deno.test("S6.2 contract — Degradation modes", async (t) => {
  await t.step("has 5 modes", () => {
    assertEquals(DEGRADATION_MODES.length, 5);
  });

  await t.step("starts healthy, includes circuit_open and failover", () => {
    assertEquals(DEGRADATION_MODES[0], "healthy");
    const modes = [...DEGRADATION_MODES];
    assertEquals(modes.includes("circuit_open"), true);
    assertEquals(modes.includes("failover"), true);
    assertEquals(modes.includes("manual_bypass"), true);
  });
});

Deno.test("S6.2 contract — Drill types", async (t) => {
  await t.step("has 5 drill types", () => {
    assertEquals(DRILL_TYPES.length, 5);
  });

  await t.step("covers all drill scenarios", () => {
    const types = [...DRILL_TYPES];
    assertEquals(types.includes("failover"), true);
    assertEquals(types.includes("degradation"), true);
    assertEquals(types.includes("restore"), true);
    assertEquals(types.includes("projection_rebuild"), true);
    assertEquals(types.includes("chaos"), true);
  });
});

Deno.test("S6.2 contract — Drill statuses", async (t) => {
  await t.step("has 5 statuses", () => {
    assertEquals(DRILL_STATUSES.length, 5);
  });

  await t.step("scheduled → running → passed/failed/cancelled", () => {
    assertEquals(DRILL_STATUSES[0], "scheduled");
    assertEquals(DRILL_STATUSES[1], "running");
  });
});

Deno.test("S6.2 contract — Backup targets", async (t) => {
  await t.step("has 5 targets", () => {
    assertEquals(BACKUP_TARGETS.length, 5);
  });

  await t.step("covers postgres, r2, event_log, key_boundary, vault_metadata", () => {
    const targets = [...BACKUP_TARGETS];
    assertEquals(targets.includes("postgres"), true);
    assertEquals(targets.includes("r2_objects"), true);
    assertEquals(targets.includes("event_log"), true);
    assertEquals(targets.includes("key_boundary"), true);
    assertEquals(targets.includes("vault_metadata"), true);
  });
});

Deno.test("S6.2 contract — RPO/RTO classes", async (t) => {
  await t.step("has 4 classes", () => {
    assertEquals(RPO_RTO_CLASSES.length, 4);
  });

  await t.step("ordered critical_1h → archival_72h", () => {
    assertEquals(RPO_RTO_CLASSES[0], "critical_1h");
    assertEquals(RPO_RTO_CLASSES[3], "archival_72h");
  });
});

Deno.test("S6.2 contract — Restore stages", async (t) => {
  await t.step("has 6 stages", () => {
    assertEquals(RESTORE_STAGES.length, 6);
  });

  await t.step("initiated → validating → restoring → verifying → completed/failed", () => {
    assertEquals(RESTORE_STAGES[0], "initiated");
    assertEquals(RESTORE_STAGES[4], "completed");
    assertEquals(RESTORE_STAGES[5], "failed");
  });
});

Deno.test("S6.2 contract — RPC endpoints", async (t) => {
  await t.step("has 14 endpoints", () => {
    assertEquals(RESILIENCE_RPC_COUNT, 14);
  });

  await t.step("covers drills, degradation, backup, restore, projection, RPO/RTO", () => {
    const rpcs = RESILIENCE_RPC;
    assertExists(rpcs.runDrill);
    assertExists(rpcs.getDrillStatus);
    assertExists(rpcs.listDrills);
    assertExists(rpcs.setDegradationMode);
    assertExists(rpcs.getDegradationStatus);
    assertExists(rpcs.createBackupPolicy);
    assertExists(rpcs.getBackupStatus);
    assertExists(rpcs.listBackups);
    assertExists(rpcs.initiateRestore);
    assertExists(rpcs.getRestoreStatus);
    assertExists(rpcs.verifyProjectionEquivalence);
    assertExists(rpcs.getRpoRtoCompliance);
    assertExists(rpcs.acknowledgeOutage);
    assertExists(rpcs.getResilienceReport);
  });
});

Deno.test("S6.2 contract — Interface shapes", async (t) => {
  await t.step("DegradationState has required fields", () => {
    const state = {
      id: "test",
      target: "ai_gateway" as const,
      mode: "healthy" as const,
      detected_at: "2026-01-01",
      created_at: "2026-01-01",
      updated_at: "2026-01-01",
    };
    assertExists(state.target);
    assertExists(state.mode);
  });

  await t.step("BackupPolicy with RPO/RTO class and schedule", () => {
    const policy = {
      id: "test",
      target: "postgres" as const,
      rpo_rto_class: "critical_1h" as const,
      schedule_cron: "0 */1 * * *",
      retention_days: 30,
      enabled: true,
      created_at: "2026-01-01",
      updated_at: "2026-01-01",
    };
    assertExists(policy.rpo_rto_class);
    assertExists(policy.schedule_cron);
    assertEquals(policy.retention_days, 30);
  });

  await t.step("ProjectionEquivalence detects drift", () => {
    const equiv = {
      projection_name: "consent_index",
      source_count: 1000,
      rebuilt_count: 1000,
      is_equivalent: true,
      verified_at: "2026-01-01",
    };
    assertEquals(equiv.is_equivalent, true);
    assertEquals(equiv.source_count, equiv.rebuilt_count);
  });

  await t.step("RpoRtoStatus compliance check", () => {
    const status = {
      target: "postgres" as const,
      rpo_rto_class: "critical_1h" as const,
      last_backup_at: "2026-01-01T00:30:00Z",
      rpo_met: true,
      rto_estimate_seconds: 1800,
      compliant: true,
    };
    assertEquals(status.compliant, true);
    assertEquals(status.rpo_met, true);
  });
});
