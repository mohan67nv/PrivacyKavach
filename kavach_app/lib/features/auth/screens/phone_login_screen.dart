import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/grid_background.dart';

/// Phone login screen - Enterprise-grade Supabase-inspired design
class PhoneLoginScreen extends ConsumerStatefulWidget {
  const PhoneLoginScreen({super.key});

  @override
  ConsumerState<PhoneLoginScreen> createState() => _PhoneLoginScreenState();
}

class _PhoneLoginScreenState extends ConsumerState<PhoneLoginScreen> {
  final _phoneController = TextEditingController();
  final _formKey = GlobalKey<FormState>();
  bool _isLoading = false;

  @override
  void dispose() {
    _phoneController.dispose();
    super.dispose();
  }

  Future<void> _sendOTP() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isLoading = true);

    try {
      await Future.delayed(const Duration(milliseconds: 500));
      if (mounted) {
        context.pushNamed('verify', queryParameters: {
          'phone': _phoneController.text.trim(),
        });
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
      body: GridBackground(
        child: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.symmetric(horizontal: 24),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 400),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    // Brand Header
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: AppTheme.accent.withValues(alpha: 0.1),
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(
                        Icons.shield_rounded,
                        size: 48,
                        color: AppTheme.accent,
                      ),
                    ),
                    const SizedBox(height: 24),
                    Text(
                      'Privacy Kavach',
                      style: AppTheme.h1.copyWith(
                        fontSize: 28,
                        color: AppTheme.primaryTextColor(context),
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'Secure Enterprise Access',
                      style: AppTheme.bodyMd.copyWith(
                        color: AppTheme.secondaryTextColor(context),
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                    
                    const SizedBox(height: 48),

                    // Login Card
                    Container(
                      padding: const EdgeInsets.all(32),
                      decoration: BoxDecoration(
                        color: AppTheme.surfaceColor(context),
                        borderRadius: BorderRadius.circular(24),
                        border: Border.all(color: AppTheme.borderColor(context)),
                        boxShadow: AppTheme.shadowMd,
                      ),
                      child: Form(
                        key: _formKey,
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Sign In',
                              style: AppTheme.h2.copyWith(
                                color: AppTheme.primaryTextColor(context),
                              ),
                            ),
                            const SizedBox(height: 24),
                            
                            // Phone Input
                            Text(
                              'Phone Number',
                              style: AppTheme.label.copyWith(
                                color: AppTheme.primaryTextColor(context),
                              ),
                            ),
                            const SizedBox(height: 8),
                            TextFormField(
                              controller: _phoneController,
                              keyboardType: TextInputType.phone,
                              style: TextStyle(
                                fontSize: 16,
                                color: AppTheme.primaryTextColor(context),
                                fontWeight: FontWeight.w500,
                              ),
                              inputFormatters: [
                                FilteringTextInputFormatter.digitsOnly,
                                LengthLimitingTextInputFormatter(10),
                              ],
                              decoration: InputDecoration(
                                hintText: 'Enter mobile number',
                                prefixIcon: Padding(
                                  padding: const EdgeInsets.only(left: 14, right: 10),
                                  child: Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      const Text('🇮🇳', style: TextStyle(fontSize: 18)),
                                      const SizedBox(width: 8),
                                      Text(
                                        '+91',
                                        style: TextStyle(
                                          fontSize: 16,
                                          color: AppTheme.primaryTextColor(context),
                                          fontWeight: FontWeight.w600,
                                        ),
                                      ),
                                      const SizedBox(width: 10),
                                      Container(
                                        width: 1,
                                        height: 20,
                                        color: AppTheme.borderColor(context),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                              validator: (value) {
                                if (value == null || value.isEmpty) {
                                  return 'Required';
                                }
                                if (value.length != 10) {
                                  return 'Enter 10 digits';
                                }
                                return null;
                              },
                            ),

                            const SizedBox(height: 24),

                            // Main Action
                            SizedBox(
                              width: double.infinity,
                              height: 48,
                              child: ElevatedButton(
                                onPressed: _isLoading ? null : _sendOTP,
                                style: ElevatedButton.styleFrom(
                                  backgroundColor: AppTheme.accent,
                                  foregroundColor: Colors.white,
                                  elevation: 4,
                                  shadowColor: AppTheme.accent.withValues(alpha: 0.4),
                                ),
                                child: _isLoading
                                    ? const SizedBox(
                                        width: 20,
                                        height: 20,
                                        child: CircularProgressIndicator(
                                          strokeWidth: 2,
                                          color: Colors.white,
                                        ),
                                      )
                                    : const Text(
                                        'Send OTP',
                                        style: TextStyle(
                                          fontSize: 16,
                                          fontWeight: FontWeight.w600,
                                          letterSpacing: 0.5,
                                        ),
                                      ),
                              ),
                            ),
                            
                            // Dev Bypass -- kDebugMode-gated. This was
                            // previously rendered unconditionally in
                            // every build, including release: anyone
                            // running the real app could skip
                            // authentication entirely and land on
                            // /dashboard. Found and fixed while writing
                            // this screen's widget test (Sprint 10
                            // Story 4).
                            if (kDebugMode) ...[
                              const SizedBox(height: 16),
                              Center(
                                child: TextButton(
                                  onPressed: () => context.go('/dashboard'),
                                  style: TextButton.styleFrom(
                                    foregroundColor: AppTheme.secondaryTextColor(context),
                                  ),
                                  child: const Text(
                                    'Developer Bypass',
                                    style: TextStyle(fontSize: 12),
                                  ),
                                ),
                              ),
                            ],
                          ],
                        ),
                      ),
                    ),

                    const SizedBox(height: 48),

                    // Trust Badges
                    Wrap(
                      spacing: 24,
                      runSpacing: 12,
                      alignment: WrapAlignment.center,
                      children: [
                        _buildBadge(context, Icons.shield_outlined, 'DPDP Compliant'),
                        _buildBadge(context, Icons.lock_outline, 'End-to-End Encrypted'),
                        _buildBadge(context, Icons.cloud_queue, 'India Data Center'),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildBadge(BuildContext context, IconData icon, String text) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(
          icon,
          size: 20,
          color: AppTheme.secondaryTextColor(context).withValues(alpha: 0.5),
        ),
        const SizedBox(height: 6),
        Text(
          text,
          style: TextStyle(
            fontSize: 10,
            fontWeight: FontWeight.w500,
            color: AppTheme.secondaryTextColor(context).withValues(alpha: 0.7),
            letterSpacing: 0.3,
          ),
        ),
      ],
    );
  }
}
