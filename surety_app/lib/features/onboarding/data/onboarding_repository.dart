import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../core/backend/supabase_providers.dart';
import '../../../core/platform/platform_failure.dart';
import 'onboarding_models.dart';

/// S1.4 onboarding (ADR-0026). All RPCs are self-scoped to the caller
/// (`auth.uid()`) — no roster-read gap here, unlike S1.2/S1.3.
abstract interface class OnboardingRepository {
  Future<OnboardingProgress> start(String workspaceId, String templateId);

  Future<Map<String, dynamic>> completeStep(
    String workspaceId,
    String stepKey, {
    bool skip = false,
  });

  Future<OnboardingProgress> getProgress(String workspaceId);
  Future<TrialEligibility> checkTrialEligibility(String workspaceId);
  Future<void> abandon(String workspaceId);
}

final class SupabaseOnboardingRepository implements OnboardingRepository {
  const SupabaseOnboardingRepository(this.client);

  final SupabaseClient client;

  @override
  Future<OnboardingProgress> start(String workspaceId, String templateId) async {
    try {
      final result = await client.rpc(
        'start_onboarding',
        params: {'p_workspace_id': workspaceId, 'p_template_id': templateId},
      );
      if (result is! Map) {
        throw const PlatformFailure(
          PlatformFailureKind.invalidResponse,
          'Onboarding could not be started.',
        );
      }
      return OnboardingProgress.fromJson(Map<String, dynamic>.from(result));
    } on PlatformFailure {
      rethrow;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'Onboarding could not be started.',
        cause: error,
      );
    }
  }

  @override
  Future<Map<String, dynamic>> completeStep(
    String workspaceId,
    String stepKey, {
    bool skip = false,
  }) async {
    try {
      final result = await client.rpc(
        'complete_onboarding_step',
        params: {
          'p_workspace_id': workspaceId,
          'p_step_key': stepKey,
          'p_action': skip ? 'skip' : 'complete',
        },
      );
      if (result is! Map) {
        throw const PlatformFailure(
          PlatformFailureKind.invalidResponse,
          'That step could not be saved.',
        );
      }
      return Map<String, dynamic>.from(result);
    } on PlatformFailure {
      rethrow;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'That step could not be saved.',
        cause: error,
      );
    }
  }

  @override
  Future<OnboardingProgress> getProgress(String workspaceId) async {
    try {
      final result = await client.rpc(
        'get_onboarding_progress',
        params: {'p_workspace_id': workspaceId},
      );
      if (result is! Map) {
        throw const PlatformFailure(
          PlatformFailureKind.invalidResponse,
          'Onboarding progress could not be loaded.',
        );
      }
      return OnboardingProgress.fromJson(Map<String, dynamic>.from(result));
    } on PlatformFailure {
      rethrow;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'Onboarding progress could not be loaded.',
        cause: error,
      );
    }
  }

  @override
  Future<TrialEligibility> checkTrialEligibility(String workspaceId) async {
    try {
      final result = await client.rpc(
        'check_trial_eligibility',
        params: {'p_workspace_id': workspaceId},
      );
      if (result is! Map) {
        throw const PlatformFailure(
          PlatformFailureKind.invalidResponse,
          'Trial eligibility could not be checked.',
        );
      }
      return TrialEligibility.fromJson(Map<String, dynamic>.from(result));
    } on PlatformFailure {
      rethrow;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'Trial eligibility could not be checked.',
        cause: error,
      );
    }
  }

  @override
  Future<void> abandon(String workspaceId) async {
    try {
      await client.rpc(
        'abandon_onboarding',
        params: {'p_workspace_id': workspaceId},
      );
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'Onboarding could not be cancelled.',
        cause: error,
      );
    }
  }
}

final onboardingRepositoryProvider = Provider<OnboardingRepository?>((ref) {
  final client = ref.watch(supabaseClientProvider);
  return client == null ? null : SupabaseOnboardingRepository(client);
});
