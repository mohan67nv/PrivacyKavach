import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:shimmer/shimmer.dart';
import 'package:surety_app/app/surety_app.dart';
import 'package:surety_app/core/config/app_environment.dart';
import 'package:surety_app/core/capabilities/capability_manifest.dart';
import 'package:surety_app/core/security/secure_value_store.dart';
import 'package:surety_app/core/theme/surety_tokens.dart';
import 'package:surety_app/core/theme/theme_controller.dart';
import 'package:surety_app/core/theme/theme_registry.dart';
import 'package:surety_app/core/widgets/surety_components.dart';
import 'package:surety_app/core/workspace/workspace_context.dart';
import 'package:surety_app/features/auth/data/phone_auth_repository.dart';
import 'package:surety_app/features/auth/presentation/phone_login_screen.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  group('environment', () {
    test('production configuration fails closed', () {
      expect(
        () => AppEnvironment.parse(
          name: 'production',
          supabaseUrl: 'http://localhost:54321',
          supabaseAnonKey: 'your-anon-key',
        ),
        throwsA(isA<EnvironmentException>()),
      );
    });

    test('test configuration accepts a local backend', () {
      final environment = AppEnvironment.parse(
        name: 'test',
        supabaseUrl: 'http://127.0.0.1:54321',
        supabaseAnonKey: 'test-anon-key',
      );
      expect(environment.name, AppEnvironmentName.test);
    });
  });

  group('themes and score bands', () {
    test('registry is additive', () {
      expect(SuretyThemeRegistry.definitions, hasLength(11));
      expect(SuretyThemeRegistry.official, hasLength(7));
      expect(SuretyThemeRegistry.compatibility, hasLength(4));
      expect(
        SuretyThemeRegistry.parseStored('wiseGreen'),
        SuretyThemeId.wiseGreen,
      );
      expect(
        SuretyThemeRegistry.parseStored('unknown'),
        SuretyThemeId.executivePaper,
      );
    });

    test('Home B score boundaries are exact', () {
      expect(PrivacyScoreTokens.bandFor(39), PrivacyScoreBand.critical);
      expect(PrivacyScoreTokens.bandFor(40), PrivacyScoreBand.warning);
      expect(PrivacyScoreTokens.bandFor(69), PrivacyScoreBand.warning);
      expect(PrivacyScoreTokens.bandFor(70), PrivacyScoreBand.healthy);
    });

    test(
      'theme preference persists without remapping compatibility IDs',
      () async {
        final container = ProviderContainer();
        addTearDown(container.dispose);
        await container.read(themePreferenceProvider.future);
        await container
            .read(themePreferenceProvider.notifier)
            .select(SuretyThemeId.wiseGreen);
        final stored = await SharedPreferences.getInstance();
        expect(stored.getString('surety.theme'), 'wiseGreen');
      },
    );
  });

  group('platform context', () {
    test('workspace context persists and clears', () async {
      final store = SharedPreferencesWorkspaceContextStore();
      await store.write(const WorkspaceContext(workspaceId: 'workspace-1'));
      expect((await store.read())?.workspaceId, 'workspace-1');
      await store.clear();
      expect(await store.read(), isNull);
    });

    test('capability manifest parses strict server response', () {
      final manifest = CapabilityManifest.fromJson({
        'organization_id': 'org-1',
        'workspace_id': 'workspace-1',
        'plan': 'solo',
        'authorization_revision': 'member:solo:0',
        'manifest': [
          {
            'id': 'vault',
            'name': 'Vault',
            'maturity': 'ready',
            'enabled': true,
            'deniedBy': <String>[],
          },
        ],
      });
      expect(manifest.workspaceId, 'workspace-1');
      expect(manifest.isEnabled('vault'), isTrue);
      expect(manifest.isEnabled('audit'), isFalse);
    });

    test('malformed capability manifest fails closed', () {
      expect(
        () => CapabilityManifest.fromJson({'manifest': <Object>[]}),
        throwsFormatException,
      );
    });

    test('secure value contract supports lifecycle cleanup', () async {
      final store = _MemorySecureValueStore();
      await store.write('device-key', 'wrapped-key');
      expect(await store.read('device-key'), 'wrapped-key');
      await store.delete('device-key');
      expect(await store.read('device-key'), isNull);
    });
  });

  testWidgets('Surety shell and quick actions render', (tester) async {
    await tester.pumpWidget(const ProviderScope(child: SuretyApp()));
    await tester.pumpAndSettle();

    expect(find.text('Surety'), findsOneWidget);
    expect(find.text('Home'), findsOneWidget);
    expect(find.text('Inbox'), findsOneWidget);
    expect(find.text('Vault'), findsOneWidget);
    expect(find.text('More'), findsOneWidget);

    await tester.tap(find.byIcon(Icons.add_rounded));
    await tester.pumpAndSettle();
    for (final action in ['Scan', 'Upload', 'Consent', 'Share', 'Request']) {
      expect(find.text(action), findsOneWidget);
    }
  });

  testWidgets('core button supports large text and minimum target', (
    tester,
  ) async {
    await tester.pumpWidget(
      MaterialApp(
        home: MediaQuery(
          data: const MediaQueryData(textScaler: TextScaler.linear(2)),
          child: Scaffold(
            body: Center(
              child: SuretyButton(label: 'Continue safely', onPressed: () {}),
            ),
          ),
        ),
      ),
    );
    final size = tester.getSize(find.byType(SuretyButton));
    expect(size.height, greaterThanOrEqualTo(SuretyA11y.minTouchTarget));
    expect(tester.takeException(), isNull);
  });

  testWidgets('core button is keyboard-focusable', (tester) async {
    final focusNode = FocusNode();
    addTearDown(focusNode.dispose);
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: Focus(
            focusNode: focusNode,
            child: SuretyButton(label: 'Review safely', onPressed: () {}),
          ),
        ),
      ),
    );
    focusNode.requestFocus();
    await tester.pump();
    expect(focusNode.hasFocus, isTrue);
  });

  testWidgets('skeleton disables shimmer when motion is reduced', (
    tester,
  ) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: MediaQuery(
          data: MediaQueryData(disableAnimations: true),
          child: Scaffold(body: SuretySkeleton()),
        ),
      ),
    );
    expect(find.byType(SuretySkeleton), findsOneWidget);
    expect(find.byType(Shimmer), findsNothing);
  });

  testWidgets('phone login requests SMS and shows OTP step', (tester) async {
    final repository = _FakePhoneAuthRepository();
    await tester.pumpWidget(
      ProviderScope(
        overrides: [phoneAuthRepositoryProvider.overrideWithValue(repository)],
        child: const MaterialApp(home: PhoneLoginScreen()),
      ),
    );
    await tester.enterText(
      find.byKey(const ValueKey('phone-input')),
      '9876543210',
    );
    await tester.tap(find.text('Send SMS code'));
    await tester.pumpAndSettle();
    expect(repository.sentPhone, '9876543210');
    expect(find.byKey(const ValueKey('otp-input')), findsOneWidget);
    expect(find.textContaining('sent an SMS code'), findsOneWidget);
  });

}

final class _MemorySecureValueStore implements SecureValueStore {
  final _values = <String, String>{};

  @override
  Future<void> delete(String key) async => _values.remove(key);

  @override
  Future<String?> read(String key) async => _values[key];

  @override
  Future<void> write(String key, String value) async {
    _values[key] = value;
  }
}

final class _FakePhoneAuthRepository implements PhoneAuthRepository {
  String? sentPhone;

  @override
  Future<void> sendOtp(String nationalNumber) async {
    sentPhone = nationalNumber;
  }

  @override
  Future<Session> verifyOtp(String nationalNumber, String otp) {
    throw UnimplementedError(
      'Session redemption is covered by integration testing.',
    );
  }
}
