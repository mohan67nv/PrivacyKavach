import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

class ComplianceScoreData {
  final int score;
  final Map<String, dynamic> breakdown;
  final List<String> recommendations;
  final String status;

  ComplianceScoreData({
    required this.score,
    required this.breakdown,
    required this.recommendations,
    required this.status,
  });

  factory ComplianceScoreData.fromJson(Map<String, dynamic> json) {
    return ComplianceScoreData(
      score: json['score'] ?? 0,
      breakdown: json['breakdown'] ?? {},
      recommendations: List<String>.from(json['recommendations'] ?? []),
      status: json['status'] ?? 'UNKNOWN',
    );
  }
}

class ComplianceScoreService {
  final SupabaseClient _supabase;

  ComplianceScoreService(this._supabase);

  Future<ComplianceScoreData> fetchScore() async {
    try {
      final response = await _supabase.functions.invoke('compute-compliance-score');
      
      if (response.status != 200) {
        throw Exception('Failed to compute score: ${response.status}');
      }
      
      return ComplianceScoreData.fromJson(response.data);
    } catch (e) {
      debugPrint('Error fetching compliance score: $e');
      return ComplianceScoreData(
        score: 0,
        breakdown: {},
        recommendations: ['Failed to load compliance score. Check network.'],
        status: 'CRITICAL'
      );
    }
  }

  Future<Map<String, dynamic>> getComplianceScore() async {
    final response = await _supabase.functions.invoke('compute-compliance-score', method: HttpMethod.post);
    if (response.status != 200) {
      throw Exception('Failed to get score');
    }
    return response.data as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> generateRopaReport() async {
    final response = await _supabase.functions.invoke('generate-ropa', method: HttpMethod.post);
    if (response.status != 200) {
      throw Exception('Failed to generate ropa report');
    }
    return response.data as Map<String, dynamic>;
  }
}

final complianceScoreServiceProvider = Provider<ComplianceScoreService>((ref) {
  return ComplianceScoreService(Supabase.instance.client);
});
