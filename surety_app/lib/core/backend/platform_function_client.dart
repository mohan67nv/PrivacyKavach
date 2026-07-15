import 'package:supabase_flutter/supabase_flutter.dart';

import '../platform/platform_failure.dart';

abstract interface class PlatformFunctionClient {
  Future<Map<String, dynamic>> invoke(
    String function, {
    String? workspaceId,
    Map<String, dynamic>? body,
  });
}

final class SupabasePlatformFunctionClient implements PlatformFunctionClient {
  const SupabasePlatformFunctionClient(this.client);

  final SupabaseClient client;

  @override
  Future<Map<String, dynamic>> invoke(
    String function, {
    String? workspaceId,
    Map<String, dynamic>? body,
  }) async {
    if (function.trim().isEmpty) {
      throw const PlatformFailure(
        PlatformFailureKind.invalidInput,
        'A platform operation was not specified.',
      );
    }
    try {
      final response = await client.functions.invoke(
        function,
        headers: {
          if (workspaceId != null && workspaceId.trim().isNotEmpty)
            'x-workspace-id': workspaceId.trim(),
        },
        body: body,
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
          'This action is not available in the active workspace.',
        );
      }
      if (response.status < 200 || response.status >= 300) {
        throw PlatformFailure(
          PlatformFailureKind.unavailable,
          'The requested operation is temporarily unavailable.',
          cause: response.data,
        );
      }
      if (response.data is! Map) {
        throw const PlatformFailure(
          PlatformFailureKind.invalidResponse,
          'The requested operation returned an invalid response.',
        );
      }
      return Map<String, dynamic>.from(response.data as Map);
    } on PlatformFailure {
      rethrow;
    } on Object catch (error) {
      throw PlatformFailure(
        PlatformFailureKind.unavailable,
        'The requested operation is temporarily unavailable.',
        cause: error,
      );
    }
  }
}
