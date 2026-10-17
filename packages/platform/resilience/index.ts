// =============================================================================
// Platform · Resilience + Disaster Recovery (S6.2) — Contracts.
//
// THE FROZEN CONSTRAINT: Every degradation target must have drill coverage.
// AI/R2/realtime/connector/job degradation drills pass; Postgres/R2/event-log/
// key-boundary backup policy meets approved RPO/RTO; full restore and every
// rebuildable projection equivalence drill pass.
// =============================================================================

// ─── Degradation Targets ────────────────────────────────────────────────────

export const DEGRADATION_TARGETS = [
  "ai_gateway",
  "r2_storage",
  "realtime_ws",
  "connector_sync",
  "job_queue",
] as const;
export type DegradationTarget = (typeof DEGRADATION_TARGETS)[number];

// ─── Degradation Modes ──────────────────────────────────────────────────────

export const DEGRADATION_MODES = [
  "healthy",
  "degraded",
  "circuit_open",
  "failover",
  "manual_bypass",
] as const;
export type DegradationMode = (typeof DEGRADATION_MODES)[number];

// ─── Drill Types ────────────────────────────────────────────────────────────

export const DRILL_TYPES = [
  "failover",
  "degradation",
  "restore",
  "projection_rebuild",
  "chaos",
] as const;
export type DrillType = (typeof DRILL_TYPES)[number];

// ─── Drill Statuses ─────────────────────────────────────────────────────────

export const DRILL_STATUSES = [
  "scheduled",
  "running",
  "passed",
  "failed",
  "cancelled",
] as const;
export type DrillStatus = (typeof DRILL_STATUSES)[number];

// ─── Backup Targets ─────────────────────────────────────────────────────────

export const BACKUP_TARGETS = [
  "postgres",
  "r2_objects",
  "event_log",
  "key_boundary",
  "vault_metadata",
] as const;
export type BackupTarget = (typeof BACKUP_TARGETS)[number];

// ─── Backup Statuses ────────────────────────────────────────────────────────

export const BACKUP_STATUSES = [
  "scheduled",
  "in_progress",
  "completed",
  "failed",
  "verified",
] as const;
export type BackupStatus = (typeof BACKUP_STATUSES)[number];

// ─── RPO/RTO Classes ────────────────────────────────────────────────────────

export const RPO_RTO_CLASSES = [
  "critical_1h",
  "standard_4h",
  "relaxed_24h",
  "archival_72h",
] as const;
export type RpoRtoClass = (typeof RPO_RTO_CLASSES)[number];

// ─── Restore Stages ─────────────────────────────────────────────────────────

export const RESTORE_STAGES = [
  "initiated",
  "validating",
  "restoring",
  "verifying",
  "completed",
  "failed",
] as const;
export type RestoreStage = (typeof RESTORE_STAGES)[number];

// ─── RPC Endpoints ──────────────────────────────────────────────────────────

export const RESILIENCE_RPC = {
  runDrill: "platform.run_drill",
  getDrillStatus: "platform.get_drill_status",
  listDrills: "platform.list_drills",
  setDegradationMode: "platform.set_degradation_mode",
  getDegradationStatus: "platform.get_degradation_status",
  createBackupPolicy: "platform.create_backup_policy",
  getBackupStatus: "platform.get_backup_status",
  listBackups: "platform.list_backups",
  initiateRestore: "platform.initiate_restore",
  getRestoreStatus: "platform.get_restore_status",
  verifyProjectionEquivalence: "platform.verify_projection_equivalence",
  getRpoRtoCompliance: "platform.get_rpo_rto_compliance",
  acknowledgeOutage: "platform.acknowledge_outage",
  getResilienceReport: "platform.get_resilience_report",
} as const;

export const RESILIENCE_RPC_COUNT = Object.keys(RESILIENCE_RPC).length; // 14

// ─── Interfaces ─────────────────────────────────────────────────────────────

export interface DegradationState {
  id: string;
  target: DegradationTarget;
  mode: DegradationMode;
  reason?: string;
  detected_at: string;
  resolved_at?: string;
  acknowledged_by?: string;
  created_at: string;
  updated_at: string;
}

export interface DrillExecution {
  id: string;
  workspace_id?: string;
  drill_type: DrillType;
  target: DegradationTarget | BackupTarget;
  status: DrillStatus;
  started_at?: string;
  completed_at?: string;
  result_summary?: string;
  initiated_by: string;
  created_at: string;
  updated_at: string;
}

export interface BackupPolicy {
  id: string;
  target: BackupTarget;
  rpo_rto_class: RpoRtoClass;
  schedule_cron: string;
  retention_days: number;
  enabled: boolean;
  last_successful_at?: string;
  created_at: string;
  updated_at: string;
}

export interface BackupRecord {
  id: string;
  policy_id: string;
  target: BackupTarget;
  status: BackupStatus;
  size_bytes?: number;
  started_at: string;
  completed_at?: string;
  verified_at?: string;
  error_message?: string;
  created_at: string;
}

export interface RestoreProcess {
  id: string;
  backup_record_id: string;
  target: BackupTarget;
  stage: RestoreStage;
  initiated_by: string;
  started_at: string;
  completed_at?: string;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectionEquivalence {
  projection_name: string;
  source_count: number;
  rebuilt_count: number;
  is_equivalent: boolean;
  drift_details?: string;
  verified_at: string;
}

export interface RpoRtoStatus {
  target: BackupTarget;
  rpo_rto_class: RpoRtoClass;
  last_backup_at?: string;
  rpo_met: boolean;
  rto_estimate_seconds: number;
  compliant: boolean;
}
