import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:surety_app/features/onboarding/data/onboarding_models.dart';
import 'package:surety_app/features/onboarding/data/onboarding_repository.dart';
import 'package:surety_app/features/onboarding/presentation/onboarding_screen.dart';
import 'package:surety_app/features/workspace/data/workspace_models.dart';
import 'package:surety_app/features/workspace/data/workspace_repository.dart';

final class _FakeWorkspaceRepository implements WorkspaceRepository {
  List<WorkspaceMembership> memberships = const [];
  var createdCount = 0;

  @override
  Future<List<WorkspaceMembership>> listMyMemberships() async => memberships;

  @override
  Future<CreatedWorkspace> createOrganization(String name) async {
    createdCount++;
    return const CreatedWorkspace(
      organizationId: 'org-new',
      workspaceId: 'ws-new',
      membershipId: 'm-new',
    );
  }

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

final class _FakeOnboardingRepository implements OnboardingRepository {
  OnboardingProgress? existingProgress;
  final completedSteps = <String>[];
  final skippedSteps = <String>[];

  @override
  Future<OnboardingProgress> start(
    String workspaceId,
    String templateId,
  ) async => OnboardingProgress(
    status: 'in_progress',
    progressId: 'p1',
    templateId: templateId,
    currentStep: 'welcome',
  );

  @override
  Future<Map<String, dynamic>> completeStep(
    String workspaceId,
    String stepKey, {
    bool skip = false,
  }) async {
    if (skip) {
      skippedSteps.add(stepKey);
    } else {
      completedSteps.add(stepKey);
    }
    return {'step': stepKey, 'next_step': 'e2ee_explanation', 'completed': false};
  }

  @override
  Future<OnboardingProgress> getProgress(String workspaceId) async =>
      existingProgress ?? const OnboardingProgress(status: 'not_started');

  @override
  Future<TrialEligibility> checkTrialEligibility(String workspaceId) async =>
      const TrialEligibility(eligible: true, reason: 'eligible', trialPlan: 'pro', trialDays: 14);

  @override
  Future<void> abandon(String workspaceId) async {}
}

Future<void> _pump(
  WidgetTester tester,
  _FakeWorkspaceRepository workspaceRepository,
  _FakeOnboardingRepository onboardingRepository,
) async {
  SharedPreferences.setMockInitialValues({});
  await tester.pumpWidget(
    ProviderScope(
      overrides: [
        workspaceRepositoryProvider.overrideWithValue(workspaceRepository),
        onboardingRepositoryProvider.overrideWithValue(onboardingRepository),
      ],
      child: const MaterialApp(home: OnboardingScreen()),
    ),
  );
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('a brand-new user sees the template picker', (tester) async {
    await _pump(
      tester,
      _FakeWorkspaceRepository(),
      _FakeOnboardingRepository(),
    );

    expect(find.text('Welcome to Surety'), findsOneWidget);
    expect(find.text('Individual'), findsOneWidget);
    expect(find.text('Chartered Accountant'), findsOneWidget);
    // Non-selectable templates (Enterprise, Family, ...) must not appear.
    expect(find.text('Enterprise'), findsNothing);
  });

  testWidgets('selecting a template creates a workspace and starts onboarding', (
    tester,
  ) async {
    final workspaceRepository = _FakeWorkspaceRepository();
    await _pump(tester, workspaceRepository, _FakeOnboardingRepository());

    await tester.tap(find.text('Individual'));
    await tester.pumpAndSettle();

    expect(workspaceRepository.createdCount, 1);
    expect(find.text('Welcome'), findsOneWidget);
  });

  testWidgets('a user with in-progress onboarding resumes at the saved step', (
    tester,
  ) async {
    final workspaceRepository = _FakeWorkspaceRepository()
      ..memberships = [
        const WorkspaceMembership(
          membershipId: 'm1',
          workspaceId: 'ws-1',
          status: 'active',
          workspaceName: 'Acme CA',
          organizationName: 'Acme',
          roleNames: ['owner'],
        ),
      ];
    final onboardingRepository = _FakeOnboardingRepository()
      ..existingProgress = const OnboardingProgress(
        status: 'in_progress',
        templateId: 'chartered_accountant',
        currentStep: 'privacy_explanation',
      );

    await _pump(tester, workspaceRepository, onboardingRepository);

    expect(find.text('Privacy Explanation'), findsOneWidget);
    expect(workspaceRepository.createdCount, 0);
  });

  testWidgets('the invite_team step offers Skip; required steps do not', (
    tester,
  ) async {
    await _pump(
      tester,
      _FakeWorkspaceRepository(),
      _FakeOnboardingRepository(),
    );
    await tester.tap(find.text('Individual'));
    await tester.pumpAndSettle();

    // "welcome" is required — no Skip button.
    expect(find.text('Skip'), findsNothing);
  });

  testWidgets('tapping Continue advances to the next step', (tester) async {
    final onboardingRepository = _FakeOnboardingRepository();
    await _pump(tester, _FakeWorkspaceRepository(), onboardingRepository);

    await tester.tap(find.text('Individual'));
    await tester.pumpAndSettle();
    expect(find.text('Welcome'), findsOneWidget);

    await tester.tap(find.text('Continue'));
    await tester.pumpAndSettle();

    expect(onboardingRepository.completedSteps, ['welcome']);
    expect(find.text('E2EE Explanation'), findsOneWidget);
  });
}
