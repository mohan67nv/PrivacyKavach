import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:hive_flutter/hive_flutter.dart';
import '../../../core/services/supabase_service.dart';
import '../../../core/services/auth_service.dart';

/// Cache box name for vault listing metadata. Per PRODUCT_OS.md's offline
/// requirement ("Show the vault contents (titles, not decrypted files)
/// while offline"), this deliberately only ever holds what getPIIInventory
/// already returns -- pii_inventory row metadata (document type, filename,
/// consent/status fields, timestamps). Decrypted file content is never
/// fetched by that call at all, let alone cached here.
const _vaultCacheBoxName = 'vault_cache';

/// True when the vault list currently on screen came from the local cache
/// (the live fetch failed, most commonly no connectivity) rather than a
/// fresh network response. Set as a side effect of vaultDocumentsProvider;
/// read by the UI to show an "offline, showing saved data" banner instead
/// of silently presenting stale data as if it were live.
final vaultDocumentsIsCachedProvider = StateProvider.autoDispose<bool>((ref) => false);

final vaultDocumentsProvider = FutureProvider.autoDispose<List<Map<String, dynamic>>>((ref) async {
  final supabaseService = ref.watch(supabaseServiceProvider);
  final user = ref.watch(authStateProvider).valueOrNull;

  if (user == null) {
    return [];
  }

  // Try to read tenant_id from app_metadata or use user.id as fallback for private tenant
  final tenantId = user.appMetadata['tenant_id'] as String? ?? user.id;
  final role = user.appMetadata['role'] as String? ?? 'staff';
  final userId = user.id;

  final cacheBox = await Hive.openBox(_vaultCacheBoxName);
  final cacheKey = 'documents_$tenantId';

  List<Map<String, dynamic>> documents;
  try {
    documents = await supabaseService.getPIIInventory(tenantId: tenantId);

    // Cache the metadata for offline display. Stored as plain
    // List<Map<String, dynamic>> of the same JSON-shaped data the API
    // already returned -- Hive stores nested Map/List of primitives
    // natively, no custom adapter needed for this.
    await cacheBox.put(cacheKey, documents.map((d) => Map<String, dynamic>.from(d)).toList());
    ref.read(vaultDocumentsIsCachedProvider.notifier).state = false;
  } catch (e) {
    final cached = cacheBox.get(cacheKey);
    if (cached is! List || cached.isEmpty) {
      // No cache to fall back to -- let the real error surface, same as
      // before this change (better than silently showing an empty list).
      rethrow;
    }
    debugPrint('vaultDocumentsProvider: live fetch failed ($e), showing cached vault listing');
    documents = cached.map((d) => Map<String, dynamic>.from(d as Map)).toList();
    ref.read(vaultDocumentsIsCachedProvider.notifier).state = true;
  }

  // Apply role-based filtering
  if (role == 'staff') {
    // Staff only see their own recent uploads (in a real scenario, this is checked by RLS,
    // but we add a UI fallback here if needed). pii_inventory's real column
    // is uploaded_by -- this previously checked a nonexistent 'user_id' key,
    // which is always null, so this filter always evaluated to an empty
    // list regardless of who actually uploaded what.
    return documents.where((doc) => doc['uploaded_by'] == userId).toList();
  }

  // Solo owner or Enterprise owner sees everything
  return documents;
});

/// Fetches a single vault document by id, scoped to the signed-in user's
/// tenant. Used by SecureViewerScreen, reached via a direct route (a path
/// param, not passed via `extra`), so it needs to fetch fresh rather than
/// rely on vaultDocumentsProvider already having loaded this exact row.
final vaultDocumentByIdProvider =
    FutureProvider.autoDispose.family<Map<String, dynamic>?, String>((ref, id) async {
  final supabaseService = ref.watch(supabaseServiceProvider);
  final user = ref.watch(authStateProvider).valueOrNull;
  if (user == null) return null;

  final tenantId = user.appMetadata['tenant_id'] as String? ?? user.id;
  return await supabaseService.getPIIInventoryById(id: id, tenantId: tenantId);
});

final vaultStatsProvider = Provider.autoDispose<Map<String, int>>((ref) {
  final docsAsync = ref.watch(vaultDocumentsProvider);

  return docsAsync.maybeWhen(
    data: (docs) {
      int aadhaar = 0, pan = 0, passport = 0, other = 0, bank = 0;
      int consented = 0, pending = 0, expiring = 0;

      for (var doc in docs) {
        final type = (doc['document_type'] as String?)?.toLowerCase() ?? 'other';
        if (type.contains('aadhaar')) {
          aadhaar++;
        } else if (type.contains('pan')) {
          pan++;
        } else if (type.contains('passport')) {
          passport++;
        } else if (type.contains('bank')) {
          bank++;
        } else {
          other++;
        }

        // pii_inventory has no 'consent_granted' boolean column -- the real
        // column is consent_status ('pending'/'granted'/'denied'/'revoked'/
        // 'expired'). This previously always read null == true (always
        // false), so every document counted as pending regardless of its
        // real consent status.
        final hasConsent = doc['consent_status'] == 'granted';
        if (hasConsent) {
          consented++;
          // Rough expiring check: if expires_at is less than 3 days from now
          final expiresAtStr = doc['expires_at'] as String?;
          if (expiresAtStr != null) {
            final expiresAt = DateTime.tryParse(expiresAtStr);
            if (expiresAt != null && expiresAt.difference(DateTime.now()).inDays < 3) {
              expiring++;
            }
          }
        } else {
          pending++;
        }
      }

      return {
        'total': docs.length,
        'aadhaar': aadhaar,
        'pan': pan,
        'passport': passport,
        'bank_statement': bank,
        'other': other,
        'consented': consented,
        'pending': pending,
        'expiring': expiring,
      };
    },
    orElse: () => {},
  );
});
