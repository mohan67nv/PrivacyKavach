/// User type and permissions model for Kavach V2
/// Supports role-based access control for CA, Staff, Business Owner, Solo

/// User types in the V2 hierarchy
enum UserType {
  ca,           // CA: Full scanning + 2FA + Mini profile
  staff,        // Staff: Scanning + Limited access
  businessOwner, // Business Owner with Kavach: Full features + Mini dashboard
  solo,         // Self owner: Full standalone features
}

/// RBAC roles for staff under CA
enum RBACRole {
  admin,   // Full access (junior admin)
  editor,  // Can upload, view own uploads
  viewer,  // Read-only access
}

/// Parse user type from string
UserType parseUserType(String? value) {
  switch (value) {
    case 'ca':
      return UserType.ca;
    case 'staff':
      return UserType.staff;
    case 'business_owner':
      return UserType.businessOwner;
    case 'solo':
    default:
      return UserType.solo;
  }
}

/// Parse RBAC role from string
RBACRole parseRBACRole(String? value) {
  switch (value) {
    case 'admin':
      return RBACRole.admin;
    case 'editor':
      return RBACRole.editor;
    case 'viewer':
    default:
      return RBACRole.viewer;
  }
}

/// Convert user type to string for database
String userTypeToString(UserType type) {
  switch (type) {
    case UserType.ca:
      return 'ca';
    case UserType.staff:
      return 'staff';
    case UserType.businessOwner:
      return 'business_owner';
    case UserType.solo:
      return 'solo';
  }
}

/// User permissions based on role
class UserPermissions {
  final bool canScanDocuments;
  final bool canViewAllDocuments;
  final bool canViewOwnDocuments;
  final bool canDownloadDocuments;
  final bool canDeleteDocuments;
  final bool canManageStaff;
  final bool canManageClients;
  final bool canApproveErasure;
  final bool canGenerateReports;
  final bool canAccessDashboard;
  final bool canUse2FA;
  final List<String>? allowedClientCategories;

  const UserPermissions({
    required this.canScanDocuments,
    required this.canViewAllDocuments,
    required this.canViewOwnDocuments,
    required this.canDownloadDocuments,
    required this.canDeleteDocuments,
    required this.canManageStaff,
    required this.canManageClients,
    required this.canApproveErasure,
    required this.canGenerateReports,
    required this.canAccessDashboard,
    required this.canUse2FA,
    this.allowedClientCategories,
  });

  /// Full permissions for CA
  factory UserPermissions.forCA() => const UserPermissions(
    canScanDocuments: true,
    canViewAllDocuments: true,
    canViewOwnDocuments: true,
    canDownloadDocuments: true,
    canDeleteDocuments: true,
    canManageStaff: true,
    canManageClients: true,
    canApproveErasure: true,
    canGenerateReports: true,
    canAccessDashboard: true,
    canUse2FA: true,
    allowedClientCategories: null, // All categories
  );

  /// Permissions for staff based on RBAC role
  factory UserPermissions.forStaff(RBACRole role, List<String>? categories) {
    switch (role) {
      case RBACRole.admin:
        return UserPermissions(
          canScanDocuments: true,
          canViewAllDocuments: true,
          canViewOwnDocuments: true,
          canDownloadDocuments: true,
          canDeleteDocuments: false,
          canManageStaff: true,
          canManageClients: true,
          canApproveErasure: false,
          canGenerateReports: true,
          canAccessDashboard: true,
          canUse2FA: true,
          allowedClientCategories: categories,
        );
      case RBACRole.editor:
        return UserPermissions(
          canScanDocuments: true,
          canViewAllDocuments: false,
          canViewOwnDocuments: true,
          canDownloadDocuments: false,
          canDeleteDocuments: false,
          canManageStaff: false,
          canManageClients: false,
          canApproveErasure: false,
          canGenerateReports: false,
          canAccessDashboard: true,
          canUse2FA: false,
          allowedClientCategories: categories,
        );
      case RBACRole.viewer:
        return UserPermissions(
          canScanDocuments: false,
          canViewAllDocuments: false,
          canViewOwnDocuments: true,
          canDownloadDocuments: false,
          canDeleteDocuments: false,
          canManageStaff: false,
          canManageClients: false,
          canApproveErasure: false,
          canGenerateReports: false,
          canAccessDashboard: true,
          canUse2FA: false,
          allowedClientCategories: categories,
        );
    }
  }

  /// Permissions for business owner with Kavach app
  factory UserPermissions.forBusinessOwner() => const UserPermissions(
    canScanDocuments: true,
    canViewAllDocuments: false,
    canViewOwnDocuments: true,
    canDownloadDocuments: true,
    canDeleteDocuments: true, // Can request deletion of own data
    canManageStaff: false,
    canManageClients: false,
    canApproveErasure: false,
    canGenerateReports: false,
    canAccessDashboard: true, // Mini dashboard
    canUse2FA: false,
    allowedClientCategories: null,
  );

  /// Full permissions for solo owner
  factory UserPermissions.forSolo() => const UserPermissions(
    canScanDocuments: true,
    canViewAllDocuments: true,
    canViewOwnDocuments: true,
    canDownloadDocuments: true,
    canDeleteDocuments: true,
    canManageStaff: false,
    canManageClients: false,
    canApproveErasure: true,
    canGenerateReports: true,
    canAccessDashboard: true,
    canUse2FA: false,
    allowedClientCategories: null,
  );

  /// Get permissions based on user type and role
  factory UserPermissions.forUser(UserType type, {
    RBACRole? rbacRole,
    List<String>? clientCategories,
  }) {
    switch (type) {
      case UserType.ca:
        return UserPermissions.forCA();
      case UserType.staff:
        return UserPermissions.forStaff(
          rbacRole ?? RBACRole.viewer,
          clientCategories,
        );
      case UserType.businessOwner:
        return UserPermissions.forBusinessOwner();
      case UserType.solo:
        return UserPermissions.forSolo();
    }
  }

  /// Check if user can access a specific client category
  bool canAccessCategory(String category) {
    if (allowedClientCategories == null) return true; // All categories allowed
    return allowedClientCategories!.contains(category);
  }

  @override
  String toString() {
    return 'UserPermissions(scan: $canScanDocuments, viewAll: $canViewAllDocuments, '
           'download: $canDownloadDocuments, delete: $canDeleteDocuments, '
           'manageStaff: $canManageStaff, categories: $allowedClientCategories)';
  }
}
