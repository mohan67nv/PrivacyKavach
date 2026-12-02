import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../backend/supabase_providers.dart';
import '../platform/platform_failure.dart';
import '../workspace/workspace_context.dart';

final class CapabilityVerdict {
  const CapabilityVerdict({
    required this.id,
    required this.name,
    required this.maturity,
    required this.enabled,
    required this.deniedBy,
  });

  factory CapabilityVerdict.fromJson(Map<String, dynamic> json) {
    final id = json['id'];
    final name = json['name'];
    final maturity = json['maturity'];
    final enabled = json['enabled'];
    final deniedBy = json['deniedBy'];
    if (id is! String ||
        name is! String ||
        maturity is! String ||
        enabled is! bool ||
        deniedBy is! List) {
      throw const FormatException('Capability verdict is malformed.');
    }
    return CapabilityVerdict(
      id: id,
      name: name,
      maturity: maturity,
      enabled: enabled,
      deniedBy: deniedBy.whereType<String>().toList(growable: false),
    );
  }

  final String id;
  final String name;
  final String maturity;
  final bool enabled;
  final List<String> deniedBy;
}

final class CapabilityManifest {
  const CapabilityManifest({
    required this.organizationId,
    required this.workspaceId,
    required this.plan,
    required this.authorizationRevision,
    required this.verdicts,
  });

  factory CapabilityManifest.fromJson(Map<String, dynamic> json) {
    final organizationId = json['organization_id'];
    final workspaceId = json['workspace_id'];
    final plan = json['plan'];
    final revision = json['authorization_revision'];
    final manifest = json['manifest'];
    if (organizationId is! String ||
        workspaceId is! String ||
        plan is! String ||
        revision is! String ||
        manifest is! List) {
      throw const FormatException('Capability manifest is malformed.');
    }
    return CapabilityManifest(
      organizationId: organizationId,
      workspaceId: workspaceId,
      plan: plan,
      authorizationRevision: revision,
      verdicts: [
        for (final item in manifest)
          CapabilityVerdict.fromJson(Map<String, dynamic>.from(item as Map)),
      ],
    );
  }

  final String organizationId;
  final String workspaceId;
  final String plan;
  final String authorizationRevision;
  final List<CapabilityVerdict> verdicts;

  bool isEnabled(String capabilityId) =>
      verdicts.any((verdict) => verdict.id == capabilityId && verdict.enabled);
}

abstract interface class CapabilityManifestRepository {
  Future<CapabilityManifest> fetch(String workspaceId);
}

final class SupabaseCapabilityManifestRepository
    implements CapabilityManifestRepository {
  const SupabaseCapabilityManifestRepository(this.client);

  final SupabaseClient client;

  @override
  Future<CapabilityManifest> fetch(String workspaceId) async {
    if (workspaceId.trim().isEmpty) {
      throw const PlatformFailure(
        PlatformFailureKind.invalidInput,
        'Choose a workspace before loading capabilities.',
      );
    }
    try {
      final response = await client.functions.invoke(
        'capability-manifest',
        headers: {'x-workspace-id': workspaceId},
      );
      if (response.status == 401) {
        throw const PlatformFailure(
          PlatformFailureKind.unauthenticated,
          'Sign in again to continue.',
        );
      }
      if (response.status == 403) {
        throw const PlatformFailure(
          PlatformFailureKind.unauthorized,
          'This workspace is not available to this account.',
        );
      }
      if (response.status < 200 || response.status >= 300) {
        throw PlatformFailure(
          PlatformFailureKind.unavailable,
          'Capabilities are temporarily unavailable.',
          cause: response.data,
        );
      }
      if (response.data is! Map) {
        throw const PlatformFailure(
          PlatformFailureKind.invalidResponse,
          'Capabilities returned an invalid response.',
        );
      }
      return CapabilityManifest.fromJson(
        Map<String, dynamic>.from(response.data as Map),
      );
    } on PlatformFailure {
      rethrow;
    } on FormatException catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.invalidResponse,
        'Capabilities returned an invalid response.',
        cause: error,
      );
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'Capabilities are temporarily unavailable.',
        cause: error,
      );
    }
  }
}

final capabilityManifestRepositoryProvider =
    Provider<CapabilityManifestRepository?>((ref) {
      final client = ref.watch(supabaseClientProvider);
      return client == null
          ? null
          : SupabaseCapabilityManifestRepository(client);
    });

final capabilityManifestProvider = FutureProvider<CapabilityManifest?>((ref) {
  final workspace = ref.watch(activeWorkspaceProvider).value;
  final repository = ref.watch(capabilityManifestRepositoryProvider);
  if (workspace == null || repository == null) return null;
  return repository.fetch(workspace.workspaceId);
});
