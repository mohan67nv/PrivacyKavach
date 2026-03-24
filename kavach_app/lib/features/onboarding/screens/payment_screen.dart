import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:razorpay_flutter/razorpay_flutter.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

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
  late Razorpay _razorpay;

  @override
  void initState() {
    super.initState();
    _razorpay = Razorpay();
    _razorpay.on(Razorpay.EVENT_PAYMENT_SUCCESS, _handlePaymentSuccess);
    _razorpay.on(Razorpay.EVENT_PAYMENT_ERROR, _handlePaymentError);
    _razorpay.on(Razorpay.EVENT_EXTERNAL_WALLET, _handleExternalWallet);
  }

  @override
  void dispose() {
    _razorpay.clear();
    super.dispose();
  }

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
      // Step 1: Create a Razorpay order via our server-side Edge Function
      final response = await Supabase.instance.client.functions.invoke(
        'create-razorpay-order',
        method: HttpMethod.post,
        body: { 'plan': _selectedPlan },
      );

      if (response.status != 200) {
        throw Exception(response.data['error'] ?? 'Failed to create order');
      }

      final data = response.data as Map<String, dynamic>;

      // Step 2: Open Razorpay checkout
      final options = {
        'key': data['key_id'],
        'order_id': data['order_id'],
        'amount': data['amount'],
        'currency': data['currency'] ?? 'INR',
        'name': 'Privacy Kavach',
        'description': '${_selectedPlan.toUpperCase()} Plan - Monthly',
        'prefill': {
          'contact': '',
          'email': Supabase.instance.client.auth.currentUser?.email ?? '',
        },
        'theme': { 'color': '#2F8F83' },
        'external': { 'wallets': ['paytm', 'phonepe', 'googlepay'] },
      };
      _razorpay.open(options);
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: ${e.toString()}')),
        );
        setState(() => _isLoading = false);
      }
    }
    // Loading is cleared in success/error handlers
  }

  Future<void> _handlePaymentSuccess(PaymentSuccessResponse response) async {
    try {
      // Step 3: Verify payment signature server-side
      final verifyResponse = await Supabase.instance.client.functions.invoke(
        'verify-razorpay-payment',
        method: HttpMethod.post,
        body: {
          'razorpay_order_id': response.orderId,
          'razorpay_payment_id': response.paymentId,
          'razorpay_signature': response.signature,
          'plan': _selectedPlan,
        },
      );

      if (verifyResponse.status == 200) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('🎉 Subscription activated! Welcome to Kavach.')),
          );
          context.go('/dashboard');
        }
      } else {
        throw Exception(verifyResponse.data['error'] ?? 'Verification failed');
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Payment verification failed: $e')),
        );
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  void _handlePaymentError(PaymentFailureResponse response) {
    if (mounted) {
      setState(() => _isLoading = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Payment failed: ${response.message}')),
      );
    }
  }

  void _handleExternalWallet(ExternalWalletResponse response) {
    if (mounted) setState(() => _isLoading = false);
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
            const Padding(
              padding: EdgeInsets.symmetric(horizontal: 24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Choose a Plan',
                    style: AppTheme.headlineLarge,
                  ),
                  SizedBox(height: 8),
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
                              ? const LinearGradient(
                                  colors: [
                                    Color(0x336366F1),
                                    Color(0x1A6366F1),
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
                                      const Icon(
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
                  const Text(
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
