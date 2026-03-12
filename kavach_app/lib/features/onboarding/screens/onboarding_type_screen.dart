import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/app_theme.dart';

/// Onboarding type selection screen
class OnboardingTypeScreen extends ConsumerWidget {
  const OnboardingTypeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      backgroundColor: AppTheme.background,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: 48),
              
              // Title
              const Text(
                'How do you want\nto use Kavach?',
                style: AppTheme.headlineLarge,
              ),
              const SizedBox(height: 8),
              const Text(
                'Select the option that best describes your usage',
                style: AppTheme.bodyLarge,
              ),
              
              const SizedBox(height: 48),
              
              // Solo option
              _OnboardingOption(
                icon: Icons.person,
                title: 'Solo Business',
                description: 'I run my own business and want to protect customer data',
                onTap: () => context.push('/onboarding/industry'),
              ),
              
              const SizedBox(height: 16),
              
              // Enterprise option
              _OnboardingOption(
                icon: Icons.business,
                title: 'Enterprise',
                description: 'I have a team and need role-based access for staff',
                onTap: () => context.push('/onboarding/industry'),
                isPremium: true,
              ),
              
              const SizedBox(height: 16),
              
              // CA Partner option
              _OnboardingOption(
                icon: Icons.groups,
                title: 'CA Partner',
                description: 'I\'m a CA and want to manage compliance for clients',
                onTap: () => context.push('/onboarding/industry'),
                isPremium: true,
              ),
              
              const Spacer(),
              
              // Already have invite code
              Center(
                child: TextButton(
                  onPressed: () {
                    // Show invite code dialog
                    _showInviteCodeDialog(context);
                  },
                  child: Text(
                    'Have an invite code?',
                    style: AppTheme.labelLarge.copyWith(
                      color: AppTheme.primary,
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _showInviteCodeDialog(BuildContext context) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: AppTheme.surface,
        title: const Text('Enter Invite Code', style: AppTheme.titleLarge),
        content: TextFormField(
          autofocus: true,
          textCapitalization: TextCapitalization.characters,
          decoration: const InputDecoration(
            hintText: 'e.g., ABC12345',
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              context.push('/onboarding/industry');
            },
            child: const Text('Join'),
          ),
        ],
      ),
    );
  }
}

class _OnboardingOption extends StatelessWidget {
  final IconData icon;
  final String title;
  final String description;
  final VoidCallback onTap;
  final bool isPremium;

  const _OnboardingOption({
    required this.icon,
    required this.title,
    required this.description,
    required this.onTap,
    this.isPremium = false,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: AppTheme.surfaceLight,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppTheme.border),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: const BoxDecoration(
                color: Color(0x1A6366F1),
                borderRadius: BorderRadius.all(Radius.circular(12)),
              ),
              child: Icon(icon, color: AppTheme.primary, size: 28),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Text(title, style: AppTheme.titleMedium),
                      if (isPremium) ...[
                        const SizedBox(width: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 2,
                          ),
                          decoration: const BoxDecoration(
                            color: Color(0x338B5CF6),
                            borderRadius: BorderRadius.all(Radius.circular(4)),
                          ),
                          child: Text(
                            'PRO',
                            style: AppTheme.bodySmall.copyWith(
                              color: AppTheme.accent,
                              fontWeight: FontWeight.bold,
                              fontSize: 10,
                            ),
                          ),
                        ),
                      ],
                    ],
                  ),
                  const SizedBox(height: 4),
                  Text(
                    description,
                    style: AppTheme.bodySmall,
                  ),
                ],
              ),
            ),
            const Icon(Icons.chevron_right, color: AppTheme.textTertiary),
          ],
        ),
      ),
    );
  }
}
