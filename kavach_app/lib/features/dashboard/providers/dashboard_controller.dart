import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/services/supabase_service.dart';
import '../../../core/services/auth_service.dart';

final dashboardTabProvider = StateProvider<int>((ref) => 0);

final dashboardStatsProvider = FutureProvider.autoDispose<Map<String, dynamic>?>((ref) async {
  final authService = ref.watch(authServiceProvider);
  final supabaseService = ref.watch(supabaseServiceProvider);

  final profile = await authService.getUserProfile();
  if (profile == null) return null;

  final tenantId = profile['tenant_id'] as String?;
  if (tenantId == null) return null;

  return await supabaseService.getDashboardStats(tenantId);
});
