import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/flagship/flagship_model.dart';

void main() {
  group('D0 Journey Steps', () {
    test('10 steps', () {
      expect(D0JourneyStep.values.length, kD0JourneyStepCount);
      expect(D0JourneyStep.values.length, 10);
    });

    test('inviteClient first, downloadReport last', () {
      expect(D0JourneyStep.values.first, D0JourneyStep.inviteClient);
      expect(D0JourneyStep.values.last, D0JourneyStep.downloadReport);
    });

    test('includes core value-loop steps', () {
      expect(D0JourneyStep.values, contains(D0JourneyStep.scanOrUploadDocument));
      expect(D0JourneyStep.values, contains(D0JourneyStep.classifyDocument));
      expect(D0JourneyStep.values, contains(D0JourneyStep.establishConsent));
      expect(D0JourneyStep.values, contains(D0JourneyStep.vaultDocument));
      expect(D0JourneyStep.values, contains(D0JourneyStep.generateReport));
    });

    test('every step maps to a sprint', () {
      for (final step in D0JourneyStep.values) {
        expect(kStepToSprint.containsKey(step), true, reason: '$step has no sprint mapping');
      }
    });
  });

  group('M2 Demo Steps', () {
    test('12 demo steps', () {
      expect(M2DemoStep.values.length, kM2DemoStepCount);
      expect(M2DemoStep.values.length, 12);
    });

    test('caSignsIn first, offlineResilience last', () {
      expect(M2DemoStep.values.first, M2DemoStep.caSignsIn);
      expect(M2DemoStep.values.last, M2DemoStep.offlineResilience);
    });

    test('includes key demo steps', () {
      expect(M2DemoStep.values, contains(M2DemoStep.caCreatesRequest));
      expect(M2DemoStep.values, contains(M2DemoStep.clientScansDocument));
      expect(M2DemoStep.values, contains(M2DemoStep.clientGrantsConsent));
      expect(M2DemoStep.values, contains(M2DemoStep.caDownloadsReport));
    });
  });

  group('Quality Gates', () {
    test('8 gates', () {
      expect(QualityGate.values.length, kQualityGateCount);
      expect(QualityGate.values.length, 8);
    });

    test('includes all required gates', () {
      expect(QualityGate.values, contains(QualityGate.noDeadActions));
      expect(QualityGate.values, contains(QualityGate.wcagAaContrast));
      expect(QualityGate.values, contains(QualityGate.securityRlsAllTables));
      expect(QualityGate.values, contains(QualityGate.privacyD15NoPiiInEvents));
      expect(QualityGate.values, contains(QualityGate.offlineReadWorks));
      expect(QualityGate.values, contains(QualityGate.reconnectReplays));
      expect(QualityGate.values, contains(QualityGate.reportPermissionScoped));
    });
  });

  group('Connectivity States', () {
    test('3 states', () {
      expect(ConnectivityState.values.length, 3);
    });

    test('online, offline, reconnecting', () {
      expect(ConnectivityState.values[0], ConnectivityState.online);
      expect(ConnectivityState.values[1], ConnectivityState.offline);
      expect(ConnectivityState.values[2], ConnectivityState.reconnecting);
    });
  });

  group('Phase 2 Sprints', () {
    test('7 sprints', () {
      expect(kPhase2Sprints.length, 7);
    });

    test('S2.1 through S2.7', () {
      expect(kPhase2Sprints.first, 'S2.1_scanner');
      expect(kPhase2Sprints.last, 'S2.7_document_requests');
    });
  });

  group('JourneyStepResult', () {
    test('constructs correctly', () {
      const result = JourneyStepResult(
        step: D0JourneyStep.vaultDocument,
        passed: true,
        prerequisite: 'S2.2',
        verifiedBy: 'platform_m2_flagship.sql step 6',
      );
      expect(result.passed, true);
      expect(result.prerequisite, 'S2.2');
    });
  });

  group('M2Verdict', () {
    test('constructs with defaults', () {
      const verdict = M2Verdict(
        allStepsPassed: true,
        allGatesPassed: true,
        timestamp: '2026-07-13T00:00:00Z',
      );
      expect(verdict.allStepsPassed, true);
      expect(verdict.stepResults, isEmpty);
    });

    test('constructs with step results', () {
      const verdict = M2Verdict(
        allStepsPassed: true,
        allGatesPassed: false,
        stepResults: [
          JourneyStepResult(
            step: D0JourneyStep.inviteClient,
            passed: true,
            prerequisite: 'S1.3',
            verifiedBy: 'step 1',
          ),
        ],
        timestamp: '2026-07-13T00:00:00Z',
      );
      expect(verdict.stepResults.length, 1);
      expect(verdict.allGatesPassed, false);
    });
  });
}
