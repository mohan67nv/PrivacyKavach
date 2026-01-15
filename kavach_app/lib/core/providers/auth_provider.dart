import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

/// User roles in the Kavach system
enum UserRole {
  soloOwner,        // Small business, mobile-only
  enterpriseOwner,  // Enterprise admin, manages staff
  enterpriseStaff,  // Field staff, limited access
  caPartner,        // CA, manages multiple clients
}

/// User profile with role information
class UserProfile {
  final String id;
  final String? tenantId;
  final UserRole role;
  final String fullName;
  final String? email;
  final String phone;
  final String? avatarUrl;
  final DateTime createdAt;

  UserProfile({
    required this.id,
    this.tenantId,
    required this.role,
    required this.fullName,
    this.email,
    required this.phone,
    this.avatarUrl,
    required this.createdAt,
  });

  factory UserProfile.fromJson(Map<String, dynamic> json) {
    return UserProfile(
      id: json['id'],
      tenantId: json['tenant_id'],
      role: _parseRole(json['role']),
      fullName: json['full_name'] ?? '',
      email: json['email'],
      phone: json['phone'] ?? '',
      avatarUrl: json['avatar_url'],
      createdAt: DateTime.parse(json['created_at']),
    );
  }

  static UserRole _parseRole(String? role) {
    switch (role) {
      case 'solo_owner':
        return UserRole.soloOwner;
      case 'enterprise_owner':
        return UserRole.enterpriseOwner;
      case 'enterprise_staff':
        return UserRole.enterpriseStaff;
      case 'ca_partner':
        return UserRole.caPartner;
      default:
        return UserRole.soloOwner;
    }
  }

  // Permission checks
  bool get isOwner => role == UserRole.soloOwner || role == UserRole.enterpriseOwner;
  bool get isStaff => role == UserRole.enterpriseStaff;
  bool get isCaPartner => role == UserRole.caPartner;
  bool get canManageTeam => role == UserRole.enterpriseOwner;
  bool get canViewFullVault => role != UserRole.enterpriseStaff;
  bool get canManageConsents => role != UserRole.enterpriseStaff;
  bool get canGenerateReports => role != UserRole.enterpriseStaff;
  bool get canAccessSettings => role != UserRole.enterpriseStaff;
  bool get shouldUseWebDashboard => role == UserRole.enterpriseOwner || role == UserRole.caPartner;
}

/// Auth state
class AuthState {
  final User? user;
  final UserProfile? profile;
  final bool isLoading;
  final String? error;

  const AuthState({
    this.user,
    this.profile,
    this.isLoading = false,
    this.error,
  });

  AuthState copyWith({
    User? user,
    UserProfile? profile,
    bool? isLoading,
    String? error,
  }) {
    return AuthState(
      user: user ?? this.user,
      profile: profile ?? this.profile,
      isLoading: isLoading ?? this.isLoading,
      error: error,
    );
  }

  bool get isAuthenticated => user != null && profile != null;
  UserRole? get role => profile?.role;
}

/// Auth notifier
class AuthNotifier extends StateNotifier<AuthState> {
  final SupabaseClient _supabase;

  AuthNotifier(this._supabase) : super(const AuthState(isLoading: true)) {
    _init();
  }

  Future<void> _init() async {
    // Get initial session
    final session = _supabase.auth.currentSession;
    if (session != null) {
      await _loadProfile(session.user);
    } else {
      state = const AuthState(isLoading: false);
    }

    // Listen for auth changes
    _supabase.auth.onAuthStateChange.listen((event) async {
      if (event.session != null) {
        await _loadProfile(event.session!.user);
      } else {
        state = const AuthState();
      }
    });
  }

  Future<void> _loadProfile(User user) async {
    try {
      final response = await _supabase
          .from('profiles')
          .select()
          .eq('id', user.id)
          .single();

      final profile = UserProfile.fromJson(response);
      state = AuthState(user: user, profile: profile);
    } catch (e) {
      state = AuthState(user: user, error: e.toString());
    }
  }

  Future<void> signOut() async {
    await _supabase.auth.signOut();
    state = const AuthState();
  }

  Future<void> refreshProfile() async {
    if (state.user != null) {
      await _loadProfile(state.user!);
    }
  }
}

/// Providers
final supabaseProvider = Provider<SupabaseClient>((ref) {
  return Supabase.instance.client;
});

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier(ref.watch(supabaseProvider));
});

/// Convenience providers for role checks
final currentUserRoleProvider = Provider<UserRole?>((ref) {
  return ref.watch(authProvider).role;
});

final isOwnerProvider = Provider<bool>((ref) {
  return ref.watch(authProvider).profile?.isOwner ?? false;
});

final isStaffProvider = Provider<bool>((ref) {
  return ref.watch(authProvider).profile?.isStaff ?? false;
});

final canManageTeamProvider = Provider<bool>((ref) {
  return ref.watch(authProvider).profile?.canManageTeam ?? false;
});

final canViewFullVaultProvider = Provider<bool>((ref) {
  return ref.watch(authProvider).profile?.canViewFullVault ?? false;
});
