import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/discovery/discovery_model.dart';

void main() {
  group('Policy Families', () {
    test('8 families', () {
      expect(PolicyFamily.values.length, 8);
    });
    test('includes retention, consent, encryption, sharing, deletion', () {
      expect(PolicyFamily.values, contains(PolicyFamily.retention));
      expect(PolicyFamily.values, contains(PolicyFamily.consent));
      expect(PolicyFamily.values, contains(PolicyFamily.encryption));
      expect(PolicyFamily.values, contains(PolicyFamily.sharing));
      expect(PolicyFamily.values, contains(PolicyFamily.deletion));
    });
  });

  group('Policy Statuses', () {
    test('4 statuses', () {
      expect(PolicyStatus.values.length, 4);
    });
    test('draft first, superseded last', () {
      expect(PolicyStatus.values.first, PolicyStatus.draft);
      expect(PolicyStatus.values.last, PolicyStatus.superseded);
    });
  });

  group('Conflict Resolutions', () {
    test('4 resolutions, mostRestrictive first', () {
      expect(ConflictResolution.values.length, 4);
      expect(ConflictResolution.values.first, ConflictResolution.mostRestrictive);
    });
  });

  group('Obligation Types', () {
    test('8 types', () {
      expect(ObligationType.values.length, 8);
    });
    test('includes retainUntil, deleteAfter, encrypt, requireConsent', () {
      expect(ObligationType.values, contains(ObligationType.retainUntil));
      expect(ObligationType.values, contains(ObligationType.deleteAfter));
      expect(ObligationType.values, contains(ObligationType.encrypt));
      expect(ObligationType.values, contains(ObligationType.requireConsent));
    });
  });

  group('Obligation Statuses', () {
    test('6 statuses', () {
      expect(ObligationStatus.values.length, 6);
    });
    test('pending first, waived last', () {
      expect(ObligationStatus.values.first, ObligationStatus.pending);
      expect(ObligationStatus.values.last, ObligationStatus.waived);
    });
  });

  group('Obligation Targets', () {
    test('5 targets', () {
      expect(ObligationTarget.values.length, 5);
    });
    test('includes document, score, recommendation', () {
      expect(ObligationTarget.values, contains(ObligationTarget.document));
      expect(ObligationTarget.values, contains(ObligationTarget.score));
      expect(ObligationTarget.values, contains(ObligationTarget.recommendation));
    });
  });

  group('Evaluation Verdicts', () {
    test('4 verdicts', () {
      expect(EvaluationVerdict.values.length, 4);
    });
    test('compliant first, notApplicable last', () {
      expect(EvaluationVerdict.values.first, EvaluationVerdict.compliant);
      expect(EvaluationVerdict.values.last, EvaluationVerdict.notApplicable);
    });
  });

  group('Discovery Sources', () {
    test('5 sources', () {
      expect(DiscoverySource.values.length, 5);
    });
    test('includes photosGallery, downloadsFolder, customFolder', () {
      expect(DiscoverySource.values, contains(DiscoverySource.photosGallery));
      expect(DiscoverySource.values, contains(DiscoverySource.downloadsFolder));
      expect(DiscoverySource.values, contains(DiscoverySource.customFolder));
    });
  });

  group('Discovery Statuses', () {
    test('5 statuses', () {
      expect(DiscoveryStatus.values.length, 5);
    });
    test('idle first, error last', () {
      expect(DiscoveryStatus.values.first, DiscoveryStatus.idle);
      expect(DiscoveryStatus.values.last, DiscoveryStatus.error);
    });
  });

  group('Discovery Cadences', () {
    test('4 cadences', () {
      expect(DiscoveryCadence.values.length, 4);
    });
    test('manual, daily, weekly, onChange', () {
      expect(DiscoveryCadence.values[0], DiscoveryCadence.manual);
      expect(DiscoveryCadence.values[1], DiscoveryCadence.daily);
      expect(DiscoveryCadence.values[2], DiscoveryCadence.weekly);
      expect(DiscoveryCadence.values[3], DiscoveryCadence.onChange);
    });
  });

  group('Battery Modes', () {
    test('3 modes', () {
      expect(BatteryMode.values.length, 3);
    });
    test('unrestricted, chargingOnly, above50Percent', () {
      expect(BatteryMode.values[0], BatteryMode.unrestricted);
      expect(BatteryMode.values[2], BatteryMode.above50Percent);
    });
  });

  group('PolicyRule', () {
    test('defaults to draft with mostRestrictive', () {
      const p = PolicyRule(
        id: 'p1',
        workspaceId: 'w1',
        family: PolicyFamily.retention,
        name: 'DPDP retention',
      );
      expect(p.status, PolicyStatus.draft);
      expect(p.conflictResolution, ConflictResolution.mostRestrictive);
      expect(p.isActive, false);
    });

    test('isActive when active', () {
      const p = PolicyRule(
        id: 'p2',
        workspaceId: 'w1',
        family: PolicyFamily.encryption,
        name: 'Encrypt all PII',
        status: PolicyStatus.active,
      );
      expect(p.isActive, true);
    });
  });

  group('Obligation', () {
    test('defaults to pending', () {
      const o = Obligation(
        id: 'o1',
        type: ObligationType.retainUntil,
        target: ObligationTarget.document,
      );
      expect(o.status, ObligationStatus.pending);
      expect(o.isOverdue, false);
      expect(o.isFulfilled, false);
    });
  });

  group('DiscoveryConfig', () {
    test('defaults', () {
      const d = DiscoveryConfig(
        id: 'dc1',
        source: DiscoverySource.photosGallery,
      );
      expect(d.cadence, DiscoveryCadence.manual);
      expect(d.batteryMode, BatteryMode.above50Percent);
      expect(d.canRun, false);
    });

    test('canRun when permission granted and enabled', () {
      const d = DiscoveryConfig(
        id: 'dc2',
        source: DiscoverySource.downloadsFolder,
        permissionGranted: true,
        enabled: true,
      );
      expect(d.canRun, true);
    });
  });

  group('DiscoveryRun', () {
    test('defaults to idle', () {
      const r = DiscoveryRun(id: 'dr1', configId: 'dc1');
      expect(r.status, DiscoveryStatus.idle);
      expect(r.isRunning, false);
      expect(r.isPaused, false);
    });

    test('isRunning when scanning', () {
      const r = DiscoveryRun(
        id: 'dr2',
        configId: 'dc1',
        status: DiscoveryStatus.scanning,
        filesScanned: 50,
        piiFound: 3,
      );
      expect(r.isRunning, true);
    });
  });
}
