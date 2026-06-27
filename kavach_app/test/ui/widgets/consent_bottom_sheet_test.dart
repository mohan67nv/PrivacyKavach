// Widget test for ConsentBottomSheet -- the DPDP consent-capture step of
// the "scan -> detect PII -> vault" workflow, one of Sprint 10 Story 4's
// core five workflows. Chosen as the first target because it's the only
// screen in the app with zero Riverpod/Supabase coupling (plain
// StatefulWidget, callback props) -- highest test-value-to-setup-cost
// ratio, and a real regression here (e.g. "Confirm" becoming pressable
// before a purpose is selected) would mean PII gets vaulted without a
// captured lawful purpose, a real DPDP compliance problem.

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/ui/widgets/consent_bottom_sheet.dart';

void main() {
  group('ConsentBottomSheet', () {
    testWidgets('renders all 5 purpose options and the confirm button',
        (WidgetTester tester) async {
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: ConsentBottomSheet(
              inventoryId: 'inv-1',
              onConsentGranted: (_) {},
            ),
          ),
        ),
      );

      expect(find.text('Data Protection Consent'), findsOneWidget);
      expect(find.text('KYC / Identity Verification'), findsOneWidget);
      expect(find.text('Loan Application'), findsOneWidget);
      expect(find.text('Account Opening'), findsOneWidget);
      expect(find.text('Auditing / Compliance'), findsOneWidget);
      expect(find.text('Other'), findsOneWidget);
      expect(find.text('Confirm & Vault'), findsOneWidget);
    });

    testWidgets(
        'Confirm & Vault is disabled until a purpose is selected -- PII must never be vaulted without a captured lawful purpose',
        (WidgetTester tester) async {
      var granted = false;

      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: ConsentBottomSheet(
              inventoryId: 'inv-1',
              onConsentGranted: (_) => granted = true,
            ),
          ),
        ),
      );

      final confirmButtonFinder = find.widgetWithText(ElevatedButton, 'Confirm & Vault');
      final buttonBefore = tester.widget<ElevatedButton>(confirmButtonFinder);
      expect(buttonBefore.onPressed, isNull, reason: 'button must be disabled with no purpose selected');

      // Tapping a disabled button must not invoke the callback.
      await tester.tap(confirmButtonFinder, warnIfMissed: false);
      await tester.pump();
      expect(granted, isFalse);
    });

    testWidgets('selecting a purpose enables Confirm & Vault and invokes the callback with that exact purpose',
        (WidgetTester tester) async {
      String? capturedPurpose;

      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: ConsentBottomSheet(
              inventoryId: 'inv-1',
              onConsentGranted: (purpose) => capturedPurpose = purpose,
            ),
          ),
        ),
      );

      await tester.tap(find.text('Loan Application'));
      await tester.pump();

      final confirmButtonFinder = find.widgetWithText(ElevatedButton, 'Confirm & Vault');
      final buttonAfter = tester.widget<ElevatedButton>(confirmButtonFinder);
      expect(buttonAfter.onPressed, isNotNull, reason: 'button must become enabled once a purpose is selected');

      await tester.tap(confirmButtonFinder);
      await tester.pumpAndSettle();

      expect(capturedPurpose, 'Loan Application');
    });

    testWidgets('selecting a different purpose replaces the previous selection (single-select radio group)',
        (WidgetTester tester) async {
      String? capturedPurpose;

      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: ConsentBottomSheet(
              inventoryId: 'inv-1',
              onConsentGranted: (purpose) => capturedPurpose = purpose,
            ),
          ),
        ),
      );

      await tester.tap(find.text('KYC / Identity Verification'));
      await tester.pump();
      await tester.tap(find.text('Other'));
      await tester.pump();

      await tester.tap(find.widgetWithText(ElevatedButton, 'Confirm & Vault'));
      await tester.pumpAndSettle();

      expect(capturedPurpose, 'Other');
    });
  });
}
