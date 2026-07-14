import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kavach_app/features/sync_hardening/sync_hardening_model.dart';

void main() {
  group('PropagationTarget', () {
    test('has 7 values', () {
      expect(PropagationTarget.values.length, 7);
    });
    test('includes vault, ai, notifications', () {
      expect(PropagationTarget.values.map((e) => e.name), containsAll(['vault', 'ai', 'notifications']));
    });
  });

  group('PropagationStatus', () {
    test('has 5 values', () {
      expect(PropagationStatus.values.length, 5);
    });
    test('starts pending, ends retrying', () {
      expect(PropagationStatus.values.first, PropagationStatus.pending);
      expect(PropagationStatus.values.last, PropagationStatus.retrying);
    });
  });

  group('OffboardingStage', () {
    test('has 6 values', () {
      expect(OffboardingStage.values.length, 6);
    });
    test('starts initiated, ends completed', () {
      expect(OffboardingStage.values.first, OffboardingStage.initiated);
      expect(OffboardingStage.values.last, OffboardingStage.completed);
    });
  });

  group('DeviceConnectivity', () {
    test('has 4 values', () {
      expect(DeviceConnectivity.values.length, 4);
    });
    test('includes airplaneMode', () {
      expect(DeviceConnectivity.values.map((e) => e.name), contains('airplaneMode'));
    });
  });

  group('EventPropagation', () {
    final prop = EventPropagation(
      id: 'p1', eventId: 'e1', target: PropagationTarget.vault,
      status: PropagationStatus.delivered, attempts: 1,
      sloMs: 5000, actualMs: 1200,
      createdAt: DateTime(2026, 7, 14),
    );

    test('isWithinSlo true when actualMs <= sloMs', () {
      expect(prop.isWithinSlo, true);
    });
    test('isWithinSlo false when over SLO', () {
      final slow = EventPropagation(
        id: 'p2', eventId: 'e2', target: PropagationTarget.ai,
        status: PropagationStatus.delivered, attempts: 2,
        sloMs: 5000, actualMs: 6000,
        createdAt: DateTime(2026, 7, 14),
      );
      expect(slow.isWithinSlo, false);
    });
    test('isFailed flag', () {
      final failed = EventPropagation(
        id: 'p3', eventId: 'e3', target: PropagationTarget.search,
        status: PropagationStatus.failed, attempts: 3,
        sloMs: 5000, createdAt: DateTime(2026, 7, 14),
      );
      expect(failed.isFailed, true);
      expect(prop.isFailed, false);
    });
  });

  group('OffboardingProcess', () {
    final offboarding = OffboardingProcess(
      id: 'o1', workspaceId: 'w1', userId: 'u1',
      stage: OffboardingStage.accessEvicted,
      keysRevoked: true, sessionsTerminated: true,
      cacheWiped: true, accessEvicted: true,
      initiatedAt: DateTime(2026, 7, 14),
    );

    test('isComplete false before completed stage', () {
      expect(offboarding.isComplete, false);
    });
    test('isComplete true at completed', () {
      final done = OffboardingProcess(
        id: 'o2', workspaceId: 'w1', userId: 'u1',
        stage: OffboardingStage.completed,
        keysRevoked: true, sessionsTerminated: true,
        cacheWiped: true, accessEvicted: true,
        initiatedAt: DateTime(2026, 7, 14),
        completedAt: DateTime(2026, 7, 14),
      );
      expect(done.isComplete, true);
    });
    test('progress 100% when all flags true', () {
      expect(offboarding.progress, 1.0);
    });
    test('progress 50% when half done', () {
      final half = OffboardingProcess(
        id: 'o3', workspaceId: 'w1', userId: 'u1',
        stage: OffboardingStage.sessionsTerminated,
        keysRevoked: true, sessionsTerminated: true,
        cacheWiped: false, accessEvicted: false,
        initiatedAt: DateTime(2026, 7, 14),
      );
      expect(half.progress, 0.5);
    });
  });

  group('SyncHardeningState', () {
    final state = SyncHardeningState(
      deviceId: 'd1', workspaceId: 'w1',
      connectivity: DeviceConnectivity.offline,
      pendingOpsCount: 5, conflictCount: 1,
      lastSyncedAt: DateTime(2026, 7, 14),
      offlineQueueSize: 50,
    );

    test('isOnline false when offline', () {
      expect(state.isOnline, false);
    });
    test('hasConflicts true when count > 0', () {
      expect(state.hasConflicts, true);
    });
    test('isQueueFull false when below 1000', () {
      expect(state.isQueueFull, false);
    });
    test('isQueueFull true at 1000', () {
      final full = SyncHardeningState(
        deviceId: 'd2', workspaceId: 'w1',
        connectivity: DeviceConnectivity.intermittent,
        pendingOpsCount: 0, conflictCount: 0,
        lastSyncedAt: DateTime(2026, 7, 14),
        offlineQueueSize: 1000,
      );
      expect(full.isQueueFull, true);
    });
  });

  group('Providers', () {
    test('sloBreachCountProvider counts breaches', () {
      final container = ProviderContainer();
      container.read(propagationListProvider.notifier).state = [
        EventPropagation(id: '1', eventId: 'e1', target: PropagationTarget.vault, status: PropagationStatus.delivered, attempts: 1, sloMs: 5000, actualMs: 6000, createdAt: DateTime(2026)),
        EventPropagation(id: '2', eventId: 'e2', target: PropagationTarget.ai, status: PropagationStatus.delivered, attempts: 1, sloMs: 5000, actualMs: 2000, createdAt: DateTime(2026)),
      ];
      expect(container.read(sloBreachCountProvider), 1);
      container.dispose();
    });
    test('failedPropagationsProvider filters failures', () {
      final container = ProviderContainer();
      container.read(propagationListProvider.notifier).state = [
        EventPropagation(id: '1', eventId: 'e1', target: PropagationTarget.vault, status: PropagationStatus.failed, attempts: 3, sloMs: 5000, createdAt: DateTime(2026)),
        EventPropagation(id: '2', eventId: 'e2', target: PropagationTarget.ai, status: PropagationStatus.delivered, attempts: 1, sloMs: 5000, actualMs: 2000, createdAt: DateTime(2026)),
      ];
      expect(container.read(failedPropagationsProvider).length, 1);
      container.dispose();
    });
  });
}
