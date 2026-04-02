import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/app_theme.dart';
import '../../shared/widgets/modern_card.dart';

class AnalyticsScreen extends StatelessWidget {
  const AnalyticsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor(context),
      appBar: AppBar(
        leading: IconButton(
          icon: Icon(Icons.arrow_back, color: AppTheme.primaryTextColor(context)),
          onPressed: () => context.pop(),
        ),
        title: Text('Analytics', style: AppTheme.h3.copyWith(color: AppTheme.primaryTextColor(context))),
        backgroundColor: Colors.transparent,
        elevation: 0,
        actions: [
          IconButton(
            icon: Icon(Icons.calendar_today_outlined, color: AppTheme.primaryTextColor(context)),
            onPressed: () {}, // Date filter mock
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(AppTheme.spaceLg),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
             _buildSummaryCards(context),
             const SizedBox(height: 24),
             Text('Consent Trends', style: AppTheme.h3.copyWith(color: AppTheme.primaryTextColor(context))),
             const SizedBox(height: 16),
             _buildConsentTrendChart(context),
             const SizedBox(height: 24),
             Text('Document Distribution', style: AppTheme.h3.copyWith(color: AppTheme.primaryTextColor(context))),
             const SizedBox(height: 16),
             _buildDocumentDistribution(context),
          ],
        ),
      ),
    );
  }

  Widget _buildSummaryCards(BuildContext context) {
    return Row(
      children: [
        Expanded(child: _buildMetricCard(context, 'Total Consents', '1,245', '+12%', AppTheme.success)),
        const SizedBox(width: 16),
        Expanded(child: _buildMetricCard(context, 'Avg Response', '2m', '-5%', AppTheme.primary)),
      ],
    );
  }

  Widget _buildMetricCard(BuildContext context, String label, String value, String trend, Color color) {
    return ModernCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: AppTheme.bodyXs.copyWith(color: AppTheme.secondaryTextColor(context))),
          const SizedBox(height: 8),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(value, style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: AppTheme.primaryTextColor(context))),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                decoration: BoxDecoration(color: color.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(4)),
                child: Text(trend, style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: color)),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildConsentTrendChart(BuildContext context) {
    // Mock Chart using Containers
    return ModernCard(
      padding: const EdgeInsets.all(20),
      child: Container(
        height: 200,
        alignment: Alignment.bottomCenter,
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceEvenly,
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
             _buildBar(context, 0.4, 'Mon'),
             _buildBar(context, 0.6, 'Tue'),
             _buildBar(context, 0.3, 'Wed'),
             _buildBar(context, 0.8, 'Thu'),
             _buildBar(context, 0.5, 'Fri'),
             _buildBar(context, 0.9, 'Sat'),
             _buildBar(context, 0.7, 'Sun'),
          ],
        ),
      ),
    );
  }

  Widget _buildBar(BuildContext context, double heightPct, String label) {
    return Column(
      mainAxisAlignment: MainAxisAlignment.end,
      children: [
        Container(
          width: 24,
          height: 150 * heightPct,
          decoration: const BoxDecoration(
            color: AppTheme.accent,
            borderRadius: BorderRadius.vertical(top: Radius.circular(4)),
          ),
        ),
        const SizedBox(height: 8),
        Text(label, style: TextStyle(fontSize: 12, color: AppTheme.secondaryTextColor(context))),
      ],
    );
  }

  Widget _buildDocumentDistribution(BuildContext context) {
    return ModernCard(
      padding: const EdgeInsets.all(20),
      child: Row(
        children: [
          // Mock Donut Chart (Circle with hole)
          SizedBox(
            width: 120,
            height: 120,
            child: CircularProgressIndicator(
              value: 0.7,
              strokeWidth: 20,
              color: AppTheme.primary,
              backgroundColor: AppTheme.warning.withValues(alpha: 0.3),
            ),
          ),
          const SizedBox(width: 24),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildLegendItem(context, 'Aadhaar Card', '70%', AppTheme.primary),
                const SizedBox(height: 12),
                _buildLegendItem(context, 'PAN Card', '20%', AppTheme.warning),
                const SizedBox(height: 12),
                _buildLegendItem(context, 'Others', '10%', AppTheme.error),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLegendItem(BuildContext context, String label, String pct, Color color) {
    return Row(
      children: [
        Container(width: 12, height: 12, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
        const SizedBox(width: 8),
        Expanded(child: Text(label, style: TextStyle(color: AppTheme.primaryTextColor(context)))),
        Text(pct, style: TextStyle(fontWeight: FontWeight.bold, color: AppTheme.primaryTextColor(context))),
      ],
    );
  }
}
