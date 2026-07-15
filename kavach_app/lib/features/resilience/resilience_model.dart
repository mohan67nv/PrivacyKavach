/// Platform S6.2 — Resilience + Disaster Recovery · Flutter domain model
library;

import 'package:flutter_riverpod/flutter_riverpod.dart';

// ─── Enums ───────────────────────────────────────────────────────────────────

enum DegradationTarget { aiGateway, r2Storage, realtimeWs, connectorSync, jobQueue }

enum DegradationMode { healthy, degraded, circuitOpen, failover, manualBypass }

enum DrillType { failover, degradation, restore, projectionRebuild, chaos }

enum DrillStatus { scheduled, running, passed, failed, cancelled }

enum BackupTarget { postgres, r2Objects, eventLog, keyBoundary, vaultMetadata }

enum BackupStatus { scheduled, inProgress, completed, failed, verified }

enum RpoRtoClass { critical1h, standard4h, relaxed24h, archival72h }

enum RestoreStage { initiated, validating, restoring, verifying, completed, failed }

// ─── Constants ───────────────────────────────────────────────────────────────

/// S6.2 §11.2: "AI/R2/realtime/connector/job degradation drills pass"
const kDegradationTargetCount = 5;
const kDegradationModeCount = 5;
const kDrillTypeCount = 5;
const kBackupTargetCount = 5;
const kRpoRtoClassCount = 4;
const kRestoreStageCount = 6;
const kResilienceRpcCount = 14;
const kResilienceEventCount = 14;
const kResiliencePreferenceCount = 4;

// ─── Models ──────────────────────────────────────────────────────────────────

class DegradationState {
  const DegradationState({
    required this.id,
    required this.target,
    required this.mode,
    this.reason,
    required this.detectedAt,
    this.resolvedAt,
    this.acknowledgedBy,
    required this.createdAt,
    required this.updatedAt,
  });

  final String id;
  final DegradationTarget target;
  final DegradationMode mode;
  final String? reason;
  final DateTime detectedAt;
  final DateTime? resolvedAt;
  final String? acknowledgedBy;
  final DateTime createdAt;
  final DateTime updatedAt;

  bool get isHealthy => mode == DegradationMode.healthy;
  bool get isDegraded => mode != DegradationMode.healthy;
  bool get isCircuitOpen => mode == DegradationMode.circuitOpen;
  bool get isResolved => resolvedAt != null;
  bool get isAcknowledged => acknowledgedBy != null;
}

class DrillExecution {
  const DrillExecution({
    required this.id,
    this.workspaceId,
    required this.drillType,
    required this.target,
    required this.status,
    this.startedAt,
    this.completedAt,
    this.resultSummary,
    required this.initiatedBy,
    required this.createdAt,
    required this.updatedAt,
  });

  final String id;
  final String? workspaceId;
  final DrillType drillType;
  final String target;
  final DrillStatus status;
  final DateTime? startedAt;
  final DateTime? completedAt;
  final String? resultSummary;
  final String initiatedBy;
  final DateTime createdAt;
  final DateTime updatedAt;

  bool get isPassed => status == DrillStatus.passed;
  bool get isFailed => status == DrillStatus.failed;
  bool get isRunning => status == DrillStatus.running;
  bool get isComplete =>
      status == DrillStatus.passed ||
      status == DrillStatus.failed ||
      status == DrillStatus.cancelled;
}

class BackupPolicy {
  const BackupPolicy({
    required this.id,
    required this.target,
    required this.rpoRtoClass,
    required this.scheduleCron,
    required this.retentionDays,
    required this.enabled,
    this.lastSuccessfulAt,
    required this.createdAt,
    required this.updatedAt,
  });

  final String id;
  final BackupTarget target;
  final RpoRtoClass rpoRtoClass;
  final String scheduleCron;
  final int retentionDays;
  final bool enabled;
  final DateTime? lastSuccessfulAt;
  final DateTime createdAt;
  final DateTime updatedAt;

  bool get isActive => enabled;
  bool get isCritical => rpoRtoClass == RpoRtoClass.critical1h;
  bool get hasRunSuccessfully => lastSuccessfulAt != null;
}

class BackupRecord {
  const BackupRecord({
    required this.id,
    required this.policyId,
    required this.target,
    required this.status,
    this.sizeBytes,
    required this.startedAt,
    this.completedAt,
    this.verifiedAt,
    this.errorMessage,
    required this.createdAt,
  });

  final String id;
  final String policyId;
  final BackupTarget target;
  final BackupStatus status;
  final int? sizeBytes;
  final DateTime startedAt;
  final DateTime? completedAt;
  final DateTime? verifiedAt;
  final String? errorMessage;
  final DateTime createdAt;

  bool get isCompleted => status == BackupStatus.completed;
  bool get isVerified => status == BackupStatus.verified;
  bool get hasFailed => status == BackupStatus.failed;
}

class RestoreProcess {
  const RestoreProcess({
    required this.id,
    required this.backupRecordId,
    required this.target,
    required this.stage,
    required this.initiatedBy,
    required this.startedAt,
    this.completedAt,
    this.errorMessage,
    required this.createdAt,
    required this.updatedAt,
  });

  final String id;
  final String backupRecordId;
  final BackupTarget target;
  final RestoreStage stage;
  final String initiatedBy;
  final DateTime startedAt;
  final DateTime? completedAt;
  final String? errorMessage;
  final DateTime createdAt;
  final DateTime updatedAt;

  bool get isComplete => stage == RestoreStage.completed;
  bool get hasFailed => stage == RestoreStage.failed;
  bool get isInProgress =>
      stage == RestoreStage.validating ||
      stage == RestoreStage.restoring ||
      stage == RestoreStage.verifying;
}

// ─── Providers ───────────────────────────────────────────────────────────────

final degradationStatesProvider =
    StateProvider<List<DegradationState>>((_) => []);
final drillExecutionsProvider =
    StateProvider<List<DrillExecution>>((_) => []);
final backupPoliciesProvider =
    StateProvider<List<BackupPolicy>>((_) => []);
final backupRecordsProvider =
    StateProvider<List<BackupRecord>>((_) => []);
final restoreProcessesProvider =
    StateProvider<List<RestoreProcess>>((_) => []);

final activeDegradationsProvider = Provider<List<DegradationState>>((ref) {
  return ref.watch(degradationStatesProvider).where((d) => d.isDegraded).toList();
});

final failedDrillsProvider = Provider<List<DrillExecution>>((ref) {
  return ref.watch(drillExecutionsProvider).where((d) => d.isFailed).toList();
});

final criticalBackupsProvider = Provider<List<BackupPolicy>>((ref) {
  return ref.watch(backupPoliciesProvider).where((b) => b.isCritical).toList();
});
