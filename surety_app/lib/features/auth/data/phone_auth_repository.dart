import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../core/backend/supabase_providers.dart';
import '../../../core/platform/platform_failure.dart';

abstract interface class PhoneAuthRepository {
  Future<void> sendOtp(String nationalNumber);
  Future<Session> verifyOtp(String nationalNumber, String otp);
}

final class SupabasePhoneAuthRepository implements PhoneAuthRepository {
  const SupabasePhoneAuthRepository(this.client);

  final SupabaseClient client;

  String _normalize(String input) {
    final digits = input.replaceAll(RegExp(r'\D'), '');
    final national = digits.startsWith('91') && digits.length == 12
        ? digits.substring(2)
        : digits;
    if (!RegExp(r'^\d{10}$').hasMatch(national)) {
      throw const PlatformFailure(
        PlatformFailureKind.invalidInput,
        'Enter a valid 10-digit mobile number.',
      );
    }
    return national;
  }

  @override
  Future<void> sendOtp(String nationalNumber) async {
    final phone = _normalize(nationalNumber);
    try {
      final response = await client.functions.invoke(
        'send-otp',
        body: {'phone': phone},
      );
      if (response.status < 200 || response.status >= 300) {
        throw const PlatformFailure(
          PlatformFailureKind.unavailable,
          'The SMS code could not be sent. Please try again.',
        );
      }
      if (response.data is! Map || response.data['success'] != true) {
        throw const PlatformFailure(
          PlatformFailureKind.invalidResponse,
          'The SMS service returned an invalid response.',
        );
      }
    } on PlatformFailure {
      rethrow;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'The SMS code could not be sent. Please try again.',
        cause: error,
      );
    }
  }

  @override
  Future<Session> verifyOtp(String nationalNumber, String otp) async {
    final phone = _normalize(nationalNumber);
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
        throw const PlatformFailure(
          PlatformFailureKind.unauthenticated,
          'The code is invalid or expired.',
        );
      }
      final tokenHash = data['tokenHash'];
      if (data['success'] != true ||
          tokenHash is! String ||
          tokenHash.isEmpty) {
        throw const PlatformFailure(
          PlatformFailureKind.unauthenticated,
          'The code is invalid or expired.',
        );
      }
      final verification = await client.auth.verifyOTP(
        tokenHash: tokenHash,
        type: OtpType.email,
      );
      final session = verification.session;
      if (session == null) {
        throw const PlatformFailure(
          PlatformFailureKind.unauthenticated,
          'A secure session could not be created.',
        );
      }
      return session;
    } on PlatformFailure {
      rethrow;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'Login is temporarily unavailable.',
        cause: error,
      );
    }
  }
}

final phoneAuthRepositoryProvider = Provider<PhoneAuthRepository?>((ref) {
  final client = ref.watch(supabaseClientProvider);
  return client == null ? null : SupabasePhoneAuthRepository(client);
});
