/// Platform S4.8 — Sync Hardening + M4 · Flutter domain model
library;

import 'package:flutter_riverpod/flutter_riverpod.dart';

// ─── Enums ───────────────────────────────────────────────────────────────────

enum PropagationTarget { vault, score, activity, search, ai, reports, notifications }

enum PropagationStatus { pending, inFlight, delivered, failed, retrying }

enum OffboardingStage { initiated, keysRevoked, sessionsTerminated, cacheWiped, accessEvicted, completed }

enum DeviceConnectivity { online, offline, intermittent, airplaneMode }

// ─── Models ──────────────────────────────────────────────────────────────────

class EventPropagation {
  const EventPropagation({
    required this.id,
    required this.eventId,
    required this.target,
    required this.status,
    required this.attempts,
    required this.sloMs,
    this.lastAttemptAt,
    this.deliveredAt,
    this.actualMs,
    required this.createdAt,
  });

  final String id;
  final String eventId;
  final PropagationTarget target;
  final PropagationStatus status;
  final int attempts;
  final int sloMs;
  final DateTime? lastAttemptAt;
  final DateTime? deliveredAt;
  final int? actualMs;
  final DateTime createdAt;

  bool get isWithinSlo => actualMs != null && actualMs! <= sloMs;
  bool get isFailed => status == PropagationStatus.failed;

  factory EventPropagation.fromJson(Map<String, dynamic> json) {
    return EventPropagation(
      id: json['id'] as String,
      eventId: json['event_id'] as String,
      target: PropagationTarget.values.firstWhere(
        (e) => e.name == json['target'],
      ),
      status: PropagationStatus.values.firstWhere(
        (e) => e.name == (json['status'] as String).replaceAll('_', ''),
        orElse: () => PropagationStatus.values.firstWhere(
          (e) => e.name.toLowerCase() == (json['status'] as String).replaceAll('_', '').toLowerCase(),
        ),
      ),
      attempts: json['attempts'] as int,
      sloMs: json['slo_ms'] as int,
      lastAttemptAt: json['last_attempt_at'] != null ? DateTime.parse(json['last_attempt_at'] as String) : null,
      deliveredAt: json['delivered_at'] != null ? DateTime.parse(json['delivered_at'] as String) : null,
      actualMs: json['actual_ms'] as int?,
      createdAt: DateTime.parse(json['created_at'] as String),
    );
  }
}

class OffboardingProcess {
  const OffboardingProcess({
    required this.id,
    required this.workspaceId,
    required this.userId,
    required this.stage,
    required this.keysRevoked,
    required this.sessionsTerminated,
    required this.cacheWiped,
    required this.accessEvicted,
    required this.initiatedAt,
    this.completedAt,
  });

  final String id;
  final String workspaceId;
  final String userId;
  final OffboardingStage stage;
  final bool keysRevoked;
  final bool sessionsTerminated;
  final bool cacheWiped;
  final bool accessEvicted;
  final DateTime initiatedAt;
  final DateTime? completedAt;

  bool get isComplete => stage == OffboardingStage.completed;
  double get progress {
    final steps = [keysRevoked, sessionsTerminated, cacheWiped, accessEvicted];
    return steps.where((s) => s).length / steps.length;
  }

  factory OffboardingProcess.fromJson(Map<String, dynamic> json) {
    return OffboardingProcess(
      id: json['id'] as String,
      workspaceId: json['workspace_id'] as String,
      userId: json['user_id'] as String,
      stage: OffboardingStage.values.firstWhere(
        (e) => e.name == _camelFromSnake(json['stage'] as String),
      ),
      keysRevoked: json['keys_revoked'] as bool,
      sessionsTerminated: json['sessions_terminated'] as bool,
      cacheWiped: json['cache_wiped'] as bool,
      accessEvicted: json['access_evicted'] as bool,
      initiatedAt: DateTime.parse(json['initiated_at'] as String),
      completedAt: json['completed_at'] != null ? DateTime.parse(json['completed_at'] as String) : null,
    );
  }
}

class SyncHardeningState {
  const SyncHardeningState({
    required this.deviceId,
    required this.workspaceId,
    required this.connectivity,
    required this.pendingOpsCount,
    required this.conflictCount,
    required this.lastSyncedAt,
    required this.offlineQueueSize,
  });

  final String deviceId;
  final String workspaceId;
  final DeviceConnectivity connectivity;
  final int pendingOpsCount;
  final int conflictCount;
  final DateTime lastSyncedAt;
  final int offlineQueueSize;

  bool get isOnline => connectivity == DeviceConnectivity.online;
  bool get hasConflicts => conflictCount > 0;
  bool get isQueueFull => offlineQueueSize >= 1000;

  factory SyncHardeningState.fromJson(Map<String, dynamic> json) {
    return SyncHardeningState(
      deviceId: json['device_id'] as String,
      workspaceId: json['workspace_id'] as String,
      connectivity: DeviceConnectivity.values.firstWhere(
        (e) => e.name == _camelFromSnake(json['connectivity'] as String),
      ),
      pendingOpsCount: json['pending_ops_count'] as int,
      conflictCount: json['conflict_count'] as int,
      lastSyncedAt: DateTime.parse(json['last_synced_at'] as String),
      offlineQueueSize: json['offline_queue_size'] as int,
    );
  }
}

// ─── Providers ───────────────────────────────────────────────────────────────

final propagationListProvider = StateProvider<List<EventPropagation>>((_) => []);
final offboardingProcessProvider = StateProvider<OffboardingProcess?>((_) => null);
final syncHardeningStateProvider = StateProvider<SyncHardeningState?>((_) => null);

final sloBreachCountProvider = Provider<int>((ref) {
  final list = ref.watch(propagationListProvider);
  return list.where((p) => !p.isWithinSlo && p.actualMs != null).length;
});

final failedPropagationsProvider = Provider<List<EventPropagation>>((ref) {
  final list = ref.watch(propagationListProvider);
  return list.where((p) => p.isFailed).toList();
});

// ─── Helpers ─────────────────────────────────────────────────────────────────

String _camelFromSnake(String snake) {
  final parts = snake.split('_');
  return parts.first + parts.skip(1).map((p) => p[0].toUpperCase() + p.substring(1)).join();
}
