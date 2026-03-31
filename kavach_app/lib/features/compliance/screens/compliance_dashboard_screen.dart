import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../core/theme/app_theme.dart';
import '../../shared/widgets/modern_card.dart';
import '../providers/compliance_provider.dart';
import '../widgets/score_ring_widget.dart';

class ComplianceDashboardScreen extends ConsumerWidget {
  const ComplianceDashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final scoreAsync = ref.watch(complianceScoreProvider);

    return Scaffold(
      backgroundColor: AppTheme.backgroundColor(context),
      appBar: AppBar(
        title: const Text('Compliance Score'),
        centerTitle: true,
        elevation: 0,
        backgroundColor: Colors.transparent,
      ),
      body: scoreAsync.when(
        data: (data) {
          final score = data['score'] as int? ?? 0;
          final breakdown = data['breakdown'] as Map<String, dynamic>? ?? {};
          List<String> recommendations = [];
          if (score < 100) {
            if ((breakdown['consent'] ?? 0) < 40) {
               recommendations.add('Improve consent rate by sending approval requests to data principals.');
            }
            if ((breakdown['retention'] ?? 0) < 30) {
               recommendations.add('Review overdue PII records and purge data that is no longer needed.');
            }
            if ((breakdown['inventory'] ?? 0) == 0) {
               recommendations.add('Start mapping your data by uploading documents to the secure vault.');
            }
          }

          return SingleChildScrollView(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              children: [
                const SizedBox(height: 16),
                ScoreRingWidget(score: score),
                const SizedBox(height: 32),
                
                // ROPA Generation Card
                ModernCard(
                  child: Padding(
                    padding: const EdgeInsets.all(16.0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Record of Processing Activities (ROPA)',
                          style: AppTheme.h3.copyWith(color: AppTheme.primaryTextColor(context)),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          'Generate a comprehensive report of all data processing activities for auditors.',
                          style: AppTheme.bodyMd.copyWith(color: AppTheme.secondaryTextColor(context)),
                        ),
                        const SizedBox(height: 16),
                        SizedBox(
                          width: double.infinity,
                          child: ElevatedButton.icon(
                            icon: const Icon(Icons.picture_as_pdf, color: Colors.white),
                            label: const Text('Generate ROPA Report', style: TextStyle(color: Colors.white)),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: AppTheme.accent,
                              padding: const EdgeInsets.symmetric(vertical: 16),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(12),
                              ),
                            ),
                            onPressed: () => _generateRopa(context, ref),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),

                const SizedBox(height: 24),

                // Breakdown
                Align(
                  alignment: Alignment.centerLeft,
                  child: Text(
                    'Score Breakdown',
                    style: AppTheme.h2.copyWith(color: AppTheme.primaryTextColor(context)),
                  ),
                ),
                const SizedBox(height: 16),
                _buildFactorRow(context, 'Data Mapping (Inventory)', '${breakdown['inventory'] ?? 0} / 30 pts'),
                _buildFactorRow(context, 'Consent Collection', '${breakdown['consent'] ?? 0} / 40 pts'),
                _buildFactorRow(context, 'Data Minimization', '${breakdown['retention'] ?? 0} / 30 pts'),
                
                const SizedBox(height: 24),
                
                // Recommendations
                if (recommendations.isNotEmpty) ...[
                  Align(
                    alignment: Alignment.centerLeft,
                    child: Text(
                      'Recommendations',
                      style: AppTheme.h2.copyWith(color: AppTheme.primaryTextColor(context)),
                    ),
                  ),
                  const SizedBox(height: 16),
                  ...recommendations.map((rec) => _buildRecommendationRow(context, rec.toString())),
                ],
              ],
            ),
          );
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, st) => Center(
          child: Text('Error loading compliance data: $e', style: const TextStyle(color: AppTheme.error)),
        ),
      ),
    );
  }

  Widget _buildFactorRow(BuildContext context, String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8.0),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: AppTheme.bodyMd.copyWith(color: AppTheme.secondaryTextColor(context))),
          Text(value, style: AppTheme.bodyMd.copyWith(fontWeight: FontWeight.w600, color: AppTheme.primaryTextColor(context))),
        ],
      ),
    );
  }

  Widget _buildRecommendationRow(BuildContext context, String rec) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8.0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Icon(Icons.info_outline, size: 20, color: AppTheme.warning),
          const SizedBox(width: 12),
          Expanded(
            child: Text(rec, style: AppTheme.bodyMd.copyWith(color: AppTheme.primaryTextColor(context))),
          ),
        ],
      ),
    );
  }

  Future<void> _generateRopa(BuildContext context, WidgetRef ref) async {
    try {
      showDialog(
        context: context,
        barrierDismissible: false,
        builder: (c) => const Center(child: CircularProgressIndicator()),
      );
      
      final service = ref.read(complianceScoreServiceProvider);
      final response = await service.generateRopaReport();
      
      if (context.mounted) {
        Navigator.pop(context); // Dismiss loading
        final url = response['report_url'];
        if (url != null && await canLaunchUrl(Uri.parse(url))) {
          await launchUrl(Uri.parse(url));
        } else {
          if (context.mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(content: Text('ROPA generated successfully! Check dashboard.')),
            );
          }
        }
      }
    } catch (e) {
      if (context.mounted) {
        Navigator.pop(context);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error generating ROPA: $e')),
        );
      }
    }
  }
}
