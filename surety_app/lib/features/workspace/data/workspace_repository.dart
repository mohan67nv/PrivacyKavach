import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../core/backend/supabase_providers.dart';
import '../../../core/platform/platform_failure.dart';
import 'workspace_models.dart';

/// Reads the caller's own workspace memberships (S1.2, ADR-0024). Listing
/// *other* members of a workspace is not yet possible from the client — see
/// the "no member-roster RPC" gap in `KNOWN_GAPS.md` — this only ever reads
/// what `memberships_self_read` already permits.
abstract interface class WorkspaceRepository {
  Future<List<WorkspaceMembership>> listMyMemberships();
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
}

final workspaceRepositoryProvider = Provider<WorkspaceRepository?>((ref) {
  final client = ref.watch(supabaseClientProvider);
  return client == null ? null : SupabaseWorkspaceRepository(client);
});
