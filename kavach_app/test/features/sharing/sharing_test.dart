import 'package:test/test.dart';
import 'package:kavach_app/features/sharing/sharing_model.dart';

void main() {
  group('ShareDirection', () {
    test('has 3 values', () {
      expect(ShareDirection.values.length, 3);
    });
  });

  group('ShareStatus', () {
    test('has 5 values', () {
      expect(ShareStatus.values.length, 5);
    });
  });

  group('SharePurpose', () {
    test('has 6 values', () {
      expect(SharePurpose.values.length, 6);
    });
  });

  group('KeyLifecycleAction', () {
    test('has 7 values', () {
      expect(KeyLifecycleAction.values.length, 7);
    });
  });

  group('DownloadLimitation', () {
    test('has 5 values', () {
      expect(DownloadLimitation.values.length, 5);
    });
  });

  group('ReencryptGrantStatus', () {
    test('has 5 values', () {
      expect(ReencryptGrantStatus.values.length, 5);
    });
  });

  group('ShareRecord', () {
    test('isActive and isOutgoing', () {
      final s = ShareRecord(
        id: 's1', workspaceId: 'w1', documentId: 'd1',
        direction: ShareDirection.outgoing,
        status: ShareStatus.active,
        purpose: SharePurpose.compliance,
        downloadLimitation: DownloadLimitation.viewOnly,
        accessCount: 5,
        expiresAt: DateTime(2026, 8, 14),
      );
      expect(s.isActive, true);
      expect(s.isOutgoing, true);
      expect(s.isIncoming, false);
      expect(s.hasExpiry, true);
      expect(s.isViewOnly, true);
    });

    test('expired share', () {
      final s = ShareRecord(
        id: 's2', workspaceId: 'w1', documentId: 'd1',
        direction: ShareDirection.incoming,
        status: ShareStatus.expired,
        purpose: SharePurpose.audit,
        downloadLimitation: DownloadLimitation.none,
        accessCount: 0,
      );
      expect(s.isExpired, true);
      expect(s.isActive, false);
      expect(s.hasExpiry, false);
    });

    test('revoked share', () {
      final s = ShareRecord(
        id: 's3', workspaceId: 'w1', documentId: 'd1',
        direction: ShareDirection.requested,
        status: ShareStatus.revoked,
        purpose: SharePurpose.legalRequest,
        downloadLimitation: DownloadLimitation.watermarked,
        accessCount: 2,
      );
      expect(s.isRevoked, true);
      expect(s.isViewOnly, false);
    });
  });

  group('ReencryptionGrant', () {
    test('pending grant', () {
      final g = ReencryptionGrant(
        id: 'g1', sourceWorkspaceId: 'w1', targetWorkspaceId: 'w2',
        documentId: 'd1', status: ReencryptGrantStatus.pendingApproval,
        grantedBy: 'u1',
        sourceKeyFingerprint: 'sha256:src',
        targetKeyFingerprint: '',
      );
      expect(g.isPending, true);
      expect(g.isApproved, false);
      expect(g.isCrossWorkspace, true);
    });

    test('approved grant', () {
      final g = ReencryptionGrant(
        id: 'g2', sourceWorkspaceId: 'w1', targetWorkspaceId: 'w1',
        documentId: 'd1', status: ReencryptGrantStatus.approved,
        grantedBy: 'u1', approvedBy: 'u2',
        sourceKeyFingerprint: 'sha256:a',
        targetKeyFingerprint: 'sha256:b',
      );
      expect(g.isApproved, true);
      expect(g.isCrossWorkspace, false);
    });
  });

  group('KeyLifecycleEvent', () {
    test('rotation event', () {
      final k = KeyLifecycleEvent(
        id: 'k1', workspaceId: 'w1',
        action: KeyLifecycleAction.rotation,
        keyFingerprint: 'sha256:new',
        actorId: 'u1',
        affectedMembers: ['u2', 'u3'],
        reason: 'quarterly',
        performedAt: DateTime(2026, 7, 14),
      );
      expect(k.isRotation, true);
      expect(k.isRecovery, false);
      expect(k.isEscrow, false);
      expect(k.affectsMembers, true);
    });

    test('escrow deposit', () {
      final k = KeyLifecycleEvent(
        id: 'k2', workspaceId: 'w1',
        action: KeyLifecycleAction.escrowDeposit,
        keyFingerprint: 'sha256:esc',
        actorId: 'u1',
        affectedMembers: [],
        reason: 'backup',
        performedAt: DateTime(2026, 7, 14),
      );
      expect(k.isEscrow, true);
      expect(k.affectsMembers, false);
    });
  });

  group('AccessAuditEntry', () {
    test('permitted access', () {
      final a = AccessAuditEntry(
        id: 'a1', shareId: 's1', userId: 'u1',
        verdict: AccessAuditVerdict.permitted,
        accessedAt: DateTime(2026, 7, 14),
        ipHash: 'hash123',
      );
      expect(a.wasPermitted, true);
      expect(a.wasDenied, false);
    });

    test('denied access', () {
      final a = AccessAuditEntry(
        id: 'a2', shareId: 's1', userId: 'u2',
        verdict: AccessAuditVerdict.denied,
        accessedAt: DateTime(2026, 7, 14),
      );
      expect(a.wasDenied, true);
      expect(a.wasPermitted, false);
    });
  });
}
