import 'package:flutter_test/flutter_test.dart';
import 'package:surety_app/features/onboarding/data/onboarding_models.dart';

void main() {
  group('canonical templates (ADR-0026)', () {
    test('mirrors the 11-template canonical catalog', () {
      expect(kCanonicalTemplates, hasLength(11));
    });

    test('selectableTemplates excludes non-selectable entries', () {
      final selectable = selectableTemplates();
      expect(selectable.any((t) => t.id == 'family'), isFalse);
      expect(selectable.any((t) => t.id == 'enterprise'), isFalse);
      expect(selectable.any((t) => t.id == 'individual'), isTrue);
    });
  });

  group('onboarding step catalog', () {
    test('isStepRequired/isStepSkippable are inverses', () {
      expect(isStepRequired('welcome'), isTrue);
      expect(isStepSkippable('welcome'), isFalse);
      expect(isStepRequired('invite_team'), isFalse);
      expect(isStepSkippable('invite_team'), isTrue);
      expect(isStepRequired('accessibility_choice'), isFalse);
      expect(isStepRequired('trial_eligibility'), isFalse);
    });

    test('unknown steps default to required (fail closed)', () {
      expect(isStepRequired('made_up_step'), isTrue);
    });
  });

  group('OnboardingProgress.fromJson', () {
    test('parses an in-progress response with step statuses', () {
      final progress = OnboardingProgress.fromJson({
        'progress_id': 'p1',
        'status': 'in_progress',
        'template_id': 'individual',
        'current_step': 'privacy_explanation',
        'steps': {
          'welcome': {'status': 'completed', 'at': '2026-01-01T00:00:00Z'},
          'privacy_explanation': {'status': 'pending'},
        },
      });
      expect(progress.isInProgress, isTrue);
      expect(progress.steps['welcome'], 'completed');
      expect(progress.steps['privacy_explanation'], 'pending');
    });

    test('defaults to not_started with no data', () {
      final progress = OnboardingProgress.fromJson({'status': 'not_started'});
      expect(progress.isInProgress, isFalse);
      expect(progress.steps, isEmpty);
    });

    test('parses an already-completed response', () {
      final progress = OnboardingProgress.fromJson({
        'already_completed': true,
        'status': 'completed',
      });
      expect(progress.alreadyCompleted, isTrue);
      expect(progress.isInProgress, isFalse);
    });
  });

  group('TrialEligibility.fromJson', () {
    test('parses an eligible response', () {
      final eligibility = TrialEligibility.fromJson({
        'eligible': true,
        'reason': 'eligible',
        'trial_plan': 'pro',
        'trial_days': 14,
      });
      expect(eligibility.eligible, isTrue);
      expect(eligibility.trialDays, 14);
    });

    test('parses an ineligible response', () {
      final eligibility = TrialEligibility.fromJson({
        'eligible': false,
        'reason': 'trial_already_consumed',
      });
      expect(eligibility.eligible, isFalse);
      expect(eligibility.trialPlan, isNull);
    });
  });
}
