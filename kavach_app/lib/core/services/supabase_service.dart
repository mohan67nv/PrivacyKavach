import 'dart:convert';
import 'package:crypto/crypto.dart' as crypto;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

/// Supabase service wrapper for database operations
class SupabaseService {
  final SupabaseClient client;

  SupabaseService(this.client);

  // ============================================
  // TENANT OPERATIONS
  // ============================================

  /// Create a new tenant (business)
  Future<Map<String, dynamic>> createTenant({
    required String businessName,
    required String industry,
    required String primaryPhone,
    required String primaryEmail,
    String? gstin,
    String? city,
    String? state,
    String? pincode,
    String onboardingType = 'self',
    String subscriptionPlan = 'solo',
  }) async {
    final response = await client.from('tenants').insert({
      'business_name': businessName,
      'industry': industry,
      'primary_phone': primaryPhone,
      'primary_email': primaryEmail,
      'gstin': gstin,
      'city': city,
      'state': state,
      'pincode': pincode,
      'onboarding_type': onboardingType,
      'subscription_plan': subscriptionPlan,
    }).select().single();

    return response;
  }

  /// Get tenant by ID
  Future<Map<String, dynamic>?> getTenant(String tenantId) async {
    final response = await client
        .from('tenants')
        .select()
        .eq('id', tenantId)
        .maybeSingle();

    return response;
  }

  /// Update tenant settings
  Future<void> updateTenantSettings({
    required String tenantId,
    double? detectionThreshold,
    bool? autoVaultEnabled,
    bool? galleryScanEnabled,
  }) async {
    final updates = <String, dynamic>{};
    if (detectionThreshold != null) {
      updates['detection_threshold'] = detectionThreshold;
    }
    if (autoVaultEnabled != null) {
      updates['auto_vault_enabled'] = autoVaultEnabled;
    }
    if (galleryScanEnabled != null) {
      updates['gallery_scan_enabled'] = galleryScanEnabled;
    }

    if (updates.isNotEmpty) {
      updates['updated_at'] = DateTime.now().toIso8601String();
      await client.from('tenants').update(updates).eq('id', tenantId);
    }
  }

  // ============================================
  // PII INVENTORY OPERATIONS
  // ============================================

  /// Create PII inventory record
  Future<Map<String, dynamic>> createPIIInventory({
    required String tenantId,
    required String uploadedBy,
    required String documentType,
    required String fileSource,
    required String s3Key,
    required String fileHashSha256,
    String? originalFilename,
    int? fileSizeBytes,
    String? encryptionIv,
    double? aiConfidence,
    int? piiCount,
    String? detectedColumn,
  }) async {
    final response = await client.from('pii_inventory').insert({
      'tenant_id': tenantId,
      'uploaded_by': uploadedBy,
      'document_type': documentType,
      'file_source': fileSource,
      's3_key': s3Key,
      'file_hash_sha256': fileHashSha256,
      'original_filename': originalFilename,
      'file_size_bytes': fileSizeBytes,
      'encryption_iv': encryptionIv,
      'ai_confidence': aiConfidence,
      'pii_count': piiCount ?? 1,
      'detected_column': detectedColumn,
      'consent_status': 'pending',
    }).select().single();

    return response;
  }

  /// Check if file already exists (by hash)
  Future<Map<String, dynamic>?> checkDuplicateFile({
    required String tenantId,
    required String fileHash,
  }) async {
    final response = await client
        .from('pii_inventory')
        .select('id')
        .eq('tenant_id', tenantId)
        .eq('file_hash_sha256', fileHash)
        .maybeSingle();

    return response;
  }

  /// Get PII inventory for tenant
  Future<List<Map<String, dynamic>>> getPIIInventory({
    required String tenantId,
    String? documentType,
    String? consentStatus,
    int limit = 50,
    int offset = 0,
  }) async {
    var query = client
        .from('pii_inventory')
        .select()
        .eq('tenant_id', tenantId)
        .isFilter('deleted_at', null);

    if (documentType != null) {
      query = query.eq('document_type', documentType);
    }
    if (consentStatus != null) {
      query = query.eq('consent_status', consentStatus);
    }

    final response = await query
        .order('created_at', ascending: false)
        .range(offset, offset + limit - 1);

    return List<Map<String, dynamic>>.from(response);
  }

  // ============================================
  // COMPLIANCE RISK ALERTS
  // ============================================

  /// Fetch active compliance risk alerts for a tenant (Sprint 6's
  /// predictive-risk forecasting -- consent_expiry/retention_overdue/
  /// sla_breach trend alerts), newest first.
  Future<List<Map<String, dynamic>>> getComplianceRiskAlerts({
    required String tenantId,
    String status = 'active',
  }) async {
    final response = await client
        .from('compliance_risk_alerts')
        .select()
        .eq('tenant_id', tenantId)
        .eq('status', status)
        .order('created_at', ascending: false);

    return List<Map<String, dynamic>>.from(response);
  }

  /// Acknowledge a compliance risk alert. RLS restricts this to
  /// enterprise_owner/enterprise_manager/solo_owner/super_admin roles
  /// matching the alert's own tenant_id.
  Future<void> acknowledgeComplianceRiskAlert({
    required String alertId,
    required String acknowledgedBy,
  }) async {
    await client.from('compliance_risk_alerts').update({
      'status': 'acknowledged',
      'acknowledged_at': DateTime.now().toIso8601String(),
      'acknowledged_by': acknowledgedBy,
    }).eq('id', alertId);
  }

  /// Fetch a single PII inventory record by id, scoped to a tenant so a
  /// caller can't fetch another tenant's document by guessing its id (RLS
  /// enforces this server-side too, but the same tenant scoping used by
  /// every other read in this service is applied here for consistency).
  Future<Map<String, dynamic>?> getPIIInventoryById({
    required String id,
    required String tenantId,
  }) async {
    return await client
        .from('pii_inventory')
        .select()
        .eq('id', id)
        .eq('tenant_id', tenantId)
        .isFilter('deleted_at', null)
        .maybeSingle();
  }

  /// Update PII inventory record
  Future<void> updatePIIInventory({
    required String id,
    String? consentStatus,
    bool? isLocalDeleted,
    String? s3Key,
    String? encryptionIv,
  }) async {
    final updates = <String, dynamic>{
      'updated_at': DateTime.now().toIso8601String(),
    };

    if (consentStatus != null) {
      updates['consent_status'] = consentStatus;
      updates['consent_responded_at'] = DateTime.now().toIso8601String();
    }
    if (isLocalDeleted != null) {
      updates['is_local_deleted'] = isLocalDeleted;
      updates['local_deleted_at'] = DateTime.now().toIso8601String();
    }
    if (s3Key != null) {
      updates['s3_key'] = s3Key;
    }
    if (encryptionIv != null) {
      updates['encryption_iv'] = encryptionIv;
    }

    await client.from('pii_inventory').update(updates).eq('id', id);
  }

  // ============================================
  // CONSENT LOG OPERATIONS
  // ============================================

  /// Compute cryptographic hash for consent logs
  static String computeConsentHash(String previousHash, String action, String timestamp) {
    final dataToHash = '$previousHash$action$timestamp';
    final bytes = utf8.encode(dataToHash);
    final digest = crypto.sha256.convert(bytes);
    return digest.toString();
  }

  /// Create consent log entry
  Future<void> createConsentLog({
    required String tenantId,
    String? piiInventoryId,
    required String dataPrincipalPhoneHash,
    required String action,
    String? actorId,
    String? actorRole,
    String? consentMethod,
    String? languageCode,
  }) async {
    // 1. Fetch previous hash for this tenant
    final previousLogResponse = await client
        .from('consent_logs')
        .select('log_hash_sha256')
        .eq('tenant_id', tenantId)
        .order('created_at', ascending: false)
        .limit(1)
        .maybeSingle();

    final previousHash = previousLogResponse != null
        ? (previousLogResponse['log_hash_sha256'] as String?) ?? 'GENESIS'
        : 'GENESIS';

    final timestamp = DateTime.now().toUtc().toIso8601String();
    
    // 2. Compute SHA-256(prev_hash + action + timestamp)
    final currentHash = computeConsentHash(previousHash, action, timestamp);

    await client.from('consent_logs').insert({
      'tenant_id': tenantId,
      'pii_inventory_id': piiInventoryId,
      'data_principal_phone_hash': dataPrincipalPhoneHash,
      'action': action,
      'actor_id': actorId,
      'actor_role': actorRole,
      'consent_method': consentMethod,
      'language_code': languageCode,
      'previous_log_hash': previousHash,
      'log_hash_sha256': currentHash,
      'created_at': timestamp,
    });
  }

  // ============================================
  // ANOMALY EVENTS
  // ============================================

  /// Create anomaly event
  Future<void> createAnomalyEvent({
    required String tenantId,
    String? profileId,
    required String anomalyType,
    required String severity,
    String? description,
    Map<String, dynamic>? details,
    String? fileInvolved,
    String? deviceId,
  }) async {
    await client.from('anomaly_events').insert({
      'tenant_id': tenantId,
      'profile_id': profileId,
      'anomaly_type': anomalyType,
      'severity': severity,
      'description': description,
      'details': details,
      'file_involved': fileInvolved,
      'device_id': deviceId,
    });
  }

  /// Get unresolved anomalies for tenant
  Future<List<Map<String, dynamic>>> getUnresolvedAnomalies(String tenantId) async {
    final response = await client
        .from('anomaly_events')
        .select()
        .eq('tenant_id', tenantId)
        .eq('resolved', false)
        .order('created_at', ascending: false);

    return List<Map<String, dynamic>>.from(response);
  }

  // ============================================
  // DASHBOARD STATS
  // ============================================

  /// Get tenant dashboard stats
  Future<Map<String, dynamic>?> getDashboardStats(String tenantId) async {
    final response = await client
        .from('tenant_dashboard_stats')
        .select()
        .eq('tenant_id', tenantId)
        .maybeSingle();

    return response;
  }

  // ============================================
  // EDGE FUNCTIONS
  // ============================================

  /// Trigger consent bot
  Future<void> triggerConsentBot({
    required String piiInventoryId,
    required String tenantId,
    String? customerPhone,
    String language = 'hi',
  }) async {
    await client.functions.invoke(
      'trigger-consent-bot',
      body: {
        'pii_inventory_id': piiInventoryId,
        'tenant_id': tenantId,
        'customer_phone': customerPhone,
        'language': language,
      },
    );
  }

  /// Generate ROPA report
  Future<String?> generateROPA(String tenantId) async {
    final response = await client.functions.invoke(
      'generate-ropa',
      body: {'tenant_id': tenantId},
    );

    return response.data?['pdf_url'] as String?;
  }
}

/// Supabase service provider
final supabaseServiceProvider = Provider<SupabaseService>((ref) {
  return SupabaseService(Supabase.instance.client);
});
