/// The result of `create_organization` (S1.2): a fresh org + default
/// workspace + template role seeds, with the caller assigned owner.
class CreatedWorkspace {
  const CreatedWorkspace({
    required this.organizationId,
    required this.workspaceId,
    required this.membershipId,
  });

  factory CreatedWorkspace.fromJson(Map<String, dynamic> json) {
    final organizationId = json['organization_id'];
    final workspaceId = json['workspace_id'];
    final membershipId = json['membership_id'];
    if (organizationId is! String ||
        workspaceId is! String ||
        membershipId is! String) {
      throw const FormatException('Malformed create-organization response.');
    }
    return CreatedWorkspace(
      organizationId: organizationId,
      workspaceId: workspaceId,
      membershipId: membershipId,
    );
  }

  final String organizationId;
  final String workspaceId;
  final String membershipId;
}

/// A single membership row (ADR-0024 / `packages/platform/administration`)
/// joined with its workspace, organization, and assigned role names — exactly
/// what a workspace switcher needs, and exactly what `memberships_self_read`
/// (self-scoped only) permits a client to read about itself.
class WorkspaceMembership {
  const WorkspaceMembership({
    required this.membershipId,
    required this.workspaceId,
    required this.status,
    required this.workspaceName,
    required this.organizationName,
    required this.roleNames,
  });

  factory WorkspaceMembership.fromJson(Map<String, dynamic> json) {
    final membershipId = json['id'];
    final workspaceId = json['workspace_id'];
    final status = json['status'];
    final workspace = json['workspaces'];
    if (membershipId is! String ||
        workspaceId is! String ||
        status is! String ||
        workspace is! Map) {
      throw const FormatException('Malformed membership row.');
    }
    final organization = workspace['organizations'];
    final workspaceName = workspace['name'];
    final organizationName = organization is Map ? organization['name'] : null;
    if (workspaceName is! String) {
      throw const FormatException('Malformed membership row.');
    }
    final assignments = json['membership_role_assignments'];
    final roleNames = <String>[
      if (assignments is List)
        for (final assignment in assignments)
          if (assignment is Map && assignment['roles'] is Map)
            if ((assignment['roles'] as Map)['name'] case final String name)
              name,
    ];
    return WorkspaceMembership(
      membershipId: membershipId,
      workspaceId: workspaceId,
      status: status,
      workspaceName: workspaceName,
      organizationName: organizationName is String ? organizationName : '',
      roleNames: roleNames,
    );
  }

  final String membershipId;
  final String workspaceId;
  final String status;
  final String workspaceName;
  final String organizationName;
  final List<String> roleNames;

  bool get isActive => status == 'active';

  String get roleLabel => roleNames.isEmpty ? 'Member' : roleNames.join(', ');
}

/// A row from `list_workspace_members` (FR-2 addendum, `20260865000000`) —
/// owner/admin only. Not the same shape as [WorkspaceMembership], which is
/// the caller's own cross-workspace membership list.
class WorkspaceMember {
  const WorkspaceMember({
    required this.membershipId,
    required this.userId,
    required this.status,
    required this.joinedAt,
    required this.displayName,
    required this.roleNames,
  });

  factory WorkspaceMember.fromJson(Map<String, dynamic> json) {
    final membershipId = json['membership_id'];
    final userId = json['user_id'];
    final status = json['status'];
    final joinedAt = json['joined_at'];
    if (membershipId is! String ||
        userId is! String ||
        status is! String ||
        joinedAt is! String) {
      throw const FormatException('Malformed workspace member row.');
    }
    final roleNames = json['role_names'];
    return WorkspaceMember(
      membershipId: membershipId,
      userId: userId,
      status: status,
      joinedAt: DateTime.parse(joinedAt),
      displayName: json['display_name'] as String?,
      roleNames: roleNames is List ? roleNames.cast<String>() : const [],
    );
  }

  final String membershipId;
  final String userId;
  final String status;
  final DateTime joinedAt;
  final String? displayName;
  final List<String> roleNames;

  String get nameLabel => displayName?.trim().isNotEmpty == true
      ? displayName!
      : 'Member';

  String get roleLabel => roleNames.isEmpty ? 'No role' : roleNames.join(', ');
}

/// A workspace role (`public.roles`) — system (template) or custom.
class WorkspaceRole {
  const WorkspaceRole({
    required this.id,
    required this.name,
    required this.kind,
  });

  factory WorkspaceRole.fromJson(Map<String, dynamic> json) {
    final id = json['id'];
    final name = json['name'];
    final kind = json['kind'];
    if (id is! String || name is! String || kind is! String) {
      throw const FormatException('Malformed role row.');
    }
    return WorkspaceRole(id: id, name: name, kind: kind);
  }

  final String id;
  final String name;
  final String kind;

  bool get isSystem => kind == 'system';
}

/// Mirrors `packages/platform/administration/index.ts` (ADR-0024) so the
/// mobile admin UI can disable an action before the server refuses it. The
/// database (`admin_assign_role`, `admin_revoke_role`, ...) is always the
/// authoritative enforcement — these are UI-only mirrors.
const List<String> kRoleHierarchy = [
  'owner',
  'admin',
  'member',
  'viewer',
  'external',
];

int roleLevel(String name) {
  final index = kRoleHierarchy.indexOf(name);
  return index == -1 ? kRoleHierarchy.length : index;
}

/// An actor at level N can only assign roles at level >= N (i.e. equal or
/// lower privilege). An admin (level 1) cannot assign owner (level 0).
bool canAssignRole(String actorRole, String targetRoleName) =>
    roleLevel(actorRole) <= roleLevel(targetRoleName);

bool isAdminRole(String? role) => role == 'owner' || role == 'admin';

/// The UI should disable revoke/suspend/remove for the last remaining owner.
bool isLastOwner(int ownerCount) => ownerCount <= 1;

/// The highest-privilege role among a member's assigned roles, or null if
/// they hold no system role (e.g. custom-role-only members).
String? highestRole(List<String> roleNames) {
  final systemRoles = roleNames.where(kRoleHierarchy.contains);
  if (systemRoles.isEmpty) return null;
  return systemRoles.reduce(
    (a, b) => roleLevel(a) <= roleLevel(b) ? a : b,
  );
}
