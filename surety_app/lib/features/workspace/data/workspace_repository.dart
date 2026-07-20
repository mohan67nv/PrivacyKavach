import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../core/backend/supabase_providers.dart';
import '../../../core/platform/platform_failure.dart';
import 'workspace_models.dart';

/// S1.2 workspace/RBAC administration (ADR-0024). `listMyMemberships` reads
/// only what `memberships_self_read` permits (any identity, any workspace).
/// Everything else here requires the caller to be owner/admin in the target
/// workspace — enforced server-side by each RPC, mirrored client-side in
/// `workspace_models.dart` so the UI disables an action before the server
/// refuses it.
abstract interface class WorkspaceRepository {
  Future<List<WorkspaceMembership>> listMyMemberships();

  /// Creates a fresh organization + default workspace (`create_organization`,
  /// S1.2) with the caller assigned owner. Used by S1.4 onboarding's
  /// workspace-setup steps.
  Future<CreatedWorkspace> createOrganization(String name);

  /// Owner/admin only (`list_workspace_members`, FR-2 addendum).
  Future<List<WorkspaceMember>> listMembers(String workspaceId);

  /// Any active member may read a workspace's roles (`roles_member_read`).
  Future<List<WorkspaceRole>> listRoles(String workspaceId);

  Future<void> assignRole(String workspaceId, String userId, String roleId);
  Future<void> revokeRole(String workspaceId, String userId, String roleId);
  Future<void> suspendMember(String workspaceId, String userId);
  Future<void> removeMember(String workspaceId, String userId);
  Future<void> reactivateMember(String workspaceId, String userId);
}

final class SupabaseWorkspaceRepository implements WorkspaceRepository {
  const SupabaseWorkspaceRepository(this.client);

  final SupabaseClient client;

  @override
  Future<List<WorkspaceMembership>> listMyMemberships() async {
    try {
      final rows = await client
          .from('memberships')
          .select(
            'id, workspace_id, status, '
            'workspaces(name, organizations(name)), '
            'membership_role_assignments(roles(name))',
          );
      return (rows as List)
          .cast<Map<String, dynamic>>()
          .map(WorkspaceMembership.fromJson)
          .toList(growable: false);
    } on PlatformFailure {
      rethrow;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'Your workspaces could not be loaded.',
        cause: error,
      );
    }
  }

  @override
  Future<CreatedWorkspace> createOrganization(String name) async {
    try {
      final result = await client.rpc(
        'create_organization',
        params: {'p_name': name},
      );
      if (result is! Map) {
        throw const PlatformFailure(
          PlatformFailureKind.invalidResponse,
          'The workspace could not be created.',
        );
      }
      return CreatedWorkspace.fromJson(Map<String, dynamic>.from(result));
    } on PlatformFailure {
      rethrow;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'The workspace could not be created.',
        cause: error,
      );
    }
  }

  @override
  Future<List<WorkspaceMember>> listMembers(String workspaceId) async {
    try {
      final rows = await client.rpc(
        'list_workspace_members',
        params: {'p_workspace_id': workspaceId},
      );
      return (rows as List)
          .cast<Map<String, dynamic>>()
          .map(WorkspaceMember.fromJson)
          .toList(growable: false);
    } on PostgrestException catch (error) {
      throw PlatformFailure(
        // Postgres SQLSTATE 42501 = insufficient_privilege.
        error.code == '42501'
            ? PlatformFailureKind.unauthorized
            : PlatformFailureKind.unavailable,
        error.code == '42501'
            ? 'You need admin access to view this workspace\'s members.'
            : 'The member list could not be loaded.',
        cause: error,
      );
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'The member list could not be loaded.',
        cause: error,
      );
    }
  }

  @override
  Future<List<WorkspaceRole>> listRoles(String workspaceId) async {
    try {
      final rows = await client
          .from('roles')
          .select('id, name, kind')
          .eq('workspace_id', workspaceId)
          .order('name');
      return (rows as List)
          .cast<Map<String, dynamic>>()
          .map(WorkspaceRole.fromJson)
          .toList(growable: false);
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'Workspace roles could not be loaded.',
        cause: error,
      );
    }
  }

  @override
  Future<void> assignRole(
    String workspaceId,
    String userId,
    String roleId,
  ) async {
    await _adminCall(
      'admin_assign_role',
      {
        'p_workspace_id': workspaceId,
        'p_target_user_id': userId,
        'p_role_id': roleId,
      },
      'That role could not be assigned.',
    );
  }

  @override
  Future<void> revokeRole(
    String workspaceId,
    String userId,
    String roleId,
  ) async {
    await _adminCall(
      'admin_revoke_role',
      {
        'p_workspace_id': workspaceId,
        'p_target_user_id': userId,
        'p_role_id': roleId,
      },
      'That role could not be revoked.',
    );
  }

  @override
  Future<void> suspendMember(String workspaceId, String userId) async {
    await _adminCall(
      'admin_suspend_member',
      {'p_workspace_id': workspaceId, 'p_target_user_id': userId},
      'That member could not be suspended.',
    );
  }

  @override
  Future<void> removeMember(String workspaceId, String userId) async {
    await _adminCall(
      'admin_remove_member',
      {'p_workspace_id': workspaceId, 'p_target_user_id': userId},
      'That member could not be removed.',
    );
  }

  @override
  Future<void> reactivateMember(String workspaceId, String userId) async {
    await _adminCall(
      'admin_reactivate_member',
      {'p_workspace_id': workspaceId, 'p_target_user_id': userId},
      'That member could not be reactivated.',
    );
  }

  Future<void> _adminCall(
    String function,
    Map<String, dynamic> params,
    String fallbackMessage,
  ) async {
    try {
      await client.rpc(function, params: params);
    } on PostgrestException catch (error) {
      throw PlatformFailure(
        error.code == '42501'
            ? PlatformFailureKind.unauthorized
            : PlatformFailureKind.unavailable,
        fallbackMessage,
        cause: error,
      );
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        fallbackMessage,
        cause: error,
      );
    }
  }
}

final workspaceRepositoryProvider = Provider<WorkspaceRepository?>((ref) {
  final client = ref.watch(supabaseClientProvider);
  return client == null ? null : SupabaseWorkspaceRepository(client);
});
