import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:surety_app/core/platform/platform_failure.dart';
import 'package:surety_app/features/invitations/data/invitation_models.dart';
import 'package:surety_app/features/invitations/data/invitation_repository.dart';
import 'package:surety_app/features/invitations/presentation/accept_invitation_screen.dart';

final class _FakeInvitationRepository implements InvitationRepository {
  InvitationPreview? preview;
  Object? previewError;
  String? acceptedToken;

  @override
  Future<List<WorkspaceInvitation>> listInvitations(String workspaceId) async =>
      [];

  @override
  Future<CreatedInvitation> createInvitation({
    required String workspaceId,
    required String channel,
    String? contactValue,
    String? contactKind,
    String? roleId,
  }) async => throw UnimplementedError();

  @override
  Future<void> resendInvitation(String workspaceId, String invitationId) async {}

  @override
  Future<void> cancelInvitation(String workspaceId, String invitationId) async {}

  @override
  Future<InvitationPreview> viewInvitation(String token) async {
    if (previewError case final error?) throw error;
    return preview!;
  }

  @override
  Future<AcceptedInvitation> acceptInvitation(String token) async {
    acceptedToken = token;
    return const AcceptedInvitation(
      workspaceId: 'ws-new',
      personalVaultId: 'pv-1',
      alreadyMember: false,
    );
  }
}

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  testWidgets('previews the workspace name before accepting', (tester) async {
    final repository = _FakeInvitationRepository()
      ..preview = InvitationPreview(
        workspaceName: 'Acme CA',
        channel: 'link',
        status: 'sent',
        expiresAt: DateTime.utc(2026, 12, 1),
      );

    await tester.pumpWidget(
      ProviderScope(
        overrides: [invitationRepositoryProvider.overrideWithValue(repository)],
        child: const MaterialApp(home: AcceptInvitationScreen()),
      ),
    );

    await tester.enterText(find.byType(TextField), 'invite-code-123');
    await tester.tap(find.text('Continue'));
    await tester.pumpAndSettle();

    expect(find.text('Acme CA'), findsOneWidget);
    expect(find.text('Accept'), findsOneWidget);
  });

  testWidgets('an expired invitation disables accept', (tester) async {
    final repository = _FakeInvitationRepository()
      ..preview = InvitationPreview(
        workspaceName: 'Acme CA',
        channel: 'link',
        status: 'expired',
        expiresAt: DateTime.utc(2020, 1, 1),
      );

    await tester.pumpWidget(
      ProviderScope(
        overrides: [invitationRepositoryProvider.overrideWithValue(repository)],
        child: const MaterialApp(home: AcceptInvitationScreen()),
      ),
    );

    await tester.enterText(find.byType(TextField), 'expired-code');
    await tester.tap(find.text('Continue'));
    await tester.pumpAndSettle();

    expect(find.text('This invitation has expired.'), findsOneWidget);
    final button = tester.widget<FilledButton>(find.byType(FilledButton));
    expect(button.onPressed, isNull);
  });

  testWidgets('an invalid code shows an error and stays on the entry step', (
    tester,
  ) async {
    final repository = _FakeInvitationRepository()
      ..previewError = const PlatformFailure(
        PlatformFailureKind.invalidInput,
        'That invite code is not valid.',
      );

    await tester.pumpWidget(
      ProviderScope(
        overrides: [invitationRepositoryProvider.overrideWithValue(repository)],
        child: const MaterialApp(home: AcceptInvitationScreen()),
      ),
    );

    await tester.enterText(find.byType(TextField), 'garbage');
    await tester.tap(find.text('Continue'));
    await tester.pumpAndSettle();

    expect(find.text('That invite code is not valid.'), findsOneWidget);
    expect(find.byType(TextField), findsOneWidget);
  });
}
