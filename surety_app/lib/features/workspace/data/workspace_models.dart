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
