import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/app_theme.dart';
import '../../shared/widgets/modern_card.dart';

class TeamManagementScreen extends StatelessWidget {
  const TeamManagementScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor(context),
      appBar: AppBar(
        leading: IconButton(
          icon: Icon(Icons.arrow_back, color: AppTheme.primaryTextColor(context)),
          onPressed: () => context.pop(),
        ),
        title: Text('Team Management', style: AppTheme.h3.copyWith(color: AppTheme.primaryTextColor(context))),
        backgroundColor: Colors.transparent,
        elevation: 0,
        actions: [
          IconButton(
            icon: Icon(Icons.person_add_alt_1_outlined, color: AppTheme.primaryTextColor(context)),
            onPressed: () {}, 
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(AppTheme.spaceLg),
        children: [
          _buildTeamMemberCard(
            context,
            'Rahul Verma',
            'Admin',
            'Full Access',
            true,
          ),
          const SizedBox(height: 12),
          _buildTeamMemberCard(
            context,
            'Priya Singh',
            'Staff',
            'View Only',
            true,
          ),
           const SizedBox(height: 12),
          _buildTeamMemberCard(
            context,
            'Amit Kumar',
            'Staff',
            'Pending Invite',
            false,
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () {},
        backgroundColor: AppTheme.accent,
        icon: const Icon(Icons.add, color: Colors.white),
        label: const Text('Add Member', style: TextStyle(color: Colors.white)),
      ),
    );
  }

  Widget _buildTeamMemberCard(BuildContext context, String name, String role, String access, bool isActive) {
    return ModernCard(
      padding: const EdgeInsets.all(16),
      child: Row(
        children: [
          CircleAvatar(
            backgroundColor: AppTheme.accent.withValues(alpha: 0.1),
            child: Text(name[0], style: const TextStyle(color: AppTheme.accent, fontWeight: FontWeight.bold)),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(name, style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16, color: AppTheme.primaryTextColor(context))),
                const SizedBox(height: 4),
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                      decoration: BoxDecoration(
                        color: AppTheme.surfaceColor(context),
                        borderRadius: BorderRadius.circular(4),
                        border: Border.all(color: AppTheme.borderColor(context)),
                      ),
                      child: Text(role, style: TextStyle(fontSize: 10, color: AppTheme.secondaryTextColor(context))),
                    ),
                    const SizedBox(width: 8),
                    Text(access, style: TextStyle(fontSize: 12, color: AppTheme.secondaryTextColor(context))),
                  ],
                ),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
            decoration: BoxDecoration(
              color: isActive ? AppTheme.success.withValues(alpha: 0.1) : AppTheme.warning.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Text(
              isActive ? 'Active' : 'Pending',
              style: TextStyle(
                fontSize: 10,
                fontWeight: FontWeight.bold,
                color: isActive ? AppTheme.success : AppTheme.warning,
              ),
            ),
          ),
          const SizedBox(width: 8),
          Icon(Icons.more_vert, color: AppTheme.secondaryTextColor(context)),
        ],
      ),
    );
  }
}
