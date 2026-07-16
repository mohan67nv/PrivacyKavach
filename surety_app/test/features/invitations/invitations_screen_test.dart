import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:surety_app/core/platform/platform_failure.dart';
import 'package:surety_app/features/invitations/data/invitation_models.dart';
import 'package:surety_app/features/invitations/data/invitation_repository.dart';
import 'package:surety_app/features/invitations/presentation/invitations_screen.dart';
import 'package:surety_app/features/workspace/data/workspace_models.dart';
import 'package:surety_app/features/workspace/data/workspace_repository.dart';

final class _FakeInvitationRepository implements InvitationRepository {
  List<WorkspaceInvitation> invitations = const [];
  Object? listError;
  final resendedIds = <String>[];
  final cancelledIds = <String>[];

  @override
  Future<List<WorkspaceInvitation>> listInvitations(String workspaceId) async {
    if (listError case final error?) throw error;
    return invitations;
  }

  @override
  Future<CreatedInvitation> createInvitation({
    required String workspaceId,
    required String channel,
    String? contactValue,
    String? contactKind,
    String? roleId,
  }) async => CreatedInvitation(
    invitationId: 'new',
    token: 'tok_123',
    expiresAt: DateTime.utc(2026, 2, 1),
  );

  @override
  Future<void> resendInvitation(String workspaceId, String invitationId) async {
    resendedIds.add(invitationId);
  }

  @override
  Future<void> cancelInvitation(String workspaceId, String invitationId) async {
    cancelledIds.add(invitationId);
  }

  @override
  Future<InvitationPreview> viewInvitation(String token) async =>
      throw UnimplementedError();

  @override
  Future<AcceptedInvitation> acceptInvitation(String token) async =>
      throw UnimplementedError();
}

final class _FakeWorkspaceRepository implements WorkspaceRepository {
  @override
  Future<List<WorkspaceMembership>> listMyMemberships() async => [];

  @override
  Future<CreatedWorkspace> createOrganization(String name) async =>
      throw UnimplementedError();

  @override
  Future<List<WorkspaceMember>> listMembers(String workspaceId) async => [];

  @override
  Future<List<WorkspaceRole>> listRoles(String workspaceId) async => [];

  @override
  Future<void> assignRole(
    String workspaceId,
    String userId,
    String roleId,
  ) async {}

  @override
  Future<void> revokeRole(
    String workspaceId,
    String userId,
    String roleId,
  ) async {}

  @override
  Future<void> suspendMember(String workspaceId, String userId) async {}

  @override
  Future<void> removeMember(String workspaceId, String userId) async {}

  @override
  Future<void> reactivateMember(String workspaceId, String userId) async {}
}

WorkspaceInvitation _invitation(
  String id, {
  required String status,
  String channel = 'email',
  int resendCount = 0,
  int maxResends = 3,
}) => WorkspaceInvitation(
  invitationId: id,
  channel: channel,
  status: status,
  roleName: 'member',
  resendCount: resendCount,
  maxResends: maxResends,
  expiresAt: DateTime.utc(2026, 12, 1),
  createdAt: DateTime.utc(2026, 1, 1),
);

Future<void> _pump(
  WidgetTester tester,
  _FakeInvitationRepository repository,
) async {
  SharedPreferences.setMockInitialValues({
    'surety.workspace.active': 'ws-1',
  });
  await tester.pumpWidget(
    ProviderScope(
      overrides: [
        invitationRepositoryProvider.overrideWithValue(repository),
        workspaceRepositoryProvider.overrideWithValue(
          _FakeWorkspaceRepository(),
        ),
      ],
      child: const MaterialApp(home: InvitationsScreen()),
    ),
  );
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('lists invitations with channel, role and status', (
    tester,
  ) async {
    final repository = _FakeInvitationRepository()
      ..invitations = [
        _invitation('i1', status: 'sent'),
        _invitation('i2', status: 'accepted', channel: 'link'),
      ];
    await _pump(tester, repository);

    expect(find.textContaining('Email · member'), findsOneWidget);
    expect(find.textContaining('Shareable link · member'), findsOneWidget);
    expect(find.text('sent'), findsOneWidget);
    expect(find.text('accepted'), findsOneWidget);
  });

  testWidgets('resend is offered only within the channel limit', (
    tester,
  ) async {
    final repository = _FakeInvitationRepository()
      ..invitations = [
        _invitation('i1', status: 'sent', resendCount: 0, maxResends: 3),
        _invitation('i2', status: 'sent', resendCount: 3, maxResends: 3),
      ];
    await _pump(tester, repository);

    expect(find.widgetWithText(TextButton, 'Resend'), findsOneWidget);
  });

  testWidgets('cancel is offered only while sent/viewed', (tester) async {
    final repository = _FakeInvitationRepository()
      ..invitations = [_invitation('i1', status: 'accepted')];
    await _pump(tester, repository);

    expect(find.widgetWithText(TextButton, 'Cancel'), findsNothing);
  });

  testWidgets('tapping resend calls the repository and reloads', (
    tester,
  ) async {
    final repository = _FakeInvitationRepository()
      ..invitations = [_invitation('i1', status: 'sent')];
    await _pump(tester, repository);

    await tester.tap(find.widgetWithText(TextButton, 'Resend'));
    await tester.pumpAndSettle();

    expect(repository.resendedIds, ['i1']);
  });

  testWidgets('shows a denied state for non-admins', (tester) async {
    final repository = _FakeInvitationRepository()
      ..listError = const PlatformFailure(
        PlatformFailureKind.unauthorized,
        'You need admin access to view this workspace\'s invitations.',
      );
    await _pump(tester, repository);

    expect(find.text('Admins only'), findsOneWidget);
  });

  testWidgets('shows an empty state with no invitations', (tester) async {
    final repository = _FakeInvitationRepository();
    await _pump(tester, repository);

    expect(find.text('No invitations yet'), findsOneWidget);
  });
}
