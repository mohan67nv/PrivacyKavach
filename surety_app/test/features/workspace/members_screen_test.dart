import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:surety_app/core/platform/platform_failure.dart';
import 'package:surety_app/features/workspace/data/workspace_models.dart';
import 'package:surety_app/features/workspace/data/workspace_repository.dart';
import 'package:surety_app/features/workspace/presentation/members_screen.dart';

final class _FakeWorkspaceRepository implements WorkspaceRepository {
  List<WorkspaceMember> members = const [];
  List<WorkspaceRole> roles = const [];
  Object? membersError;

  final assignedRoleIds = <String>[];

  @override
  Future<List<WorkspaceMembership>> listMyMemberships() async => const [];

  @override
  Future<CreatedWorkspace> createOrganization(String name) async =>
      throw UnimplementedError();

  @override
  Future<List<WorkspaceMember>> listMembers(String workspaceId) async {
    if (membersError case final error?) throw error;
    return members;
  }

  @override
  Future<List<WorkspaceRole>> listRoles(String workspaceId) async => roles;

  @override
  Future<void> assignRole(
    String workspaceId,
    String userId,
    String roleId,
  ) async {
    assignedRoleIds.add(roleId);
  }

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

WorkspaceMember _member(
  String userId, {
  required List<String> roles,
  String status = 'active',
  String? name,
}) => WorkspaceMember(
  membershipId: 'm-$userId',
  userId: userId,
  status: status,
  joinedAt: DateTime.utc(2026, 1, 1),
  displayName: name ?? userId,
  roleNames: roles,
);

Future<void> _pump(
  WidgetTester tester,
  _FakeWorkspaceRepository repository,
) async {
  SharedPreferences.setMockInitialValues({
    'surety.workspace.active': 'ws-1',
  });
  await tester.pumpWidget(
    ProviderScope(
      overrides: [workspaceRepositoryProvider.overrideWithValue(repository)],
      child: const MaterialApp(home: MembersScreen()),
    ),
  );
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('lists members with their role and status', (tester) async {
    final repository = _FakeWorkspaceRepository()
      ..members = [
        _member('u1', roles: ['owner'], name: 'Priya Sharma'),
        _member('u2', roles: ['member'], name: 'Arun Kumar', status: 'invited'),
      ]
      ..roles = [
        const WorkspaceRole(id: 'r-owner', name: 'owner', kind: 'system'),
        const WorkspaceRole(id: 'r-member', name: 'member', kind: 'system'),
      ];

    await _pump(tester, repository);

    expect(find.text('Priya Sharma'), findsOneWidget);
    expect(find.text('Arun Kumar'), findsOneWidget);
    expect(find.text('owner'), findsOneWidget);
    expect(find.text('invited'), findsOneWidget);
  });

  testWidgets('shows a denied state when the caller is not admin/owner', (
    tester,
  ) async {
    final repository = _FakeWorkspaceRepository()
      ..membersError = const PlatformFailure(
        PlatformFailureKind.unauthorized,
        'You need admin access to view this workspace\'s members.',
      );

    await _pump(tester, repository);

    expect(find.text('Admins only'), findsOneWidget);
  });

  testWidgets('shows an empty state with no members', (tester) async {
    final repository = _FakeWorkspaceRepository();
    await _pump(tester, repository);

    expect(find.text('No members yet'), findsOneWidget);
  });

  testWidgets(
    'tapping a member opens role/lifecycle actions, disabled when the '
    'caller\'s own role cannot be resolved (fail-closed default)',
    (tester) async {
      final repository = _FakeWorkspaceRepository()
        ..members = [_member('u1', roles: ['owner'], name: 'Priya Sharma')]
        ..roles = [
          const WorkspaceRole(id: 'r-owner', name: 'owner', kind: 'system'),
          const WorkspaceRole(id: 'r-admin', name: 'admin', kind: 'system'),
        ];

      await _pump(tester, repository);
      await tester.tap(find.text('Priya Sharma'));
      await tester.pumpAndSettle();

      expect(find.text('admin'), findsOneWidget);
      // No authenticated test user is present, so the caller's own role
      // cannot be resolved — every admin action must default to disabled.
      final suspendTile = tester.widget<ListTile>(
        find.widgetWithText(ListTile, 'Suspend member'),
      );
      expect(suspendTile.enabled, isFalse);
      final removeTile = tester.widget<ListTile>(
        find.widgetWithText(ListTile, 'Remove from workspace'),
      );
      expect(removeTile.enabled, isFalse);

      await tester.tap(find.text('admin'));
      await tester.pumpAndSettle();
      expect(repository.assignedRoleIds, isEmpty);
    },
  );
}
