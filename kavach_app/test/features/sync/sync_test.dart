import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/sync/sync_model.dart';

void main() {
  group('Conflict Resolution Policies', () {
    test('4 conflict policies', () {
      expect(kConflictPolicies.length, 4);
      expect(ConflictStrategy.values.length, 4);
    });

    test('all entity classes are unique', () {
      final classes = kConflictPolicies.map((p) => p.entityClass).toList();
      expect(classes.length, classes.toSet().length);
    });

    test('mutable_metadata uses LWW', () {
      final policy = kConflictPolicies
          .firstWhere((p) => p.entityClass == 'mutable_metadata');
      expect(policy.strategy, ConflictStrategy.lww);
    });

    test('legal_artifact uses append-only', () {
      final policy = kConflictPolicies
          .firstWhere((p) => p.entityClass == 'legal_artifact');
      expect(policy.strategy, ConflictStrategy.appendOnly);
    });

    test('document_content uses immutable-version', () {
      final policy = kConflictPolicies
          .firstWhere((p) => p.entityClass == 'document_content');
      expect(policy.strategy, ConflictStrategy.immutableVersion);
    });

    test('derived_projection uses rebuildable', () {
      final policy = kConflictPolicies
          .firstWhere((p) => p.entityClass == 'derived_projection');
      expect(policy.strategy, ConflictStrategy.rebuildable);
    });
  });

  group('Sync State Machine', () {
    test('7 sync states', () {
      expect(SyncState.values.length, 7);
    });

    test('online is first, conflictSurfaced is last', () {
      expect(SyncState.values.first, SyncState.online);
      expect(SyncState.values.last, SyncState.conflictSurfaced);
    });

    test('10 transitions defined', () {
      expect(kSyncTransitions.length, 10);
    });

    test('offline can transition to reconnecting', () {
      final targets = validTransitions(SyncState.offline);
      expect(targets, contains(SyncState.reconnecting));
    });

    test('reconciling can surface conflict or go synced', () {
      final targets = validTransitions(SyncState.reconciling);
      expect(targets, contains(SyncState.synced));
      expect(targets, contains(SyncState.conflictSurfaced));
    });

    test('conflict_surfaced resolves to synced', () {
      final targets = validTransitions(SyncState.conflictSurfaced);
      expect(targets, contains(SyncState.synced));
    });

    test('full happy path: online → offline → ... → online', () {
      final path = [
        SyncState.online,
        SyncState.offline,
        SyncState.reconnecting,
        SyncState.replaying,
        SyncState.reconciling,
        SyncState.synced,
        SyncState.online,
      ];
      for (var i = 0; i < path.length - 1; i++) {
        final targets = validTransitions(path[i]);
        expect(targets, contains(path[i + 1]),
            reason: '${path[i]} → ${path[i + 1]}');
      }
    });
  });

  group('Mutation Queue', () {
    test('5 mutation statuses', () {
      expect(MutationStatus.values.length, 5);
    });

    test('3 mutation operations', () {
      expect(MutationOperation.values.length, 3);
    });
  });

  group('Workspace Switch', () {
    test('8 clear targets', () {
      expect(SwitchClearTarget.values.length, 8);
    });

    test('switch target is 300ms', () {
      expect(kWorkspaceSwitchTargetMs, 300);
    });
  });

  group('Confused-Deputy Checks', () {
    test('8 checks defined', () {
      expect(kConfusedDeputyChecks.length, 8);
    });

    test('all checks have unique names', () {
      final names = kConfusedDeputyChecks.map((c) => c.name).toList();
      expect(names.length, names.toSet().length);
    });

    test('includes original workspace replay', () {
      expect(
        kConfusedDeputyChecks.any((c) => c.name == 'original_workspace_replay'),
        isTrue,
      );
    });

    test('includes capability revalidation', () {
      expect(
        kConfusedDeputyChecks.any((c) => c.name == 'capability_revalidation'),
        isTrue,
      );
    });
  });

  group('Offline Read', () {
    test('5 offline read contracts', () {
      expect(kOfflineReadContracts.length, 5);
      expect(OfflineReadSource.values.length, 5);
    });

    test('vault cache is encrypted and requires key cache', () {
      final vault = kOfflineReadContracts.firstWhere(
          (c) => c.source == OfflineReadSource.localVaultCache);
      expect(vault.encrypted, isTrue);
      expect(vault.requiresKeyCache, isTrue);
    });

    test('non-vault caches are not encrypted', () {
      final nonVault = kOfflineReadContracts
          .where((c) => c.source != OfflineReadSource.localVaultCache);
      expect(nonVault.every((c) => !c.encrypted), isTrue);
    });
  });

  group('M1 Demo', () {
    test('10 M1 demo steps', () {
      expect(M1DemoStep.values.length, 10);
    });

    test('starts with sign-in, includes offline read', () {
      expect(M1DemoStep.values.first, M1DemoStep.signInBiometric);
      expect(M1DemoStep.values, contains(M1DemoStep.offlineRead));
      expect(
          M1DemoStep.values, contains(M1DemoStep.originalWorkspaceReplay));
    });
  });
}
