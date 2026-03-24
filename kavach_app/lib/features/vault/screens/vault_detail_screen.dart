import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/app_theme.dart';
import '../../shared/widgets/modern_card.dart';
import '../../../core/security/security_controller.dart';

class VaultDetailScreen extends ConsumerStatefulWidget {
  final Map<String, dynamic> document;

  const VaultDetailScreen({super.key, required this.document});

  @override
  ConsumerState<VaultDetailScreen> createState() => _VaultDetailScreenState();
}

class _VaultDetailScreenState extends ConsumerState<VaultDetailScreen> with SecureScreenMixin {
  @override
  Widget build(BuildContext context) {
    final document = widget.document;
    final typeStr = (document['document_type'] as String?)?.toUpperCase() ?? 'UNKNOWN';
    final isPending = document['consent_granted'] != true;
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
                color: AppTheme.warning.withOpacity(0.1),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: AppTheme.warning.withOpacity(0.3)),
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
                  _buildMetaRow('File Name', document['file_name'] ?? 'encrypted_blob.enc'),
                  _buildMetaRow('File Path (Original)', document['file_path'] ?? 'N/A'),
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
            const SizedBox(height: 32),
            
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
