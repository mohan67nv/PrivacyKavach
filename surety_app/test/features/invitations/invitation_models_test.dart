import 'package:flutter_test/flutter_test.dart';
import 'package:surety_app/features/invitations/data/invitation_models.dart';

void main() {
  group('state machine mirrors (ADR-0025)', () {
    test('canAcceptInvitation allows only sent/viewed', () {
      expect(canAcceptInvitation('sent'), isTrue);
      expect(canAcceptInvitation('viewed'), isTrue);
      expect(canAcceptInvitation('accepted'), isFalse);
      expect(canAcceptInvitation('expired'), isFalse);
    });

    test('canCancelInvitation allows only sent/viewed', () {
      expect(canCancelInvitation('sent'), isTrue);
      expect(canCancelInvitation('viewed'), isTrue);
      expect(canCancelInvitation('cancelled'), isFalse);
    });

    test('canResendInvitation allows only sent', () {
      expect(canResendInvitation('sent'), isTrue);
      expect(canResendInvitation('viewed'), isFalse);
    });

    test('isResendAllowed respects the channel maximum', () {
      expect(isResendAllowed(0, 3), isTrue);
      expect(isResendAllowed(3, 3), isFalse);
    });

    test('kInvitationChannels mirrors the 6-channel B5 contract', () {
      expect(kInvitationChannels, hasLength(6));
      final emailChannel = kInvitationChannels.firstWhere(
        (c) => c.id == 'email',
      );
      expect(emailChannel.requiresContact, isTrue);
      expect(emailChannel.contactKind, 'email');
      final qrChannel = kInvitationChannels.firstWhere((c) => c.id == 'qr');
      expect(qrChannel.requiresContact, isFalse);
    });
  });

  group('WorkspaceInvitation.fromJson', () {
    test('parses a full invitation row', () {
      final invitation = WorkspaceInvitation.fromJson({
        'invitation_id': 'i1',
        'channel': 'email',
        'status': 'sent',
        'role_name': 'member',
        'resend_count': 0,
        'max_resends': 3,
        'expires_at': '2026-01-08T00:00:00Z',
        'created_at': '2026-01-01T00:00:00Z',
      });
      expect(invitation.channel, 'email');
      expect(invitation.isExpired, isTrue);
    });

    test('rejects a malformed row', () {
      expect(
        () => WorkspaceInvitation.fromJson({'invitation_id': 'i1'}),
        throwsFormatException,
      );
    });
  });

  group('InvitationPreview.fromJson', () {
    test('parses a preview response', () {
      final preview = InvitationPreview.fromJson({
        'workspace_name': 'Acme CA',
        'channel': 'link',
        'status': 'sent',
        'expires_at': '2026-01-08T00:00:00Z',
      });
      expect(preview.workspaceName, 'Acme CA');
    });
  });

  group('AcceptedInvitation.fromJson', () {
    test('parses a fresh acceptance', () {
      final accepted = AcceptedInvitation.fromJson({
        'workspace_id': 'ws1',
        'personal_vault_id': 'pv1',
        'membership_id': 'm1',
      });
      expect(accepted.workspaceId, 'ws1');
      expect(accepted.alreadyMember, isFalse);
    });

    test('parses an already-member response', () {
      final accepted = AcceptedInvitation.fromJson({
        'workspace_id': 'ws1',
        'already_member': true,
      });
      expect(accepted.alreadyMember, isTrue);
      expect(accepted.personalVaultId, isNull);
    });
  });
}
