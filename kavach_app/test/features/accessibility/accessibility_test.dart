import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kavach_app/features/accessibility/accessibility_model.dart';

void main() {
  group('WcagLevel', () {
    test('has 3 values', () => expect(WcagLevel.values.length, 3));
    test('includes aa', () => expect(WcagLevel.values.map((e) => e.name), contains('aa')));
  });

  group('AuditType', () {
    test('has 7 values', () => expect(AuditType.values.length, 7));
    test('includes screenReader', () => expect(AuditType.values.map((e) => e.name), contains('screenReader')));
  });

  group('AuditStatus', () {
    test('has 5 values', () => expect(AuditStatus.values.length, 5));
    test('starts scheduled', () => expect(AuditStatus.values.first, AuditStatus.scheduled));
  });

  group('ContrastTarget', () {
    test('has 2 values', () => expect(ContrastTarget.values.length, 2));
  });

  group('AssistiveTechnology', () {
    test('has 5 values', () => expect(AssistiveTechnology.values.length, 5));
    test('includes voiceover', () => expect(AssistiveTechnology.values.map((e) => e.name), contains('voiceover')));
  });

  group('ReleaseStage', () {
    test('has 5 values', () => expect(ReleaseStage.values.length, 5));
    test('starts canary', () => expect(ReleaseStage.values.first, ReleaseStage.canary));
    test('ends rollback', () => expect(ReleaseStage.values.last, ReleaseStage.rollback));
  });

  group('A11yAudit', () {
    final audit = A11yAudit(
      id: 'a1', workspaceId: 'ws1', auditType: AuditType.automated,
      wcagLevel: WcagLevel.aa, client: PlatformClient.mobileIos,
      status: AuditStatus.passed, findingsCount: 0, criticalCount: 0,
      createdAt: DateTime(2026),
    );
    test('isPassed true', () => expect(audit.isPassed, true));
    test('hasCriticalIssues false', () => expect(audit.hasCriticalIssues, false));
    test('isFailed false', () => expect(audit.isFailed, false));
    test('critical audit flagged', () {
      final critical = A11yAudit(
        id: 'a2', workspaceId: 'ws1', auditType: AuditType.manual,
        wcagLevel: WcagLevel.aaa, client: PlatformClient.webDashboard,
        status: AuditStatus.failed, findingsCount: 5, criticalCount: 3,
        createdAt: DateTime(2026),
      );
      expect(critical.hasCriticalIssues, true);
      expect(critical.isFailed, true);
    });
  });

  group('ContrastResult', () {
    final result = ContrastResult(
      id: 'c1', workspaceId: 'ws1', target: ContrastTarget.aaa70,
      foreground: '#000000', background: '#ffffff', ratio: 21.0,
      passes: true, client: PlatformClient.webDashboard, testedAt: DateTime(2026),
    );
    test('meetsAA true', () => expect(result.meetsAA, true));
    test('meetsAAA true', () => expect(result.meetsAAA, true));
    test('low contrast fails AAA', () {
      final low = ContrastResult(
        id: 'c2', workspaceId: 'ws1', target: ContrastTarget.aa45,
        foreground: '#777', background: '#fff', ratio: 4.5,
        passes: true, client: PlatformClient.mobileAndroid, testedAt: DateTime(2026),
      );
      expect(low.meetsAA, true);
      expect(low.meetsAAA, false);
    });
  });

  group('AssistiveTechResult', () {
    final result = AssistiveTechResult(
      id: 'r1', workspaceId: 'ws1', technology: AssistiveTechnology.voiceover,
      client: PlatformClient.mobileIos, passed: true, issuesFound: 0,
      testedAt: DateTime(2026),
    );
    test('hasIssues false', () => expect(result.hasIssues, false));
    test('passed true', () => expect(result.passed, true));
  });

  group('ReleaseWave', () {
    final wave = ReleaseWave(
      id: 'w1', workspaceId: 'ws1', stage: ReleaseStage.canary,
      percentage: RolloutPercentage.ten, client: PlatformClient.mobileIos,
      startedAt: DateTime(2026),
    );
    test('isActive true', () => expect(wave.isActive, true));
    test('isCanary true', () => expect(wave.isCanary, true));
    test('isGa false', () => expect(wave.isGa, false));
    test('completed wave inactive', () {
      final done = ReleaseWave(
        id: 'w2', workspaceId: 'ws1', stage: ReleaseStage.generalAvailability,
        percentage: RolloutPercentage.hundred, client: PlatformClient.webPwa,
        startedAt: DateTime(2026), completedAt: DateTime(2026, 7, 15),
      );
      expect(done.isActive, false);
      expect(done.isComplete, true);
      expect(done.isGa, true);
    });
  });

  group('GaReadiness', () {
    test('all true means ready', () {
      final ga = GaReadiness(
        wcagAaPassed: true, contrastAaaPassed: true, screenReaderPassed: true,
        keyboardPassed: true, zoomPassed: true, reducedMotionPassed: true,
        realDevicePassed: true, canaryClean: true, rollbackTested: true,
        allClientsPassed: true,
      );
      expect(ga.ready, true);
    });
    test('one false means not ready', () {
      final ga = GaReadiness(
        wcagAaPassed: true, contrastAaaPassed: true, screenReaderPassed: true,
        keyboardPassed: true, zoomPassed: false, reducedMotionPassed: true,
        realDevicePassed: true, canaryClean: true, rollbackTested: true,
        allClientsPassed: true,
      );
      expect(ga.ready, false);
    });
  });

  group('LaunchChecklist', () {
    final ga = GaReadiness(
      wcagAaPassed: true, contrastAaaPassed: true, screenReaderPassed: true,
      keyboardPassed: true, zoomPassed: true, reducedMotionPassed: true,
      realDevicePassed: true, canaryClean: true, rollbackTested: true,
      allClientsPassed: true,
    );
    final checklist = LaunchChecklist(
      id: 'l1', workspaceId: 'ws1', gaReadiness: ga,
      signedOffBy: 'u1', signedOffAt: DateTime(2026, 7, 15),
      createdAt: DateTime(2026), updatedAt: DateTime(2026),
    );
    test('isSignedOff true', () => expect(checklist.isSignedOff, true));
    test('isReady true', () => expect(checklist.isReady, true));
  });

  group('Providers', () {
    test('passedAuditsProvider filters', () {
      final container = ProviderContainer();
      container.read(a11yAuditsProvider.notifier).state = [
        A11yAudit(id: '1', workspaceId: 'ws1', auditType: AuditType.automated, wcagLevel: WcagLevel.aa, client: PlatformClient.mobileIos, status: AuditStatus.passed, createdAt: DateTime(2026)),
        A11yAudit(id: '2', workspaceId: 'ws1', auditType: AuditType.manual, wcagLevel: WcagLevel.aa, client: PlatformClient.webDashboard, status: AuditStatus.failed, createdAt: DateTime(2026)),
      ];
      expect(container.read(passedAuditsProvider).length, 1);
      container.dispose();
    });
    test('activeWavesProvider filters', () {
      final container = ProviderContainer();
      container.read(releaseWavesProvider.notifier).state = [
        ReleaseWave(id: '1', workspaceId: 'ws1', stage: ReleaseStage.canary, percentage: RolloutPercentage.ten, client: PlatformClient.mobileIos, startedAt: DateTime(2026)),
        ReleaseWave(id: '2', workspaceId: 'ws1', stage: ReleaseStage.generalAvailability, percentage: RolloutPercentage.hundred, client: PlatformClient.webPwa, startedAt: DateTime(2026), completedAt: DateTime(2026, 7, 15)),
      ];
      expect(container.read(activeWavesProvider).length, 1);
      container.dispose();
    });
  });
}
