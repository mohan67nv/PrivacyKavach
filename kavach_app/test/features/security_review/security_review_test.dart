import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/security_review/security_review_model.dart';

void main() {
  group('S6.4 Security Privacy — Enums', () {
    test('ReviewType has 4 values', () {
      expect(ReviewType.values.length, kReviewTypeCount);
    });

    test('ReviewStatus has 4 values', () {
      expect(ReviewStatus.values.length, kReviewStatusCount);
    });

    test('FindingSeverity has 4 values', () {
      expect(FindingSeverity.values.length, kFindingSeverityCount);
    });

    test('FindingStatus has 4 values', () {
      expect(FindingStatus.values.length, kFindingStatusCount);
    });

    test('TestCategory has 14 values', () {
      expect(TestCategory.values.length, kTestCategoryCount);
    });

    test('LegalStatus has 4 values', () {
      expect(LegalStatus.values.length, kLegalStatusCount);
    });
  });

  group('S6.4 Security Privacy — SecurityReview', () {
    final review = SecurityReview(
      id: 'sr-1',
      workspaceId: 'ws-1',
      reviewType: ReviewType.capabilityReview,
      targetName: 'Auth Module',
      status: ReviewStatus.pending,
      createdAt: DateTime(2026, 1, 1),
      updatedAt: DateTime(2026, 1, 1),
    );

    test('isPending', () {
      expect(review.isPending, true);
      expect(review.isSignedOff, false);
      expect(review.requiresRemediation, false);
    });
  });

  group('S6.4 Security Privacy — SecurityFinding', () {
    final finding = SecurityFinding(
      id: 'sf-1',
      reviewId: 'sr-1',
      workspaceId: 'ws-1',
      severity: FindingSeverity.critical,
      description: 'SQLi',
      status: FindingStatus.open,
      createdAt: DateTime(2026, 1, 1),
      updatedAt: DateTime(2026, 1, 1),
    );

    test('isOpen and isCritical', () {
      expect(finding.isOpen, true);
      expect(finding.isCritical, true);
      expect(finding.isResolved, false);
    });
  });

  group('S6.4 Security Privacy — SecurityTestResult', () {
    final result = SecurityTestResult(
      id: 'st-1',
      workspaceId: 'ws-1',
      category: TestCategory.rls,
      passed: false,
      testRunner: 'CI',
      executedAt: DateTime(2026, 1, 1),
      createdAt: DateTime(2026, 1, 1),
    );

    test('isFailed', () {
      expect(result.isFailed, true);
    });
  });

  group('S6.4 Security Privacy — LegalDetermination', () {
    final legal = LegalDetermination(
      id: 'ld-1',
      workspaceId: 'ws-1',
      jurisdiction: 'IN',
      topic: 'hosting',
      status: LegalStatus.cleared,
      counselName: 'Legal',
      createdAt: DateTime(2026, 1, 1),
      updatedAt: DateTime(2026, 1, 1),
    );

    test('isCleared', () {
      expect(legal.isCleared, true);
      expect(legal.isBlocked, false);
    });
  });

  group('S6.4 Security Privacy — SbomEntry', () {
    final sbom = SbomEntry(
      id: 'sb-1',
      workspaceId: 'ws-1',
      packageName: 'lodash',
      version: '4.17.21',
      licenseType: 'MIT',
      vulnerabilityCount: 2,
      criticalVulnerabilityCount: 1,
      lastScannedAt: DateTime(2026, 1, 1),
      createdAt: DateTime(2026, 1, 1),
    );

    test('hasCriticalVulnerabilities', () {
      expect(sbom.hasCriticalVulnerabilities, true);
      expect(sbom.isClean, false);
    });
  });

  group('S6.4 Security Privacy — Constants', () {
    test('RPC count is 14', () {
      expect(kSecurityPrivacyRpcCount, 14);
    });

    test('Event count is 14', () {
      expect(kSecurityPrivacyEventCount, 14);
    });
  });
}
