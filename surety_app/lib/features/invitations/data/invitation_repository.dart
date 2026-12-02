import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../core/backend/supabase_providers.dart';
import '../../../core/platform/platform_failure.dart';
import 'invitation_models.dart';

/// S1.3 invitation lifecycle (ADR-0025) + the FR-2 roster-read addendum
/// (`list_workspace_invitations`, `20260866000000`).
abstract interface class InvitationRepository {
  /// Owner/admin only (`list_workspace_invitations`).
  Future<List<WorkspaceInvitation>> listInvitations(String workspaceId);

  Future<CreatedInvitation> createInvitation({
    required String workspaceId,
    required String channel,
    String? contactValue,
    String? contactKind,
    String? roleId,
  });

  Future<void> resendInvitation(String workspaceId, String invitationId);
  Future<void> cancelInvitation(String workspaceId, String invitationId);

  /// No membership required — this is how an invitee previews an invite
  /// before deciding to accept it.
  Future<InvitationPreview> viewInvitation(String token);

  Future<AcceptedInvitation> acceptInvitation(String token);
}

final class SupabaseInvitationRepository implements InvitationRepository {
  const SupabaseInvitationRepository(this.client);

  final SupabaseClient client;

  @override
  Future<List<WorkspaceInvitation>> listInvitations(String workspaceId) async {
    try {
      final rows = await client.rpc(
        'list_workspace_invitations',
        params: {'p_workspace_id': workspaceId},
      );
      return (rows as List)
          .cast<Map<String, dynamic>>()
          .map(WorkspaceInvitation.fromJson)
          .toList(growable: false);
    } on PostgrestException catch (error) {
      throw PlatformFailure(
        error.code == '42501'
            ? PlatformFailureKind.unauthorized
            : PlatformFailureKind.unavailable,
        error.code == '42501'
            ? 'You need admin access to view this workspace\'s invitations.'
            : 'Invitations could not be loaded.',
        cause: error,
      );
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'Invitations could not be loaded.',
        cause: error,
      );
    }
  }

  @override
  Future<CreatedInvitation> createInvitation({
    required String workspaceId,
    required String channel,
    String? contactValue,
    String? contactKind,
    String? roleId,
  }) async {
    try {
      final result = await client.rpc(
        'create_invitation',
        params: {
          'p_workspace_id': workspaceId,
          'p_channel': channel,
          'p_contact_value': contactValue,
          'p_contact_kind': contactKind,
          'p_role_id': roleId,
        },
      );
      if (result is! Map) {
        throw const PlatformFailure(
          PlatformFailureKind.invalidResponse,
          'The invitation could not be created.',
        );
      }
      return CreatedInvitation.fromJson(Map<String, dynamic>.from(result));
    } on PlatformFailure {
      rethrow;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'The invitation could not be created.',
        cause: error,
      );
    }
  }

  @override
  Future<void> resendInvitation(String workspaceId, String invitationId) async {
    try {
      await client.rpc(
        'resend_invitation',
        params: {
          'p_workspace_id': workspaceId,
          'p_invitation_id': invitationId,
        },
      );
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'That invitation could not be resent.',
        cause: error,
      );
    }
  }

  @override
  Future<void> cancelInvitation(String workspaceId, String invitationId) async {
    try {
      await client.rpc(
        'cancel_invitation',
        params: {
          'p_workspace_id': workspaceId,
          'p_invitation_id': invitationId,
        },
      );
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'That invitation could not be cancelled.',
        cause: error,
      );
    }
  }

  @override
  Future<InvitationPreview> viewInvitation(String token) async {
    try {
      final result = await client.rpc(
        'view_invitation',
        params: {'p_token': token},
      );
      if (result is! Map) {
        throw const PlatformFailure(
          PlatformFailureKind.invalidResponse,
          'That invite code could not be read.',
        );
      }
      return InvitationPreview.fromJson(Map<String, dynamic>.from(result));
    } on PlatformFailure {
      rethrow;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.invalidInput,
        'That invite code is not valid.',
        cause: error,
      );
    }
  }

  @override
  Future<AcceptedInvitation> acceptInvitation(String token) async {
    try {
      final result = await client.rpc(
        'accept_invitation',
        params: {'p_token': token},
      );
      if (result is! Map) {
        throw const PlatformFailure(
          PlatformFailureKind.invalidResponse,
          'That invitation could not be accepted.',
        );
      }
      return AcceptedInvitation.fromJson(Map<String, dynamic>.from(result));
    } on PlatformFailure {
      rethrow;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.invalidInput,
        'That invitation could not be accepted.',
        cause: error,
      );
    }
  }
}

final invitationRepositoryProvider = Provider<InvitationRepository?>((ref) {
  final client = ref.watch(supabaseClientProvider);
  return client == null ? null : SupabaseInvitationRepository(client);
});
