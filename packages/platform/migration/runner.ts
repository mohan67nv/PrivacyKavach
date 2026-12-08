export const MIGRATION_PHASES = [
  "legacy",
  "expanded",
  "backfilling",
  "dual_write",
  "verified",
  "contracted",
] as const;

export type MigrationPhase = typeof MIGRATION_PHASES[number];

export interface IntegrityGateResult {
  passed: boolean;
  metrics: Record<string, unknown>;
  failures?: string[];
}

export interface MigrationCheckpoint {
  migrationId: string;
  entity: string;
  phase: MigrationPhase;
  metrics: Record<string, unknown>;
}

export interface MigrationPlan {
  id: string;
  entity: string;
  description: string;
  targetPhase: MigrationPhase;
}

export interface MigrationAdapter {
  loadCheckpoint(plan: MigrationPlan): Promise<MigrationCheckpoint | null>;
  executePhase(plan: MigrationPlan, phase: MigrationPhase): Promise<void>;
  verify(
    plan: MigrationPlan,
    phase: MigrationPhase,
  ): Promise<IntegrityGateResult>;
  saveCheckpoint(checkpoint: MigrationCheckpoint): Promise<void>;
  emit(
    type: "migration.step_completed" | "migration.integrity_failed",
    payload: Record<string, unknown>,
  ): Promise<void>;
}

export class MigrationIntegrityError extends Error {
  constructor(
    readonly phase: MigrationPhase,
    readonly result: IntegrityGateResult,
  ) {
    super(`Migration integrity gate failed at ${phase}`);
    this.name = "MigrationIntegrityError";
  }
}

export async function runMigration(
  plan: MigrationPlan,
  adapter: MigrationAdapter,
): Promise<MigrationCheckpoint> {
  const checkpoint = await adapter.loadCheckpoint(plan) ?? {
    migrationId: plan.id,
    entity: plan.entity,
    phase: "legacy" as const,
    metrics: {},
  };
  assertCheckpoint(plan, checkpoint);

  const currentIndex = MIGRATION_PHASES.indexOf(checkpoint.phase);
  const targetIndex = MIGRATION_PHASES.indexOf(plan.targetPhase);
  if (targetIndex < currentIndex) {
    throw new Error(
      "Forward runner cannot move a migration backwards; use an explicit rollback plan",
    );
  }

  let latest = checkpoint;
  for (
    const phase of MIGRATION_PHASES.slice(currentIndex + 1, targetIndex + 1)
  ) {
    await adapter.executePhase(plan, phase);
    const result = await adapter.verify(plan, phase);
    if (!result.passed) {
      await adapter.emit("migration.integrity_failed", {
        migration_id: plan.id,
        entity: plan.entity,
        phase,
        metrics: result.metrics,
        failures: result.failures ?? [],
      });
      throw new MigrationIntegrityError(phase, result);
    }

    latest = {
      migrationId: plan.id,
      entity: plan.entity,
      phase,
      metrics: result.metrics,
    };
    await adapter.saveCheckpoint(latest);
    await adapter.emit("migration.step_completed", {
      migration_id: plan.id,
      entity: plan.entity,
      phase,
      metrics: result.metrics,
    });
  }

  return latest;
}

function assertCheckpoint(
  plan: MigrationPlan,
  checkpoint: MigrationCheckpoint,
): void {
  if (checkpoint.migrationId !== plan.id || checkpoint.entity !== plan.entity) {
    throw new Error(
      "Migration checkpoint does not belong to the requested plan",
    );
  }
  if (!MIGRATION_PHASES.includes(checkpoint.phase)) {
    throw new Error(`Unknown migration phase: ${checkpoint.phase}`);
  }
}
