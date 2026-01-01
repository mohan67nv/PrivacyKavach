import 'package:freezed_annotation/freezed_annotation.dart';

part 'profile.freezed.dart';
part 'profile.g.dart';

/// User profile model
@freezed
class Profile with _$Profile {
  const factory Profile({
    required String id,
    String? tenantId,
    required String phone,
    String? fullName,
    String? email,
    String? avatarUrl,
    required String role,
    String? department,
    @Default({}) Map<String, bool> permissions,
    String? deviceId,
    String? fcmToken,
    String? appVersion,
    @Default(false) bool biometricEnabled,
    DateTime? lastLogin,
    DateTime? lastActiveAt,
    String? caLicenseNumber,
    DateTime? createdAt,
    DateTime? updatedAt,
    @Default(true) bool isActive,
  }) = _Profile;

  factory Profile.fromJson(Map<String, dynamic> json) => _$ProfileFromJson(json);
}

/// Profile extensions
extension ProfileExtensions on Profile {
  bool get isOwner => role == 'enterprise_owner' || role == 'solo_owner';
  bool get isManager => role == 'enterprise_manager';
  bool get isStaff => role == 'enterprise_staff';
  bool get isCA => role == 'ca_partner';
  bool get isSuperAdmin => role == 'super_admin';

  bool get canViewVault => permissions['can_view_vault'] ?? isOwner || isManager;
  bool get canDelete => permissions['can_delete'] ?? isOwner;
  bool get canApproveAudit => permissions['can_approve_audit'] ?? isOwner;
  bool get canManageTeam => permissions['can_manage_team'] ?? isOwner || isManager;
  bool get canViewAnalytics => permissions['can_view_analytics'] ?? isOwner || isManager || isCA;

  /// Get display name for role
  String get roleDisplayName {
    const names = {
      'super_admin': 'Super Admin',
      'ca_partner': 'CA Partner',
      'enterprise_owner': 'Business Owner',
      'enterprise_manager': 'Manager',
      'enterprise_staff': 'Staff',
      'solo_owner': 'Owner',
    };
    return names[role] ?? 'User';
  }

  /// Get initials for avatar
  String get initials {
    if (fullName == null || fullName!.isEmpty) {
      return phone.substring(phone.length - 2);
    }
    final parts = fullName!.split(' ');
    if (parts.length >= 2) {
      return '${parts[0][0]}${parts[1][0]}'.toUpperCase();
    }
    return fullName![0].toUpperCase();
  }
}
