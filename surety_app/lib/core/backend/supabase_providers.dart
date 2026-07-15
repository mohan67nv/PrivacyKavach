import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../security/secure_value_store.dart';
import 'platform_function_client.dart';

final supabaseClientProvider = Provider<SupabaseClient?>((ref) => null);

final platformFunctionClientProvider = Provider<PlatformFunctionClient?>((ref) {
  final client = ref.watch(supabaseClientProvider);
  return client == null ? null : SupabasePlatformFunctionClient(client);
});

final secureValueStoreProvider = Provider<SecureValueStore>(
  (ref) => const FlutterSecureValueStore(),
);

final authStateProvider = StreamProvider<AuthState>((ref) {
  final client = ref.watch(supabaseClientProvider);
  if (client == null) return const Stream<AuthState>.empty();
  return client.auth.onAuthStateChange;
});

final sessionProvider = Provider<Session?>((ref) {
  ref.watch(authStateProvider);
  return ref.watch(supabaseClientProvider)?.auth.currentSession;
});
