import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

const _activeWorkspaceKey = 'surety.workspace.active';

final class WorkspaceContext {
  const WorkspaceContext({required this.workspaceId});

  final String workspaceId;
}

abstract interface class WorkspaceContextStore {
  Future<WorkspaceContext?> read();
  Future<void> write(WorkspaceContext context);
  Future<void> clear();
}

final class SharedPreferencesWorkspaceContextStore
    implements WorkspaceContextStore {
  @override
  Future<WorkspaceContext?> read() async {
    final preferences = await SharedPreferences.getInstance();
    final workspaceId = preferences.getString(_activeWorkspaceKey)?.trim();
    if (workspaceId == null || workspaceId.isEmpty) return null;
    return WorkspaceContext(workspaceId: workspaceId);
  }

  @override
  Future<void> write(WorkspaceContext context) async {
    final workspaceId = context.workspaceId.trim();
    if (workspaceId.isEmpty) {
      throw const FormatException('Workspace ID cannot be empty.');
    }
    final preferences = await SharedPreferences.getInstance();
    await preferences.setString(_activeWorkspaceKey, workspaceId);
  }

  @override
  Future<void> clear() async {
    final preferences = await SharedPreferences.getInstance();
    await preferences.remove(_activeWorkspaceKey);
  }
}

final workspaceContextStoreProvider = Provider<WorkspaceContextStore>(
  (ref) => SharedPreferencesWorkspaceContextStore(),
);

final activeWorkspaceProvider =
    AsyncNotifierProvider<ActiveWorkspaceNotifier, WorkspaceContext?>(
      ActiveWorkspaceNotifier.new,
    );

final class ActiveWorkspaceNotifier extends AsyncNotifier<WorkspaceContext?> {
  @override
  Future<WorkspaceContext?> build() =>
      ref.watch(workspaceContextStoreProvider).read();

  Future<void> select(String workspaceId) async {
    final next = WorkspaceContext(workspaceId: workspaceId.trim());
    await ref.read(workspaceContextStoreProvider).write(next);
    state = AsyncData(next);
  }

  Future<void> clear() async {
    await ref.read(workspaceContextStoreProvider).clear();
    state = const AsyncData(null);
  }
}
