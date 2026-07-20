import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/backend/supabase_providers.dart';
import '../data/identity_repository.dart';

/// Bootstraps the platform identity/session model (ADR-0022) the first time
/// a Supabase Auth session appears, and forgets it on sign-out. The returned
/// value is this device's current `platform.sessions.id` — the row that
/// sessions/devices, revoke, and reauth actions operate against.
///
/// Idempotent across app restarts: the id is cached in secure storage, so a
/// restored Supabase session does not mint a fresh platform session on every
/// launch — only a genuinely new sign-in does.
class IdentitySessionController extends AsyncNotifier<String?> {
  static const storageKey = 'platform_session_id';

  @override
  Future<String?> build() async {
    final supabaseSession = ref.watch(sessionProvider);
    final store = ref.read(secureValueStoreProvider);

    if (supabaseSession == null) {
      await store.delete(storageKey);
      return null;
    }

    final existing = await store.read(storageKey);
    if (existing != null) return existing;

    final repository = ref.read(identityRepositoryProvider);
    if (repository == null) return null;

    await repository.registerIdentity();
    final sessionId = await repository.startSession();
    await store.write(storageKey, sessionId);
    return sessionId;
  }

  /// Revokes this device's platform session and forgets it locally. Callers
  /// are still responsible for ending the underlying Supabase Auth session.
  Future<void> forgetCurrentSession() async {
    final id = state.value;
    final store = ref.read(secureValueStoreProvider);
    if (id != null) {
      await ref.read(identityRepositoryProvider)?.revokeSession(id);
    }
    await store.delete(storageKey);
    state = const AsyncData(null);
  }
}

final identitySessionControllerProvider =
    AsyncNotifierProvider<IdentitySessionController, String?>(
      IdentitySessionController.new,
    );
