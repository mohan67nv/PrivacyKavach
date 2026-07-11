// Widget test for VaultOverviewScreen -- the main document-listing screen
// for the "scan -> vault -> review" workflow, one of Sprint 10 Story
// 4's core five workflows.
//
// Deliberately does NOT initialize Supabase or mock the Supabase JS
// client chain -- vaultDocumentsProvider is overridden directly via
// ProviderScope(overrides: [...]), sidestepping authStateProvider's
// Supabase.instance.client dependency entirely. This is the pattern to
// follow for testing any other Riverpod+Supabase screen in this codebase.

import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:kavach_app/features/vault/screens/vault_overview_screen.dart';
import 'package:kavach_app/features/vault/providers/vault_provider.dart';

void main() {
  final sampleDocs = <Map<String, dynamic>>[
    {
      'id': 'doc-aadhaar-1',
      'document_type': 'aadhaar',
      'consent_status': 'granted',
      'created_at': '2026-01-15T10:00:00Z',
      'tenant_id': 'tenant-1',
    },
    {
      'id': 'doc-pan-1',
      'document_type': 'pan',
      'consent_status': 'pending',
      'created_at': '2026-01-16T10:00:00Z',
      'tenant_id': 'tenant-1',
    },
    {
      'id': 'doc-passport-1',
      'document_type': 'passport',
      'consent_status': 'granted',
      'created_at': '2026-01-17T10:00:00Z',
      'tenant_id': 'tenant-1',
    },
  ];

  Widget buildTestApp(List<Override> overrides) {
    final router = GoRouter(
      initialLocation: '/vault',
      routes: [
        GoRoute(path: '/vault', builder: (context, state) => const VaultOverviewScreen()),
        GoRoute(
          path: '/vault/detail/:id',
          builder: (context, state) => Scaffold(body: Text('Detail for ${state.pathParameters['id']}')),
        ),
      ],
    );
    return ProviderScope(
      overrides: overrides,
      child: MaterialApp.router(routerConfig: router),
    );
  }

  group('VaultOverviewScreen', () {
    testWidgets('shows a loading indicator while vaultDocumentsProvider resolves', (WidgetTester tester) async {
      final completer = Completer<List<Map<String, dynamic>>>();
      await tester.pumpWidget(buildTestApp([
        vaultDocumentsProvider.overrideWith((ref) => completer.future),
      ]));

      // Before the future resolves.
      expect(find.byType(CircularProgressIndicator), findsOneWidget);

      // Drain the pending future so the test doesn't leave it hanging
      // past widget disposal (flutter_test asserts on pending timers).
      completer.complete(sampleDocs);
      await tester.pumpAndSettle();
    });

    testWidgets('renders the document count and one card per document once loaded', (WidgetTester tester) async {
      await tester.pumpWidget(buildTestApp([
        vaultDocumentsProvider.overrideWith((ref) async => sampleDocs),
      ]));
      await tester.pumpAndSettle();

      expect(find.text('3 documents encrypted & secured'), findsOneWidget);
      expect(find.text('AADHAAR'), findsOneWidget);
      expect(find.text('PAN'), findsOneWidget);
      expect(find.text('PASSPORT'), findsOneWidget);
    });

    testWidgets('consent status chips reflect consent_status per document', (WidgetTester tester) async {
      await tester.pumpWidget(buildTestApp([
        vaultDocumentsProvider.overrideWith((ref) async => sampleDocs),
      ]));
      await tester.pumpAndSettle();

      // 2 granted (aadhaar, passport), 1 pending (pan) -- in the "All" tab.
      expect(find.text('Granted'), findsNWidgets(2));
      expect(find.text('Pending'), findsOneWidget);
    });

    testWidgets('searching filters the document list by document type', (WidgetTester tester) async {
      await tester.pumpWidget(buildTestApp([
        vaultDocumentsProvider.overrideWith((ref) async => sampleDocs),
      ]));
      await tester.pumpAndSettle();

      await tester.enterText(find.byType(TextField), 'aadhaar');
      await tester.pumpAndSettle();

      expect(find.text('AADHAAR'), findsOneWidget);
      expect(find.text('PAN'), findsNothing);
      expect(find.text('PASSPORT'), findsNothing);
    });

    testWidgets('tapping the Pending tab shows only documents without consent', (WidgetTester tester) async {
      await tester.pumpWidget(buildTestApp([
        vaultDocumentsProvider.overrideWith((ref) async => sampleDocs),
      ]));
      await tester.pumpAndSettle();

      await tester.tap(find.text('Pending (1)'));
      await tester.pumpAndSettle();

      expect(find.text('PAN'), findsOneWidget);
      expect(find.text('AADHAAR'), findsNothing);
      expect(find.text('PASSPORT'), findsNothing);
    });

    testWidgets('shows "You\'re offline" banner when vaultDocumentsIsCachedProvider is true',
        (WidgetTester tester) async {
      await tester.pumpWidget(buildTestApp([
        vaultDocumentsProvider.overrideWith((ref) async => sampleDocs),
        vaultDocumentsIsCachedProvider.overrideWith((ref) => true),
      ]));
      await tester.pumpAndSettle();

      expect(find.textContaining("You're offline"), findsOneWidget);
    });

    testWidgets('shows "No documents found" when the vault is empty', (WidgetTester tester) async {
      await tester.pumpWidget(buildTestApp([
        vaultDocumentsProvider.overrideWith((ref) async => <Map<String, dynamic>>[]),
      ]));
      await tester.pumpAndSettle();

      expect(find.text('No documents found.'), findsOneWidget);
      expect(find.text('0 documents encrypted & secured'), findsOneWidget);
    });

    testWidgets('shows the error state when vaultDocumentsProvider throws', (WidgetTester tester) async {
      await tester.pumpWidget(buildTestApp([
        vaultDocumentsProvider.overrideWith((ref) async => throw Exception('network error')),
      ]));
      await tester.pumpAndSettle();

      expect(find.textContaining('Error loading vault'), findsOneWidget);
    });

    testWidgets('tapping a document card navigates to its detail route', (WidgetTester tester) async {
      await tester.pumpWidget(buildTestApp([
        vaultDocumentsProvider.overrideWith((ref) async => sampleDocs),
      ]));
      await tester.pumpAndSettle();

      await tester.tap(find.text('AADHAAR'));
      await tester.pumpAndSettle();

      expect(find.text('Detail for doc-aadhaar-1'), findsOneWidget);
    });
  });
}
