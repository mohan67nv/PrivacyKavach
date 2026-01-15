import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

/// Auth state provider
final authStateProvider = StreamProvider<User?>((ref) {
  return Supabase.instance.client.auth.onAuthStateChange.map((event) => event.session?.user);
});

/// Current user provider
final currentUserProvider = Provider<User?>((ref) {
  return Supabase.instance.client.auth.currentUser;
});

/// Auth service for authentication operations
class AuthService {
  final SupabaseClient _client;

  AuthService(this._client);

  /// Get current user
  User? get currentUser => _client.auth.currentUser;

  /// Get current session
  Session? get currentSession => _client.auth.currentSession;

  /// Check if user is authenticated
  bool get isAuthenticated => currentUser != null;

  /// Send OTP to phone number
  Future<void> sendOTP(String phoneNumber) async {
    // Ensure phone number is in correct format (+91XXXXXXXXXX)
    String formattedPhone = phoneNumber;
    if (!formattedPhone.startsWith('+')) {
      if (formattedPhone.startsWith('91')) {
        formattedPhone = '+$formattedPhone';
      } else {
        formattedPhone = '+91$formattedPhone';
      }
    }

    await _client.auth.signInWithOtp(
      phone: formattedPhone,
    );
  }

  /// Verify OTP
  Future<AuthResponse> verifyOTP({
    required String phoneNumber,
    required String otp,
  }) async {
    String formattedPhone = phoneNumber;
    if (!formattedPhone.startsWith('+')) {
      if (formattedPhone.startsWith('91')) {
        formattedPhone = '+$formattedPhone';
      } else {
        formattedPhone = '+91$formattedPhone';
      }
    }

    return await _client.auth.verifyOTP(
      phone: formattedPhone,
      token: otp,
      type: OtpType.sms,
    );
  }

  /// Sign out
  Future<void> signOut() async {
    await _client.auth.signOut();
  }

  /// Refresh session
  Future<AuthResponse> refreshSession() async {
    return await _client.auth.refreshSession();
  }

  /// Get user profile from database
  Future<Map<String, dynamic>?> getUserProfile() async {
    final user = currentUser;
    if (user == null) return null;

    final response = await _client
        .from('profiles')
        .select('*, tenant:tenants(*)')
        .eq('id', user.id)
        .maybeSingle();

    return response;
  }

  /// Create or update user profile
  Future<void> upsertProfile({
    required String phone,
    String? fullName,
    String? email,
    required String role,
    String? tenantId,
  }) async {
    final user = currentUser;
    if (user == null) throw Exception('Not authenticated');

    await _client.from('profiles').upsert({
      'id': user.id,
      'phone': phone,
      'full_name': fullName,
      'email': email,
      'role': role,
      'tenant_id': tenantId,
      'updated_at': DateTime.now().toIso8601String(),
    });
  }

  /// Check if user has completed onboarding
  Future<bool> hasCompletedOnboarding() async {
    final profile = await getUserProfile();
    if (profile == null) return false;
    return profile['tenant_id'] != null;
  }
}

/// Auth service provider
final authServiceProvider = Provider<AuthService>((ref) {
  return AuthService(Supabase.instance.client);
});
