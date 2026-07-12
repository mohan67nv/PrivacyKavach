import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../core/theme/app_theme.dart';
import '../shared/widgets/modern_card.dart';

class SecureShareScreen extends ConsumerStatefulWidget {
  final Map<String, dynamic> document;

  const SecureShareScreen({super.key, required this.document});

  @override
  ConsumerState<SecureShareScreen> createState() => _SecureShareScreenState();
}

class _SecureShareScreenState extends ConsumerState<SecureShareScreen> {
  final _phoneController = TextEditingController();
  String _expiry = '24h';
  int _maxViews = 1;
  bool _requiresOtp = true;
  bool _isLoading = false;
  String? _generatedLink;
  String? _whatsappMessage;

  final Map<String, String> _expiryLabels = {
    '1h': '1 Hour',
    '6h': '6 Hours',
    '24h': '24 Hours',
    '7d': '7 Days',
  };

  @override
  void dispose() {
    _phoneController.dispose();
    super.dispose();
  }

  Future<void> _generateLink() async {
    if (_phoneController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a recipient phone number')),
      );
      return;
    }

    setState(() => _isLoading = true);

    try {
      final response = await Supabase.instance.client.functions.invoke(
        'create-secure-link',
        method: HttpMethod.post,
        body: {
          'pii_inventory_id': widget.document['id'],
          'recipient_phone': _phoneController.text.trim(),
          'expiry': _expiry,
          'max_views': _maxViews,
          'requires_otp': _requiresOtp,
        },
      );

      if (response.status == 200) {
        setState(() {
          _generatedLink = response.data['link_url'] as String;
          _whatsappMessage = response.data['whatsapp_message'] as String;
        });
      } else {
        throw Exception(response.data['error'] ?? 'Failed to generate link');
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: $e')),
        );
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Future<void> _copyLink() async {
    if (_generatedLink == null) return;
    await Clipboard.setData(ClipboardData(text: _generatedLink!));
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Link copied to clipboard!')),
      );
    }
  }

  Future<void> _shareOnWhatsApp() async {
    if (_whatsappMessage == null) return;
    final encoded = Uri.encodeComponent(_whatsappMessage!);
    final waUrl = Uri.parse('https://wa.me/?text=$encoded');
    if (await canLaunchUrl(waUrl)) {
      await launchUrl(waUrl, mode: LaunchMode.externalApplication);
    }
  }

  @override
  Widget build(BuildContext context) {
    final docType = (widget.document['document_type'] as String? ?? 'Document').toUpperCase();

    return Scaffold(
      backgroundColor: AppTheme.backgroundColor(context),
      appBar: AppBar(
        title: const Text('Share Securely'),
        centerTitle: true,
        elevation: 0,
        backgroundColor: Colors.transparent,
        leading: IconButton(
          icon: const Icon(Icons.close),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Document info banner
            ModernCard(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Row(
                  children: [
                    Container(
                      width: 48, height: 48,
                      decoration: BoxDecoration(
                        color: AppTheme.accent.withValues(alpha: 0.12),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: const Icon(Icons.lock_rounded, color: AppTheme.accent, size: 24),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(docType, style: AppTheme.bodyMd.copyWith(
                            fontWeight: FontWeight.w700,
                            color: AppTheme.primaryTextColor(context),
                          )),
                          Text('Secure link supports audited DPDP workflows',
                            style: AppTheme.bodySm.copyWith(color: AppTheme.secondaryTextColor(context)),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),

            const SizedBox(height: 24),

            if (_generatedLink == null) ...[
              // Form
              Text('Recipient Phone', style: AppTheme.label.copyWith(color: AppTheme.secondaryTextColor(context))),
              const SizedBox(height: 8),
              TextField(
                controller: _phoneController,
                keyboardType: TextInputType.phone,
                style: TextStyle(color: AppTheme.primaryTextColor(context)),
                decoration: InputDecoration(
                  hintText: '+91 XXXXX XXXXX',
                  hintStyle: TextStyle(color: AppTheme.secondaryTextColor(context)),
                  prefixIcon: const Icon(Icons.phone_rounded, color: AppTheme.accent),
                  filled: true,
                  fillColor: AppTheme.surfaceColor(context),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: BorderSide(color: AppTheme.borderColor(context)),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: BorderSide(color: AppTheme.borderColor(context)),
                  ),
                ),
              ),

              const SizedBox(height: 24),

              // Expiry picker
              Text('Link Expiry', style: AppTheme.label.copyWith(color: AppTheme.secondaryTextColor(context))),
              const SizedBox(height: 8),
              Row(
                children: _expiryLabels.entries.map((e) {
                  final isSelected = _expiry == e.key;
                  return Expanded(
                    child: Padding(
                      padding: const EdgeInsets.only(right: 8),
                      child: GestureDetector(
                        onTap: () => setState(() => _expiry = e.key),
                        child: Container(
                          padding: const EdgeInsets.symmetric(vertical: 10),
                          decoration: BoxDecoration(
                            color: isSelected ? AppTheme.accent.withValues(alpha: 0.12) : AppTheme.surfaceColor(context),
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(color: isSelected ? AppTheme.accent : AppTheme.borderColor(context)),
                          ),
                          child: Column(
                            children: [
                              Icon(Icons.timer_outlined, size: 18,
                                color: isSelected ? AppTheme.accent : AppTheme.secondaryTextColor(context)),
                              const SizedBox(height: 4),
                              Text(e.value, style: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w600,
                                color: isSelected ? AppTheme.accent : AppTheme.secondaryTextColor(context),
                              )),
                            ],
                          ),
                        ),
                      ),
                    ),
                  );
                }).toList(),
              ),

              const SizedBox(height: 24),

              // Max views
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('Max Views', style: AppTheme.label.copyWith(color: AppTheme.secondaryTextColor(context))),
                  Row(
                    children: [
                      for (final v in [1, 3, 5])
                        Padding(
                          padding: const EdgeInsets.only(left: 8),
                          child: GestureDetector(
                            onTap: () => setState(() => _maxViews = v),
                            child: Container(
                              width: 42, height: 36,
                              decoration: BoxDecoration(
                                color: _maxViews == v ? AppTheme.accent.withValues(alpha: 0.12) : AppTheme.surfaceColor(context),
                                borderRadius: BorderRadius.circular(8),
                                border: Border.all(color: _maxViews == v ? AppTheme.accent : AppTheme.borderColor(context)),
                              ),
                              alignment: Alignment.center,
                              child: Text('$v', style: TextStyle(
                                fontWeight: FontWeight.bold,
                                color: _maxViews == v ? AppTheme.accent : AppTheme.secondaryTextColor(context),
                              )),
                            ),
                          ),
                        ),
                    ],
                  ),
                ],
              ),

              const SizedBox(height: 20),

              // OTP toggle
              ModernCard(
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                  child: SwitchListTile(
                    contentPadding: EdgeInsets.zero,
                    title: Text('Require OTP Verification',
                      style: AppTheme.bodyMd.copyWith(
                        color: AppTheme.primaryTextColor(context),
                        fontWeight: FontWeight.w600,
                      )),
                    subtitle: Text('Recipient must verify their phone before viewing',
                      style: AppTheme.bodySm.copyWith(color: AppTheme.secondaryTextColor(context))),
                    value: _requiresOtp,
                    onChanged: (v) => setState(() => _requiresOtp = v),
                    activeThumbColor: AppTheme.accent,
                    secondary: const Icon(Icons.security_rounded, color: AppTheme.accent),
                  ),
                ),
              ),

              const SizedBox(height: 32),

              SizedBox(
                width: double.infinity,
                child: ElevatedButton.icon(
                  icon: _isLoading
                    ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                    : const Icon(Icons.link_rounded, color: Colors.white),
                  label: Text(_isLoading ? 'Generating...' : 'Generate Secure Link',
                    style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppTheme.accent,
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  ),
                  onPressed: _isLoading ? null : _generateLink,
                ),
              ),
            ] else ...[
              // Generated link display
              ModernCard(
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: AppTheme.accent.withValues(alpha: 0.08),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Row(
                          children: [
                            const Icon(Icons.link_rounded, color: AppTheme.accent, size: 20),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Text(
                                _generatedLink!,
                                style: TextStyle(
                                  fontFamily: 'monospace',
                                  fontSize: 13,
                                  color: AppTheme.primaryTextColor(context),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),
                      Row(
                        children: [
                          Expanded(
                            child: OutlinedButton.icon(
                              icon: const Icon(Icons.copy_rounded, size: 18),
                              label: const Text('Copy'),
                              onPressed: _copyLink,
                              style: OutlinedButton.styleFrom(
                                foregroundColor: AppTheme.accent,
                                side: const BorderSide(color: AppTheme.accent),
                                padding: const EdgeInsets.symmetric(vertical: 12),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                              ),
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: ElevatedButton.icon(
                              icon: const Icon(Icons.chat_rounded, color: Colors.white, size: 18),
                              label: const Text('WhatsApp', style: TextStyle(color: Colors.white)),
                              onPressed: _shareOnWhatsApp,
                              style: ElevatedButton.styleFrom(
                                backgroundColor: const Color(0xFF25D366),
                                padding: const EdgeInsets.symmetric(vertical: 12),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),

              const SizedBox(height: 16),

              // Security tags
              Wrap(
                spacing: 8, runSpacing: 8,
                children: [
                  _buildSecurityTag('⏰ Expires: $_expiry'),
                  _buildSecurityTag('👁 Max $_maxViews view${_maxViews > 1 ? 's' : ''}'),
                  if (_requiresOtp) _buildSecurityTag('🔒 OTP Protected'),
                  _buildSecurityTag('✅ Audited sharing workflow'),
                ],
              ),

              const SizedBox(height: 24),

              TextButton(
                onPressed: () => setState(() { _generatedLink = null; _whatsappMessage = null; }),
                child: const Text('Generate Another Link'),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildSecurityTag(String label) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: AppTheme.accent.withValues(alpha: 0.08),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: AppTheme.accent.withValues(alpha: 0.25)),
      ),
      child: Text(label, style: const TextStyle(fontSize: 12, color: AppTheme.accent, fontWeight: FontWeight.w600)),
    );
  }
}
