import 'package:test/test.dart';
import 'package:kavach_app/features/rights/rights_model.dart';

void main() {
  group('DsarRequestType', () {
    test('has 7 values', () {
      expect(DsarRequestType.values.length, 7);
    });
  });

  group('DsarStage', () {
    test('has 11 values (full pipeline)', () {
      expect(DsarStage.values.length, 11);
    });
  });

  group('VerificationMethod', () {
    test('has 5 values', () {
      expect(VerificationMethod.values.length, 5);
    });
  });

  group('LegalHoldReason', () {
    test('has 5 values', () {
      expect(LegalHoldReason.values.length, 5);
    });
  });

  group('ExemptionType', () {
    test('has 6 values', () {
      expect(ExemptionType.values.length, 6);
    });
  });

  group('ErasureTarget', () {
    test('has 8 values', () {
      expect(ErasureTarget.values.length, 8);
    });
  });

  group('ErasureStatus', () {
    test('has 5 values', () {
      expect(ErasureStatus.values.length, 5);
    });
  });

  group('DsarRequest', () {
    test('verified erasure request', () {
      final r = DsarRequest(
        id: 'r1', workspaceId: 'w1',
        requestType: DsarRequestType.erasure,
        stage: DsarStage.locate,
        subjectEmail: 'user@example.com',
        subjectName: 'Test User',
        verificationMethod: VerificationMethod.emailOtp,
        verifiedAt: DateTime(2026, 7, 14),
        deadlineAt: DateTime(2026, 8, 13),
        submittedAt: DateTime(2026, 7, 14),
      );
      expect(r.isVerified, true);
      expect(r.isErasure, true);
      expect(r.isCompleted, false);
      expect(r.hasLegalHold, false);
      expect(r.hasExemption, false);
    });

    test('overdue request', () {
      final r = DsarRequest(
        id: 'r2', workspaceId: 'w1',
        requestType: DsarRequestType.access,
        stage: DsarStage.review,
        subjectEmail: 'a@b.com',
        subjectName: 'A',
        deadlineAt: DateTime(2020, 1, 1),
        submittedAt: DateTime(2019, 12, 1),
      );
      expect(r.isOverdue, true);
    });

    test('request with legal hold and exemption', () {
      final r = DsarRequest(
        id: 'r3', workspaceId: 'w1',
        requestType: DsarRequestType.erasure,
        stage: DsarStage.delete_,
        subjectEmail: 'c@d.com',
        subjectName: 'C',
        legalHold: LegalHoldReason.litigation,
        exemption: ExemptionType.legalObligation,
        exemptionExplanation: 'Court order',
        deadlineAt: DateTime(2026, 9, 1),
        submittedAt: DateTime(2026, 7, 14),
      );
      expect(r.hasLegalHold, true);
      expect(r.hasExemption, true);
    });
  });

  group('ErasurePropagation', () {
    test('completed propagation', () {
      final e = ErasurePropagation(
        id: 'ep1', dsarId: 'r1',
        target: ErasureTarget.searchIndex,
        status: ErasureStatus.completed,
        itemCount: 50, erasedCount: 50,
      );
      expect(e.isComplete, true);
      expect(e.progress, 1.0);
    });

    test('held propagation', () {
      final e = ErasurePropagation(
        id: 'ep2', dsarId: 'r1',
        target: ErasureTarget.vault,
        status: ErasureStatus.held,
        itemCount: 10, erasedCount: 3,
        heldReason: 'Legal hold active',
      );
      expect(e.isHeld, true);
      expect(e.progress, 0.3);
    });

    test('failed propagation', () {
      final e = ErasurePropagation(
        id: 'ep3', dsarId: 'r1',
        target: ErasureTarget.backups,
        status: ErasureStatus.failed,
        itemCount: 20, erasedCount: 5,
      );
      expect(e.isFailed, true);
    });
  });

  group('DsarCertificate', () {
    test('valid certificate', () {
      final c = DsarCertificate(
        id: 'c1', dsarId: 'r1', workspaceId: 'w1',
        requestType: DsarRequestType.erasure,
        subjectName: 'Test',
        completedStages: [DsarStage.intake, DsarStage.identityVerification, DsarStage.locate, DsarStage.delete_, DsarStage.respond, DsarStage.certificate],
        erasureTargets: ErasureTarget.values.toList(),
        allPropagationsComplete: true,
        issuedAt: DateTime(2026, 7, 14),
        signatureHash: 'sha256:abc',
      );
      expect(c.isValid, true);
      expect(c.coversAllTargets, true);
    });

    test('invalid certificate (incomplete propagations)', () {
      final c = DsarCertificate(
        id: 'c2', dsarId: 'r2', workspaceId: 'w1',
        requestType: DsarRequestType.access,
        subjectName: 'Test2',
        completedStages: [DsarStage.intake],
        erasureTargets: [],
        allPropagationsComplete: false,
        issuedAt: DateTime(2026, 7, 14),
        signatureHash: '',
      );
      expect(c.isValid, false);
      expect(c.coversAllTargets, false);
    });
  });

  group('LegalHold', () {
    test('active hold', () {
      final h = LegalHold(
        id: 'h1', workspaceId: 'w1',
        reason: LegalHoldReason.litigation,
        documentIds: ['d1', 'd2', 'd3'],
        holdStartedAt: DateTime(2026, 7, 1),
        createdBy: 'u1',
        explanation: 'Pending case #456',
      );
      expect(h.isActive, true);
      expect(h.hasExplanation, true);
      expect(h.documentCount, 3);
    });

    test('expired hold', () {
      final h = LegalHold(
        id: 'h2', workspaceId: 'w1',
        reason: LegalHoldReason.taxRetention,
        documentIds: ['d4'],
        holdStartedAt: DateTime(2020, 1, 1),
        holdExpiresAt: DateTime(2021, 1, 1),
        createdBy: 'u1',
        explanation: '',
      );
      expect(h.isActive, false);
      expect(h.hasExplanation, false);
    });
  });
}
