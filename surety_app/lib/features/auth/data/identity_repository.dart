import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../core/backend/supabase_providers.dart';
import '../../../core/platform/platform_failure.dart';
import 'identity_models.dart';
import 'phone_number.dart';

/// Wraps the S1.1 identity RPCs (ADR-0022, `packages/platform/identity`).
/// Bridges the app's Supabase Auth session into the platform identity/session
/// model that sessions-list, revoke, and reauth actually operate on.
abstract interface class IdentityRepository {
  /// Idempotent: creates `platform.identities` + seeds a factor from the
  /// legacy profile contact if this identity does not exist yet.
  Future<String> registerIdentity();

  /// Creates a new `platform.sessions` row for this identity/device.
  Future<String> startSession({String? userAgent});

  Future<List<AuthSessionInfo>> listSessions();
  Future<void> revokeSession(String sessionId);

  /// "Sign out everywhere." [exceptSessionId] preserves the caller's own
  /// session, if given.
  Future<int> revokeAllSessions({String? exceptSessionId});

  Future<List<AuthFactorInfo>> listFactors();
  Future<void> revokeFactor(String factorId);

  Future<ReauthStatus> requireReauth(String sessionId, String action);
  Future<void> completeReauth(String sessionId, String factorId);

  /// Re-proves possession of the identity's phone factor via the existing
  /// SMS OTP channel, without redeeming a new Supabase session. Returns
  /// whether the code was correct.
  Future<bool> verifyReauthOtp(String nationalNumber, String otp);
}

class ReauthStatus {
  const ReauthStatus({required this.allowed, this.reason});

  factory ReauthStatus.fromJson(Map<String, dynamic> json) => ReauthStatus(
    allowed: json['allowed'] == true,
    reason: json['reason'] as String?,
  );

  final bool allowed;
  final String? reason;
}

final class SupabaseIdentityRepository implements IdentityRepository {
  const SupabaseIdentityRepository(this.client);

  final SupabaseClient client;

  @override
  Future<String> registerIdentity() async {
    try {
      final id = await client.rpc('register_identity');
      if (id is! String) {
        throw const PlatformFailure(
          PlatformFailureKind.invalidResponse,
          'Your account could not be prepared. Please try again.',
        );
      }
      return id;
    } on PlatformFailure {
      rethrow;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'Your account could not be prepared. Please try again.',
        cause: error,
      );
    }
  }

  @override
  Future<String> startSession({String? userAgent}) async {
    try {
      final id = await client.rpc(
        'start_session',
        params: {'p_user_agent': userAgent},
      );
      if (id is! String) {
        throw const PlatformFailure(
          PlatformFailureKind.invalidResponse,
          'A secure session could not be started.',
        );
      }
      return id;
    } on PlatformFailure {
      rethrow;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'A secure session could not be started.',
        cause: error,
      );
    }
  }

  @override
  Future<List<AuthSessionInfo>> listSessions() async {
    try {
      final rows = await client
          .schema('platform')
          .from('sessions')
          .select()
          .order('last_seen_at', ascending: false);
      return (rows as List)
          .cast<Map<String, dynamic>>()
          .map(AuthSessionInfo.fromJson)
          .toList(growable: false);
    } on PlatformFailure {
      rethrow;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'Your sessions could not be loaded.',
        cause: error,
      );
    }
  }

  @override
  Future<void> revokeSession(String sessionId) async {
    try {
      await client.rpc('revoke_session', params: {'p_session_id': sessionId});
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'That session could not be signed out. Please try again.',
        cause: error,
      );
    }
  }

  @override
  Future<int> revokeAllSessions({String? exceptSessionId}) async {
    try {
      final count = await client.rpc(
        'revoke_all_sessions',
        params: {'p_except': exceptSessionId},
      );
      return count is int ? count : int.tryParse('$count') ?? 0;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'Could not sign out of other devices. Please try again.',
        cause: error,
      );
    }
  }

  @override
  Future<List<AuthFactorInfo>> listFactors() async {
    try {
      final rows = await client
          .schema('platform')
          .from('auth_factors')
          .select()
          .eq('status', 'active')
          .order('enrolled_at');
      return (rows as List)
          .cast<Map<String, dynamic>>()
          .map(AuthFactorInfo.fromJson)
          .toList(growable: false);
    } on PlatformFailure {
      rethrow;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'Your sign-in methods could not be loaded.',
        cause: error,
      );
    }
  }

  @override
  Future<void> revokeFactor(String factorId) async {
    try {
      await client.rpc('revoke_factor', params: {'p_factor_id': factorId});
    } on PostgrestException catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unauthorized,
        switch (error.code) {
          // Postgres SQLSTATE for check_violation — PostgREST surfaces the
          // raw code, not the symbolic ERRCODE name.
          '23514' => 'Removing this would lock you out of your own vault.',
          _ => 'That sign-in method could not be removed.',
        },
        cause: error,
      );
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'That sign-in method could not be removed.',
        cause: error,
      );
    }
  }

  @override
  Future<ReauthStatus> requireReauth(String sessionId, String action) async {
    try {
      final result = await client.rpc(
        'require_reauth',
        params: {'p_session_id': sessionId, 'p_action': action},
      );
      if (result is! Map) {
        throw const PlatformFailure(
          PlatformFailureKind.invalidResponse,
          'Could not verify your session.',
        );
      }
      return ReauthStatus.fromJson(Map<String, dynamic>.from(result));
    } on PlatformFailure {
      rethrow;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'Could not verify your session.',
        cause: error,
      );
    }
  }

  @override
  Future<void> completeReauth(String sessionId, String factorId) async {
    try {
      await client.rpc(
        'complete_reauth',
        params: {'p_session_id': sessionId, 'p_factor_id': factorId},
      );
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'Verification failed. Please try again.',
        cause: error,
      );
    }
  }

  @override
  Future<bool> verifyReauthOtp(String nationalNumber, String otp) async {
    final phone = normalizeIndianMobile(nationalNumber);
    if (!RegExp(r'^\d{6}$').hasMatch(otp)) {
      throw const PlatformFailure(
        PlatformFailureKind.invalidInput,
        'Enter the 6-digit code from the SMS.',
      );
    }
    try {
      final response = await client.functions.invoke(
        'verify-otp',
        body: {'phone': phone, 'otp': otp},
      );
      final data = response.data;
      if (response.status < 200 || response.status >= 300 || data is! Map) {
        return false;
      }
      return data['success'] == true && data['verified'] == true;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'Verification is temporarily unavailable.',
        cause: error,
      );
    }
  }
}

final identityRepositoryProvider = Provider<IdentityRepository?>((ref) {
  final client = ref.watch(supabaseClientProvider);
  return client == null ? null : SupabaseIdentityRepository(client);
});
