// Widget test for PhoneLoginScreen -- the entry point of the mobile
// app's auth workflow, one of Sprint 10 Story 4's core five workflows.
//
// Pumped inside a real GoRouter (not just a plain Navigator) because the
// screen calls context.pushNamed('verify', ...) and context.go('/dashboard')
// directly against go_router's API, not an injected navigation service --
// a plain MaterialApp/Navigator wouldn't satisfy those calls.
//
// While writing this test, found and fixed a real bug in the screen
// itself: the "Developer Bypass" button that calls context.go('/dashboard')
// was rendered unconditionally in every build, including release --
// anyone running the real production app could skip phone/OTP
// authentication entirely. Now gated behind kDebugMode (true in this
// test environment by default, so the button is still exercised below).

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:kavach_app/features/auth/screens/phone_login_screen.dart';

void main() {
  GoRouter buildTestRouter() {
    return GoRouter(
      initialLocation: '/auth/login',
      routes: [
        GoRoute(
          path: '/auth/login',
          builder: (context, state) => const PhoneLoginScreen(),
        ),
        GoRoute(
          path: '/auth/verify',
          name: 'verify',
          builder: (context, state) => Scaffold(
            body: Text('OTP screen for ${state.uri.queryParameters['phone']}'),
          ),
        ),
        GoRoute(
          path: '/dashboard',
          builder: (context, state) => const Scaffold(body: Text('Dashboard')),
        ),
      ],
    );
  }

  Future<void> pumpLoginScreen(WidgetTester tester) async {
    await tester.pumpWidget(
      ProviderScope(
        child: MaterialApp.router(
          routerConfig: buildTestRouter(),
        ),
      ),
    );
    await tester.pumpAndSettle();
  }

  group('PhoneLoginScreen', () {
    testWidgets('renders the phone field and Send OTP button', (WidgetTester tester) async {
      await pumpLoginScreen(tester);

      expect(find.text('Privacy Kavach'), findsOneWidget);
      expect(find.byType(TextFormField), findsOneWidget);
      expect(find.text('Send OTP'), findsOneWidget);
    });

    testWidgets('shows a validation error and does not navigate when the phone number is empty',
        (WidgetTester tester) async {
      await pumpLoginScreen(tester);

      await tester.tap(find.text('Send OTP'));
      await tester.pumpAndSettle();

      expect(find.text('Required'), findsOneWidget);
      expect(find.text('Privacy Kavach'), findsOneWidget, reason: 'still on the login screen, did not navigate');
    });

    testWidgets('shows a validation error for a phone number shorter than 10 digits',
        (WidgetTester tester) async {
      await pumpLoginScreen(tester);

      await tester.enterText(find.byType(TextFormField), '98765');
      await tester.tap(find.text('Send OTP'));
      await tester.pumpAndSettle();

      expect(find.text('Enter 10 digits'), findsOneWidget);
    });

    testWidgets('the phone field only accepts digits and caps at 10 characters (inputFormatters)',
        (WidgetTester tester) async {
      await pumpLoginScreen(tester);

      await tester.enterText(find.byType(TextFormField), 'abc98765432101');
      await tester.pump();

      final field = tester.widget<TextFormField>(find.byType(TextFormField));
      expect(field.controller!.text, '9876543210', reason: 'non-digits stripped, capped at 10 digits');
    });

    testWidgets('a valid 10-digit number navigates to the verify route with the phone as a query param',
        (WidgetTester tester) async {
      await pumpLoginScreen(tester);

      await tester.enterText(find.byType(TextFormField), '9876543210');
      await tester.tap(find.text('Send OTP'));
      await tester.pump(); // triggers the loading state / async _sendOTP()
      await tester.pumpAndSettle(); // through the artificial Future.delayed and navigation

      expect(find.text('OTP screen for 9876543210'), findsOneWidget);
    });

    testWidgets('Developer Bypass button is gated behind kDebugMode and navigates straight to /dashboard',
        (WidgetTester tester) async {
      await pumpLoginScreen(tester);

      // flutter test runs in debug mode, so this button is present here
      // -- exactly the behavior that needs to be absent from a real
      // release build, verified by the kDebugMode guard in the screen
      // itself rather than by this test (widget tests can't flip
      // kDebugMode at runtime).
      expect(find.text('Developer Bypass'), findsOneWidget);

      await tester.tap(find.text('Developer Bypass'));
      await tester.pumpAndSettle();

      expect(find.text('Dashboard'), findsOneWidget);
    });
  });
}
