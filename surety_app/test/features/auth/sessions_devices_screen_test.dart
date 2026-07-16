import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:surety_app/features/auth/application/identity_session_controller.dart';
import 'package:surety_app/features/auth/data/identity_models.dart';
import 'package:surety_app/features/auth/data/identity_repository.dart';
import 'package:surety_app/features/auth/presentation/sessions_devices_screen.dart';

import 'fakes.dart';

class _FixedIdentitySessionController extends IdentitySessionController {
  _FixedIdentitySessionController(this.fixedId);
  final String? fixedId;

  @override
  Future<String?> build() async => fixedId;
}

AuthSessionInfo _session(String id, {DateTime? lastSeen}) => AuthSessionInfo(
  id: id,
  status: 'active',
  createdAt: DateTime.utc(2026, 1, 1),
  lastSeenAt: lastSeen ?? DateTime.utc(2026, 1, 1),
  expiresAt: DateTime.utc(2026, 2, 1),
);

void main() {
  testWidgets('marks the current session and hides its revoke action', (
    tester,
  ) async {
    final repository = FakeIdentityRepository()
      ..sessions = [_session('session-1'), _session('session-2')];

    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          identityRepositoryProvider.overrideWithValue(repository),
          identitySessionControllerProvider.overrideWith(
            () => _FixedIdentitySessionController('session-1'),
          ),
        ],
        child: const MaterialApp(home: SessionsDevicesScreen()),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('This device'), findsOneWidget);
    expect(find.text('Another session'), findsOneWidget);
    // One IconButton for the other session's revoke; none for the current one.
    expect(find.byIcon(Icons.logout_rounded), findsOneWidget);
    expect(
      find.text('Sign out of all other devices'),
      findsOneWidget,
    );
  });

  testWidgets('revoking a session removes it from the list', (tester) async {
    final repository = FakeIdentityRepository()
      ..sessions = [_session('session-1'), _session('session-2')];

    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          identityRepositoryProvider.overrideWithValue(repository),
          identitySessionControllerProvider.overrideWith(
            () => _FixedIdentitySessionController('session-1'),
          ),
        ],
        child: const MaterialApp(home: SessionsDevicesScreen()),
      ),
    );
    await tester.pumpAndSettle();

    await tester.tap(find.byIcon(Icons.logout_rounded));
    await tester.pumpAndSettle();

    expect(repository.revokedSessionIds, ['session-2']);
    expect(find.text('Another session'), findsNothing);
  });

  testWidgets('shows an empty state with no sessions', (tester) async {
    final repository = FakeIdentityRepository();

    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          identityRepositoryProvider.overrideWithValue(repository),
          identitySessionControllerProvider.overrideWith(
            () => _FixedIdentitySessionController(null),
          ),
        ],
        child: const MaterialApp(home: SessionsDevicesScreen()),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('No active sessions'), findsOneWidget);
  });
}
