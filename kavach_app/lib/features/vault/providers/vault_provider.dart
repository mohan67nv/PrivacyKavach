import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/services/supabase_service.dart';
import '../../../core/services/auth_service.dart';

final vaultDocumentsProvider = FutureProvider.autoDispose<List<Map<String, dynamic>>>((ref) async {
  final supabaseService = ref.watch(supabaseServiceProvider);
  final user = ref.watch(authStateProvider).valueOrNull;
  
  if (user == null) {
    return [];
  }
  
  // Try to read tenant_id from app_metadata or use user.id as fallback for private tenant
  final tenantId = user.appMetadata['tenant_id'] as String? ?? user.id;
  
  final documents = await supabaseService.getPIIInventory(tenantId: tenantId);
  
  // Apply role-based filtering
  final role = user.appMetadata['role'] as String? ?? 'staff';
  final userId = user.id;
  
  if (role == 'staff') {
    // Staff only see their own recent uploads (in a real scenario, this is checked by RLS, 
    // but we add a UI fallback here if needed)
    return documents.where((doc) => doc['user_id'] == userId).toList();
  }
  
  // Solo owner or Enterprise owner sees everything
  return documents;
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
        
        final hasConsent = doc['consent_granted'] == true;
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
