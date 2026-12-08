import 'package:flutter/foundation.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../config/app_environment.dart';

abstract interface class BackendBootstrap {
  Future<SupabaseClient?> initialize(AppEnvironment environment);
}

final class SupabaseBackendBootstrap implements BackendBootstrap {
  bool _initialized = false;

  @override
  Future<SupabaseClient> initialize(AppEnvironment environment) async {
    if (!_initialized) {
      await Supabase.initialize(
        url: environment.supabaseUrl.toString(),
        publishableKey: environment.supabaseAnonKey,
        debug: kDebugMode,
      );
      _initialized = true;
    }
    return Supabase.instance.client;
  }
}
