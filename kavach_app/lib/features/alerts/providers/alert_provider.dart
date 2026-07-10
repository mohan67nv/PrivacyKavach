import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/services/supabase_service.dart';
import '../../../core/services/auth_service.dart';

/// Active compliance risk alerts (Sprint 6 predictive risk forecasting)
/// for the signed-in user's tenant. Backs Alert Hub, previously a stub
/// screen with no data source at all.
final complianceRiskAlertsProvider =
    FutureProvider.autoDispose<List<Map<String, dynamic>>>((ref) async {
  final supabaseService = ref.watch(supabaseServiceProvider);
  final user = ref.watch(authStateProvider).valueOrNull;
  if (user == null) return [];

  final tenantId = user.appMetadata['tenant_id'] as String? ?? user.id;
  return await supabaseService.getComplianceRiskAlerts(tenantId: tenantId);
});

/// Acknowledges an alert, then refreshes the list so it drops off
/// immediately rather than waiting for the next unrelated rebuild.
Future<void> acknowledgeAlert(WidgetRef ref, String alertId) async {
  final supabaseService = ref.read(supabaseServiceProvider);
  final user = ref.read(authStateProvider).valueOrNull;
  if (user == null) return;

  await supabaseService.acknowledgeComplianceRiskAlert(
    alertId: alertId,
    acknowledgedBy: user.id,
  );
  ref.invalidate(complianceRiskAlertsProvider);
}
