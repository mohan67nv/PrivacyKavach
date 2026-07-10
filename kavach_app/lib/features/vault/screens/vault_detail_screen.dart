import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/app_theme.dart';
import '../../shared/widgets/modern_card.dart';
import '../../../core/security/security_controller.dart';
import '../../secure_share/secure_share_screen.dart';

class VaultDetailScreen extends ConsumerStatefulWidget {
  final Map<String, dynamic> document;

  const VaultDetailScreen({super.key, required this.document});

  @override
  ConsumerState<VaultDetailScreen> createState() => _VaultDetailScreenState();
}

class _VaultDetailScreenState extends ConsumerState<VaultDetailScreen> with SecureScreenMixin {
  bool _isMinor = false;
  final _guardianPhoneController = TextEditingController();

  @override
  void dispose() {
    _guardianPhoneController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final document = widget.document;
    final typeStr = (document['document_type'] as String?)?.toUpperCase() ?? 'UNKNOWN';
    // pii_inventory has no 'consent_granted' boolean column -- the real
    // column is consent_status. This previously always read null != true
    // (always true), so this screen always showed "Consent Granted: No"
    // regardless of the document's actual status.
    final isPending = document['consent_status'] != 'granted';
    final dateStr = document['created_at'] != null 
        ? DateTime.parse(document['created_at']).toLocal().toString()
        : 'Unknown Date';
        
    final confidence = document['ai_confidence_score'] != null 
        ? ((document['ai_confidence_score'] as num) * 100).toStringAsFixed(1)
        : 'N/A';

    return Scaffold(
      appBar: AppBar(
        title: const Text('Document Metadata'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Warning Banner for Staff
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppTheme.warning.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: AppTheme.warning.withValues(alpha: 0.3)),
              ),
              child: const Row(
                children: [
                  Icon(Icons.shield_outlined, color: AppTheme.warning),
                  SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      'Access Restricted: Viewing raw document data requires an active consent request or Enterprise Owner permissions.',
                      style: TextStyle(color: AppTheme.warning, fontWeight: FontWeight.w600),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),
            
            ModernCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Document Information', style: AppTheme.h2),
                  const SizedBox(height: 16),
                  _buildMetaRow('Document ID', document['id'] ?? 'N/A'),
                  _buildMetaRow('Type', typeStr),
                  _buildMetaRow('Detected On', dateStr),
                  _buildMetaRow('AI Confidence', '$confidence%'),
                  _buildMetaRow('File Name', document['original_filename'] ?? 'encrypted_blob.enc'),
                  _buildMetaRow('Vault Storage Key', document['s3_key'] ?? 'N/A'),
                ],
              ),
            ),
            const SizedBox(height: 16),
            
            ModernCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Consent Status', style: AppTheme.h2),
                  const SizedBox(height: 16),
                  _buildMetaRow('Consent Granted', isPending ? 'No' : 'Yes'),
                  if (!isPending) ...[
                    _buildMetaRow('Purpose', document['consent_purpose'] ?? 'N/A'),
                    _buildMetaRow('Valid Until', document['expires_at'] ?? 'N/A'),
                  ],
                ],
              ),
            ),
            const SizedBox(height: 16),

            // DPDP §17: Minor/Guardian consent (always visible — tenant knows if applicable)
            ModernCard(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const Icon(Icons.child_care_rounded, size: 18, color: AppTheme.warning),
                        const SizedBox(width: 8),
                        Text('Minor Data (DPDP §17)',
                          style: AppTheme.bodyMd.copyWith(
                            fontWeight: FontWeight.bold,
                            color: AppTheme.primaryTextColor(context),
                          )),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text('If this data belongs to someone under 18, guardian consent is required.',
                      style: AppTheme.bodySm.copyWith(color: AppTheme.secondaryTextColor(context))),
                    const SizedBox(height: 12),
                    SwitchListTile(
                      contentPadding: EdgeInsets.zero,
                      title: Text('Data belongs to a minor',
                        style: AppTheme.bodyMd.copyWith(color: AppTheme.primaryTextColor(context))),
                      value: _isMinor,
                      onChanged: (v) => setState(() => _isMinor = v),
                      activeThumbColor: AppTheme.warning,
                    ),
                    if (_isMinor) ...[
                      const SizedBox(height: 8),
                      TextField(
                        controller: _guardianPhoneController,
                        keyboardType: TextInputType.phone,
                        style: TextStyle(color: AppTheme.primaryTextColor(context)),
                        decoration: InputDecoration(
                          labelText: 'Guardian / Parent Phone',
                          hintText: '+91 XXXXX XXXXX',
                          prefixIcon: const Icon(Icons.phone_rounded),
                          helperText: 'WhatsApp consent will be sent to this number',
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ),
            
            // View Document button
            ElevatedButton.icon(
              onPressed: document['id'] == null
                  ? null
                  : () => context.push('/vault/view/${document['id']}'),
              icon: const Icon(Icons.visibility_rounded, color: Colors.white),
              label: const Text('View Document', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
              style: ElevatedButton.styleFrom(
                backgroundColor: AppTheme.primary,
                padding: const EdgeInsets.symmetric(vertical: 16),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
            ),
            const SizedBox(height: 12),

            // Share Securely button
            ElevatedButton.icon(
              onPressed: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (_) => SecureShareScreen(document: widget.document),
                  ),
                );
              },
              icon: const Icon(Icons.link_rounded, color: Colors.white),
              label: const Text('Share Securely 🔗', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
              style: ElevatedButton.styleFrom(
                backgroundColor: AppTheme.accent,
                padding: const EdgeInsets.symmetric(vertical: 16),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
            ),
            const SizedBox(height: 12),

            ElevatedButton.icon(
              onPressed: () {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Access request sent to owner.')),
                );
              },
              icon: const Icon(Icons.key),
              label: const Text('Request Access to Raw Data'),
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
            ),
            const SizedBox(height: 16),
            
            if (!isPending)
              OutlinedButton.icon(
                onPressed: () {
                  // TODO: Implement revocation logic
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Consent revoked.')),
                  );
                  context.pop();
                },
                icon: const Icon(Icons.cancel_outlined, color: Colors.red),
                label: const Text('Revoke Consent', style: TextStyle(color: Colors.red)),
                style: OutlinedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  side: const BorderSide(color: Colors.red),
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildMetaRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12.0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 120,
            child: Text(
              label,
              style: const TextStyle(fontWeight: FontWeight.w600, color: Colors.black54),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: const TextStyle(fontWeight: FontWeight.w500),
            ),
          ),
        ],
      ),
    );
  }
}
