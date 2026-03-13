import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/app_theme.dart';

/// GSTIN verification screen for business registration
class GstinVerificationScreen extends ConsumerStatefulWidget {
  const GstinVerificationScreen({super.key});

  @override
  ConsumerState<GstinVerificationScreen> createState() => _GstinVerificationScreenState();
}

class _GstinVerificationScreenState extends ConsumerState<GstinVerificationScreen> {
  final _gstinController = TextEditingController();
  final _businessNameController = TextEditingController();
  final _formKey = GlobalKey<FormState>();
  bool _isLoading = false;
  bool _skipGstin = false;

  @override
  void dispose() {
    _gstinController.dispose();
    _businessNameController.dispose();
    super.dispose();
  }

  String? _validateGSTIN(String? value) {
    if (_skipGstin) return null;
    if (value == null || value.isEmpty) {
      return 'Please enter GSTIN';
    }
    // GSTIN format: 2 digits state code + PAN + 1 alphanumeric + Z + 1 alphanumeric
    final gstinRegex = RegExp(r'^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$');
    if (!gstinRegex.hasMatch(value.toUpperCase())) {
      return 'Invalid GSTIN format';
    }
    return null;
  }

  Future<void> _continue() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isLoading = true);

    try {
      // TODO: Verify GSTIN with government API
      // For now, just proceed to onboarding
      if (mounted) {
        context.go('/onboarding');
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
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Title
                const Text(
                  'Business Details',
                  style: AppTheme.headlineLarge,
                ),
                const SizedBox(height: 8),
                const Text(
                  'Enter your business GSTIN for compliance benefits',
                  style: AppTheme.bodyLarge,
                ),
                
                const SizedBox(height: 32),
                
                // GSTIN input
                if (!_skipGstin) ...[
                  Text(
                    'GSTIN (Optional)',
                    style: AppTheme.labelLarge.copyWith(color: AppTheme.textSecondary),
                  ),
                  const SizedBox(height: 8),
                  TextFormField(
                    controller: _gstinController,
                    textCapitalization: TextCapitalization.characters,
                    style: AppTheme.titleLarge,
                    inputFormatters: [
                      FilteringTextInputFormatter.allow(RegExp(r'[A-Za-z0-9]')),
                      LengthLimitingTextInputFormatter(15),
                      UpperCaseTextFormatter(),
                    ],
                    decoration: const InputDecoration(
                      hintText: 'e.g., 29ABCDE1234F1Z5',
                    ),
                    validator: _validateGSTIN,
                  ),
                  
                  const SizedBox(height: 16),
                  
                  // Benefits of GSTIN
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                     border: Border.all(color: Colors.white.withValues(alpha: 0.5)),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: const Row(
                      children: [
                        Icon(Icons.info_outline, color: AppTheme.primary, size: 24),
                        SizedBox(width: 12),
                        Expanded(
                          child: Text(
                            'GSTIN helps us auto-fill your business details and provides compliance certificates.',
                            style: TextStyle(
                              color: AppTheme.primary,
                              fontSize: 12,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                  
                  const SizedBox(height: 16),
                  
                  // Skip GSTIN option
                  TextButton(
                    onPressed: () {
                      setState(() => _skipGstin = true);
                    },
                    child: Text(
                      'I don\'t have GSTIN',
                      style: AppTheme.labelLarge.copyWith(
                        color: AppTheme.textSecondary,
                      ),
                    ),
                  ),
                ],
                
                const SizedBox(height: 24),
                
                // Business name
                const Text(
                  'Business Name',
                  style: AppTheme.labelLarge,
                ),
                const SizedBox(height: 8),
                TextFormField(
                  controller: _businessNameController,
                  style: AppTheme.titleLarge,
                  decoration: const InputDecoration(
                    hintText: 'Your business name',
                  ),
                  validator: (value) {
                    if (value == null || value.isEmpty) {
                      return 'Please enter business name';
                    }
                    return null;
                  },
                ),
                
                const SizedBox(height: 48),
                
                // Continue button
                SizedBox(
                  width: double.infinity,
                  height: 56,
                  child: ElevatedButton(
                    onPressed: _isLoading ? null : _continue,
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
                        : const Text(
                            'Continue',
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 16,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Text formatter to convert to uppercase
class UpperCaseTextFormatter extends TextInputFormatter {
  @override
  TextEditingValue formatEditUpdate(
    TextEditingValue oldValue,
    TextEditingValue newValue,
  ) {
    return TextEditingValue(
      text: newValue.text.toUpperCase(),
      selection: newValue.selection,
    );
  }
}
