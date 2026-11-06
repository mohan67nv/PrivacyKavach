import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:surety_app/features/auth/application/identity_session_controller.dart';
import 'package:surety_app/features/auth/data/identity_models.dart';
import 'package:surety_app/features/auth/data/identity_repository.dart';
import 'package:surety_app/features/auth/presentation/security_factors_screen.dart';

import 'fakes.dart';

class _FixedIdentitySessionController extends IdentitySessionController {
  @override
  Future<String?> build() async => 'session-1';
}

AuthFactorInfo _factor(String id, AuthFactorKind kind) => AuthFactorInfo(
  id: id,
  kind: kind,
  enrolledAt: DateTime.utc(2026, 1, 1),
);

Future<void> _pump(
  WidgetTester tester,
  FakeIdentityRepository repository,
) async {
  await tester.pumpWidget(
    ProviderScope(
      overrides: [
        identityRepositoryProvider.overrideWithValue(repository),
        identitySessionControllerProvider.overrideWith(
          () => _FixedIdentitySessionController(),
        ),
      ],
      child: const MaterialApp(home: SecurityFactorsScreen()),
    ),
  );
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('the only sign-in method cannot be revoked (SF-1)', (
    tester,
  ) async {
    final repository = FakeIdentityRepository()
      ..factors = [_factor('f1', AuthFactorKind.otpPhone)];
    await _pump(tester, repository);

    final button = tester.widget<IconButton>(find.byType(IconButton));
    expect(button.onPressed, isNull);
  });

  testWidgets('a redundant factor can be revoked after reauth', (
    tester,
  ) async {
    final repository = FakeIdentityRepository()
      ..factors = [
        _factor('f1', AuthFactorKind.otpPhone),
        _factor('f2', AuthFactorKind.otpEmail),
      ]
      ..reauthStatus = const ReauthStatus(allowed: true);
    await _pump(tester, repository);

    await tester.tap(find.byType(IconButton).first);
    await tester.pumpAndSettle();

    expect(repository.revokedFactorIds, isNotEmpty);
    expect(find.byType(Card), findsOneWidget);
  });

  testWidgets(
    'removing the last non-biometric fallback is blocked (SF-2)',
    (tester) async {
      final repository = FakeIdentityRepository()
        ..factors = [
          _factor('f1', AuthFactorKind.otpPhone),
          _factor('f2', AuthFactorKind.biometric),
        ];
      await _pump(tester, repository);

      final buttons = tester
          .widgetList<IconButton>(find.byType(IconButton))
          .toList();
      // f1 (otp) is blocked because f2 (biometric) depends on it.
      expect(buttons[0].onPressed, isNull);
      // f2 (biometric) itself is always removable.
      expect(buttons[1].onPressed, isNotNull);
    },
  );
}
