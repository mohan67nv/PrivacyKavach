import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'sync_model.dart';

final syncStateProvider =
    StateNotifierProvider<SyncStateNotifier, SyncState>((ref) {
  return SyncStateNotifier();
});

class SyncStateNotifier extends StateNotifier<SyncState> {
  SyncStateNotifier() : super(SyncState.online);

  bool transition(String trigger) {
    final matching = kSyncTransitions
        .where((t) => t.from == state && t.trigger == trigger)
        .toList();
    if (matching.isEmpty) return false;
    state = matching.first.to;
    return true;
  }
}

final writeQueueProvider =
    StateNotifierProvider<WriteQueueNotifier, List<QueuedMutation>>((ref) {
  return WriteQueueNotifier();
});

class WriteQueueNotifier extends StateNotifier<List<QueuedMutation>> {
  WriteQueueNotifier() : super([]);

  void enqueue(QueuedMutation mutation) {
    state = [...state, mutation];
  }

  void markStatus(String id, MutationStatus status) {
    state = [
      for (final m in state)
        if (m.id == id)
          QueuedMutation(
            id: m.id,
            idempotencyKey: m.idempotencyKey,
            workspaceId: m.workspaceId,
            entityClass: m.entityClass,
            entityId: m.entityId,
            operation: m.operation,
            payload: m.payload,
            createdAt: m.createdAt,
            status: status,
            version: m.version,
          )
        else
          m,
    ];
  }

  void clearApplied() {
    state = state.where((m) => m.status != MutationStatus.applied).toList();
  }

  List<QueuedMutation> forWorkspace(String workspaceId) {
    return state.where((m) => m.workspaceId == workspaceId).toList();
  }
}

final workspaceSwitchProvider =
    Provider<WorkspaceSwitchService>((ref) => WorkspaceSwitchService());

class WorkspaceSwitchService {
  Set<SwitchClearTarget> performSwitch(
    String fromWorkspace,
    String toWorkspace,
  ) {
    final cleared = SwitchClearTarget.values.toSet();
    return cleared;
  }

  bool validateNoCrossContamination(
    String currentWorkspace,
    List<QueuedMutation> queue,
  ) {
    for (final m in queue) {
      if (m.workspaceId != currentWorkspace &&
          m.status == MutationStatus.queued) {
        return true;
      }
    }
    return queue.isEmpty;
  }
}
