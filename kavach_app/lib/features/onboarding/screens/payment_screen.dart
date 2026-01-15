import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/app_theme.dart';

/// Payment screen for subscription selection
class PaymentScreen extends ConsumerStatefulWidget {
  const PaymentScreen({super.key});

  @override
  ConsumerState<PaymentScreen> createState() => _PaymentScreenState();
}

class _PaymentScreenState extends ConsumerState<PaymentScreen> {
  String _selectedPlan = 'solo';
  bool _isLoading = false;

  final List<Map<String, dynamic>> _plans = [
    {
      'id': 'solo',
      'name': 'Solo',
      'price': '₹499',
      'period': '/month',
      'features': [
        'Single device',
        'All folder scanning',
        'Unlimited vault storage',
        'WhatsApp consent bot',
        'Monthly compliance certificate',
      ],
      'recommended': false,
    },
    {
      'id': 'partner',
      'name': 'Partner',
      'price': '₹1,999',
      'period': '/month',
      'features': [
        'Up to 5 devices',
        'Team management',
        'Role-based access',
        'Priority support',
        'API access',
        'Custom branding',
      ],
      'recommended': true,
    },
    {
      'id': 'enterprise',
      'name': 'Enterprise',
      'price': '₹4,999',
      'period': '/month',
      'features': [
        'Unlimited devices',
        'Department management',
        'SSO integration',
        'Dedicated support',
        'SLA guarantee',
        'Custom integrations',
      ],
      'recommended': false,
    },
  ];

  Future<void> _startTrial() async {
    setState(() => _isLoading = true);

    try {
      // TODO: Create subscription in Razorpay
      // For now, just go to dashboard
      await Future.delayed(const Duration(seconds: 1));
      
      if (mounted) {
        context.go('/dashboard');
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: ${e.toString()}')),
        );
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: AppTheme.textPrimary),
          onPressed: () => context.pop(),
        ),
      ),
      body: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Choose a Plan',
                    style: AppTheme.headlineLarge,
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Start with 14-day free trial on any plan',
                    style: AppTheme.bodyLarge,
                  ),
                ],
              ),
            ),
            
            const SizedBox(height: 24),
            
            // Plans
            Expanded(
              child: ListView.builder(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                itemCount: _plans.length,
                itemBuilder: (context, index) {
                  final plan = _plans[index];
                  final isSelected = _selectedPlan == plan['id'];
                  final isRecommended = plan['recommended'] as bool;
                  
                  return Padding(
                    padding: const EdgeInsets.only(bottom: 16),
                    child: InkWell(
                      onTap: () {
                        setState(() => _selectedPlan = plan['id']);
                      },
                      borderRadius: BorderRadius.circular(20),
                      child: Container(
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          gradient: isSelected
                              ? LinearGradient(
                                  colors: [
                                    AppTheme.primary.withOpacity(0.2),
                                    AppTheme.primary.withOpacity(0.1),
                                  ],
                                )
                              : null,
                          color: isSelected ? null : AppTheme.surfaceLight,
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(
                            color: isSelected ? AppTheme.primary : AppTheme.border,
                            width: isSelected ? 2 : 1,
                          ),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(plan['name'], style: AppTheme.headlineSmall),
                                if (isRecommended)
                                  Container(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 12,
                                      vertical: 4,
                                    ),
                                    decoration: BoxDecoration(
                                      color: AppTheme.primary,
                                      borderRadius: BorderRadius.circular(20),
                                    ),
                                    child: Text(
                                      'POPULAR',
                                      style: AppTheme.bodySmall.copyWith(
                                        color: Colors.white,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                  ),
                              ],
                            ),
                            const SizedBox(height: 8),
                            Row(
                              crossAxisAlignment: CrossAxisAlignment.end,
                              children: [
                                Text(
                                  plan['price'],
                                  style: AppTheme.headlineLarge.copyWith(
                                    color: AppTheme.primary,
                                  ),
                                ),
                                Text(plan['period'], style: AppTheme.bodyMedium),
                              ],
                            ),
                            const SizedBox(height: 16),
                            ...List<Widget>.from(
                              (plan['features'] as List).map(
                                (feature) => Padding(
                                  padding: const EdgeInsets.symmetric(vertical: 4),
                                  child: Row(
                                    children: [
                                      Icon(
                                        Icons.check_circle,
                                        color: AppTheme.success,
                                        size: 18,
                                      ),
                                      const SizedBox(width: 8),
                                      Text(feature, style: AppTheme.bodyMedium),
                                    ],
                                  ),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),
            
            // Start trial button
            Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                children: [
                  SizedBox(
                    width: double.infinity,
                    height: 56,
                    child: ElevatedButton(
                      onPressed: _isLoading ? null : _startTrial,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppTheme.primary,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(16),
                        ),
                      ),
                      child: _isLoading
                          ? const SizedBox(
                              width: 24,
                              height: 24,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: Colors.white,
                              ),
                            )
                          : Text(
                              'Start 14-Day Free Trial',
                              style: AppTheme.labelLarge.copyWith(
                                color: Colors.white,
                                fontSize: 16,
                              ),
                            ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    'No credit card required • Cancel anytime',
                    style: AppTheme.bodySmall,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
