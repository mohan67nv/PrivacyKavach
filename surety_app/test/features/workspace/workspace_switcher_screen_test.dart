import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:surety_app/features/workspace/data/workspace_models.dart';
import 'package:surety_app/features/workspace/data/workspace_repository.dart';
import 'package:surety_app/features/workspace/presentation/workspace_switcher_screen.dart';

final class _FakeWorkspaceRepository implements WorkspaceRepository {
  List<WorkspaceMembership> memberships = const [];

  @override
  Future<List<WorkspaceMembership>> listMyMemberships() async => memberships;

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

WorkspaceMembership _membership(
  String workspaceId, {
  required String status,
  String name = 'Workspace',
}) => WorkspaceMembership(
  membershipId: 'm-$workspaceId',
  workspaceId: workspaceId,
  status: status,
  workspaceName: name,
  organizationName: 'Org',
  roleNames: const ['member'],
);

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  testWidgets('lists memberships and marks none active before a selection', (
    tester,
  ) async {
    final repository = _FakeWorkspaceRepository()
      ..memberships = [
        _membership('ws-1', status: 'active', name: 'Acme CA'),
        _membership('ws-2', status: 'active', name: 'Beta Firm'),
      ];

    await tester.pumpWidget(
      ProviderScope(
        overrides: [workspaceRepositoryProvider.overrideWithValue(repository)],
        child: const MaterialApp(home: WorkspaceSwitcherScreen()),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Acme CA'), findsOneWidget);
    expect(find.text('Beta Firm'), findsOneWidget);
    expect(find.byIcon(Icons.check_circle_rounded), findsNothing);
  });

  testWidgets('selecting a workspace marks it active', (tester) async {
    final repository = _FakeWorkspaceRepository()
      ..memberships = [
        _membership('ws-1', status: 'active', name: 'Acme CA'),
        _membership('ws-2', status: 'active', name: 'Beta Firm'),
      ];

    await tester.pumpWidget(
      ProviderScope(
        overrides: [workspaceRepositoryProvider.overrideWithValue(repository)],
        child: const MaterialApp(home: WorkspaceSwitcherScreen()),
      ),
    );
    await tester.pumpAndSettle();

    await tester.tap(find.text('Acme CA'));
    await tester.pumpAndSettle();

    expect(find.byIcon(Icons.check_circle_rounded), findsOneWidget);
  });

  testWidgets('a non-active membership cannot be selected', (tester) async {
    final repository = _FakeWorkspaceRepository()
      ..memberships = [_membership('ws-1', status: 'invited', name: 'Pending')];

    await tester.pumpWidget(
      ProviderScope(
        overrides: [workspaceRepositoryProvider.overrideWithValue(repository)],
        child: const MaterialApp(home: WorkspaceSwitcherScreen()),
      ),
    );
    await tester.pumpAndSettle();

    final inkWell = tester.widget<InkWell>(
      find.byKey(const ValueKey('workspace-tile-tap')),
    );
    expect(inkWell.onTap, isNull);
    expect(find.text('invited'), findsOneWidget);
  });

  testWidgets('shows an empty state with no memberships', (tester) async {
    final repository = _FakeWorkspaceRepository();

    await tester.pumpWidget(
      ProviderScope(
        overrides: [workspaceRepositoryProvider.overrideWithValue(repository)],
        child: const MaterialApp(home: WorkspaceSwitcherScreen()),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('No workspaces yet'), findsOneWidget);
  });
}
