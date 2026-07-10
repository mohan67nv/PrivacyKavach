import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/app_theme.dart';
import '../../shared/widgets/modern_card.dart';
import '../providers/vault_provider.dart';

/// Secondary vault browsing route: groups every vaulted document by type
/// (Aadhaar, PAN, Bank Statement, ...) with a section per category, rather
/// than the primary Vault tab's flat list + tab filter. Reuses the same
/// real data source (vaultDocumentsProvider) as the primary tab -- this
/// was a literal `Text('Vault Explorer Screen Stub')` before.
class VaultExplorerScreen extends ConsumerStatefulWidget {
  const VaultExplorerScreen({super.key});

  @override
  ConsumerState<VaultExplorerScreen> createState() => _VaultExplorerScreenState();
}

class _VaultExplorerScreenState extends ConsumerState<VaultExplorerScreen> {
  String _searchQuery = '';

  static const _typeLabels = {
    'aadhaar': 'Aadhaar Cards',
    'pan': 'PAN Cards',
    'passport': 'Passports',
    'voter_id': 'Voter ID',
    'driving_license': 'Driving Licenses',
    'bank_statement': 'Bank Statements',
    'medical_report': 'Medical Reports',
    'phone_number': 'Phone Numbers',
    'email_address': 'Email Addresses',
    'address_proof': 'Address Proofs',
    'bulk_pii_list': 'Bulk PII Lists',
  };

  static const _typeIcons = {
    'aadhaar': Icons.badge_outlined,
    'pan': Icons.credit_card_outlined,
    'passport': Icons.flight_takeoff_outlined,
    'voter_id': Icons.how_to_vote_outlined,
    'driving_license': Icons.directions_car_outlined,
    'bank_statement': Icons.account_balance_outlined,
    'medical_report': Icons.medical_information_outlined,
    'phone_number': Icons.phone_outlined,
    'email_address': Icons.email_outlined,
    'address_proof': Icons.home_outlined,
    'bulk_pii_list': Icons.list_alt_outlined,
  };

  String _labelFor(String type) => _typeLabels[type] ?? 'Other Documents';
  IconData _iconFor(String type) => _typeIcons[type] ?? Icons.insert_drive_file_outlined;

  @override
  Widget build(BuildContext context) {
    final docsAsync = ref.watch(vaultDocumentsProvider);

    return Scaffold(
      backgroundColor: AppTheme.backgroundColor(context),
      appBar: AppBar(
        title: const Text('Vault Explorer'),
      ),
      body: docsAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, _) => Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Text('Failed to load vault: $err', textAlign: TextAlign.center),
          ),
        ),
        data: (docs) {
          final filtered = _searchQuery.isEmpty
              ? docs
              : docs.where((d) {
                  final name = (d['original_filename'] as String? ?? '').toLowerCase();
                  final type = (d['document_type'] as String? ?? '').toLowerCase();
                  final q = _searchQuery.toLowerCase();
                  return name.contains(q) || type.contains(q);
                }).toList();

          final grouped = <String, List<Map<String, dynamic>>>{};
          for (final doc in filtered) {
            final type = (doc['document_type'] as String?) ?? 'other';
            grouped.putIfAbsent(type, () => []).add(doc);
          }
          final sortedTypes = grouped.keys.toList()
            ..sort((a, b) => _labelFor(a).compareTo(_labelFor(b)));

          return Column(
            children: [
              Padding(
                padding: const EdgeInsets.all(16),
                child: TextField(
                  decoration: InputDecoration(
                    hintText: 'Search by file name or type...',
                    prefixIcon: const Icon(Icons.search),
                    filled: true,
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: BorderSide.none,
                    ),
                  ),
                  onChanged: (v) => setState(() => _searchQuery = v),
                ),
              ),
              Expanded(
                child: filtered.isEmpty
                    ? Center(
                        child: Text(
                          docs.isEmpty ? 'Nothing in your vault yet.' : 'No documents match your search.',
                          style: AppTheme.bodyMd.copyWith(color: AppTheme.secondaryTextColor(context)),
                        ),
                      )
                    : ListView.builder(
                        padding: const EdgeInsets.symmetric(horizontal: 16),
                        itemCount: sortedTypes.length,
                        itemBuilder: (context, sectionIndex) {
                          final type = sortedTypes[sectionIndex];
                          final items = grouped[type]!;
                          return Padding(
                            padding: const EdgeInsets.only(bottom: 16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Padding(
                                  padding: const EdgeInsets.symmetric(vertical: 8),
                                  child: Row(
                                    children: [
                                      Icon(_iconFor(type), size: 18, color: AppTheme.accent),
                                      const SizedBox(width: 8),
                                      Text(
                                        '${_labelFor(type)} (${items.length})',
                                        style: AppTheme.bodyMd.copyWith(fontWeight: FontWeight.bold),
                                      ),
                                    ],
                                  ),
                                ),
                                ...items.map((doc) => Padding(
                                      padding: const EdgeInsets.only(bottom: 8),
                                      child: ModernCard(
                                        onTap: () => context.push('/vault/detail/${doc['id']}', extra: doc),
                                        child: Row(
                                          children: [
                                            Expanded(
                                              child: Column(
                                                crossAxisAlignment: CrossAxisAlignment.start,
                                                children: [
                                                  Text(
                                                    doc['original_filename'] as String? ?? 'Untitled document',
                                                    style: AppTheme.bodyMd.copyWith(fontWeight: FontWeight.w600),
                                                    overflow: TextOverflow.ellipsis,
                                                  ),
                                                  const SizedBox(height: 4),
                                                  Text(
                                                    doc['consent_status'] == 'granted'
                                                        ? 'Consent granted'
                                                        : 'Consent pending',
                                                    style: AppTheme.bodySm.copyWith(
                                                      color: doc['consent_status'] == 'granted'
                                                          ? AppTheme.success
                                                          : AppTheme.warning,
                                                    ),
                                                  ),
                                                ],
                                              ),
                                            ),
                                            const Icon(Icons.chevron_right),
                                          ],
                                        ),
                                      ),
                                    )),
                              ],
                            ),
                          );
                        },
                      ),
              ),
            ],
          );
        },
      ),
    );
  }
}
