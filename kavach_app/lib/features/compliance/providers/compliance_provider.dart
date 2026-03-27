import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../../core/services/compliance_score_service.dart';

final complianceScoreServiceProvider = Provider<ComplianceScoreService>((ref) {
  return ComplianceScoreService(Supabase.instance.client);
});

final complianceScoreProvider = FutureProvider<Map<String, dynamic>>((ref) async {
  final service = ref.watch(complianceScoreServiceProvider);
  return await service.getComplianceScore();
});
