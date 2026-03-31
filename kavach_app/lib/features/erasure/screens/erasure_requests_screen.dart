import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/app_theme.dart';
import '../../shared/widgets/modern_card.dart';

class ErasureRequestsScreen extends StatelessWidget {
  const ErasureRequestsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor(context),
      appBar: AppBar(
        leading: IconButton(
          icon: Icon(Icons.arrow_back, color: AppTheme.primaryTextColor(context)),
          onPressed: () => context.pop(),
        ),
        title: Text('Erasure Requests', style: AppTheme.h3.copyWith(color: AppTheme.primaryTextColor(context))),
        backgroundColor: Colors.transparent,
        elevation: 0,
      ),
      body: ListView(
        padding: const EdgeInsets.all(AppTheme.spaceLg),
        children: [
           _buildErasureCard(
             context,
             'REQ-2024-001',
             'Rahul Verma',
             'Jan 15, 2024',
             'Pending Review',
             AppTheme.warning,
           ),
           const SizedBox(height: 12),
           _buildErasureCard(
             context,
             'REQ-2024-002',
             'Anita Desai',
             'Jan 14, 2024',
             'Approved',
             AppTheme.success,
           ),
        ],
      ),
    );
  }

  Widget _buildErasureCard(BuildContext context, String id, String name, String date, String status, Color statusColor) {
    return ModernCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: AppTheme.surfaceColor(context),
                  borderRadius: BorderRadius.circular(4),
                  border: Border.all(color: AppTheme.borderColor(context)),
                ),
                child: Text(id, style: TextStyle(fontFamily: 'monospace', fontSize: 10, color: AppTheme.secondaryTextColor(context))),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: statusColor.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(status, style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: statusColor)),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text(name, style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: AppTheme.primaryTextColor(context))),
          Text('Requested on $date', style: TextStyle(fontSize: 12, color: AppTheme.secondaryTextColor(context))),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: () {},
                  style: OutlinedButton.styleFrom(
                    foregroundColor: AppTheme.secondaryTextColor(context),
                    side: BorderSide(color: AppTheme.borderColor(context)),
                  ),
                  child: const Text('View Details'),
                ),
              ),
              if (status == 'Pending Review') ...[
                const SizedBox(width: 12),
                Expanded(
                  child: ElevatedButton(
                    onPressed: () {},
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppTheme.error,
                      foregroundColor: Colors.white,
                    ),
                    child: const Text('Process'),
                  ),
                ),
              ],
            ],
          ),
        ],
      ),
    );
  }
}
