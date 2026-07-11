import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/app_theme.dart';
import '../../shared/widgets/modern_card.dart';
import '../providers/vault_provider.dart';
import '../../../core/security/security_controller.dart';

class VaultOverviewScreen extends ConsumerStatefulWidget {
  const VaultOverviewScreen({super.key});

  @override
  ConsumerState<VaultOverviewScreen> createState() => _VaultOverviewScreenState();
}

class _VaultOverviewScreenState extends ConsumerState<VaultOverviewScreen>
    with SingleTickerProviderStateMixin, SecureScreenMixin {
  late TabController _tabController;
  String _searchQuery = '';
  String _filterType = 'all';

  final List<Map<String, String>> _filterOptions = [
    {'id': 'all', 'label': 'All'},
    {'id': 'aadhaar', 'label': 'Aadhaar'},
    {'id': 'pan', 'label': 'PAN'},
    {'id': 'passport', 'label': 'Passport'},
    {'id': 'bank_statement', 'label': 'Bank'},
    {'id': 'other', 'label': 'Other'},
  ];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final docsAsync = ref.watch(vaultDocumentsProvider);
    final stats = ref.watch(vaultStatsProvider);
    final isShowingCachedData = ref.watch(vaultDocumentsIsCachedProvider);

    return Scaffold(
      backgroundColor: AppTheme.backgroundColor(context),
      body: SafeArea(
        child: Column(
          children: [
            if (isShowingCachedData)
              Container(
                width: double.infinity,
                margin: const EdgeInsets.fromLTRB(16, 8, 16, 0),
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                decoration: BoxDecoration(
                  color: Colors.amber.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: Colors.amber.withValues(alpha: 0.4)),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.cloud_off_rounded, size: 16, color: Colors.amber),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        "You're offline — showing your last saved vault listing.",
                        style: AppTheme.bodySm.copyWith(color: AppTheme.primaryTextColor(context)),
                      ),
                    ),
                  ],
                ),
              ),

            // Header
            Padding(
              padding: const EdgeInsets.all(16),
              child: SizedBox(
                width: double.infinity,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.center,
                  children: [
                    Stack(
                      alignment: Alignment.center,
                      children: [
                        Text('Your Vault', style: AppTheme.h1.copyWith(color: AppTheme.primaryTextColor(context))),
                        Positioned(
                          right: 0,
                          child: IconButton(
                            icon: Icon(Icons.grid_view_rounded, color: AppTheme.secondaryTextColor(context)),
                            tooltip: 'Browse by category',
                            onPressed: () => context.push('/vault'),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Text(
                      '${stats['total'] ?? 0} documents encrypted & secured',
                      style: AppTheme.bodyMd.copyWith(color: AppTheme.secondaryTextColor(context)),
                    ),
                  ],
                ),
              ),
            ),

            // Search bar
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: TextField(
                onChanged: (value) => setState(() => _searchQuery = value),
                style: TextStyle(color: AppTheme.primaryTextColor(context)),
                decoration: InputDecoration(
                  hintText: 'Search documents...',
                  hintStyle: TextStyle(color: AppTheme.secondaryTextColor(context)),
                  prefixIcon: Icon(Icons.search, color: AppTheme.secondaryTextColor(context)),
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
            ),

            const SizedBox(height: 16),

            // Filter chips
            SizedBox(
              height: 36,
              child: ListView.builder(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 16),
                itemCount: _filterOptions.length,
                itemBuilder: (context, index) {
                  final option = _filterOptions[index];
                  final isSelected = _filterType == option['id'];
                  
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: FilterChip(
                      label: Text('${option['label']!} (${stats[option['id']] ?? 0})'),
                      selected: isSelected,
                      onSelected: (selected) {
                        setState(() => _filterType = option['id']!);
                      },
                      selectedColor: AppTheme.accent.withValues(alpha: 0.1),
                      checkmarkColor: AppTheme.accent,
                      labelStyle: TextStyle(
                        color: isSelected ? AppTheme.accent : AppTheme.secondaryTextColor(context),
                        fontWeight: isSelected ? FontWeight.w600 : FontWeight.normal,
                      ),
                      backgroundColor: AppTheme.surfaceColor(context),
                      side: BorderSide(
                        color: isSelected ? AppTheme.accent : AppTheme.borderColor(context),
                      ),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
                    ),
                  );
                },
              ),
            ),

            const SizedBox(height: 16),

            // Tabs
            TabBar(
              controller: _tabController,
              indicatorColor: AppTheme.accent,
              labelColor: AppTheme.accent,
              unselectedLabelColor: AppTheme.secondaryTextColor(context),
              tabs: [
                Tab(text: 'All (${stats['total'] ?? 0})'),
                Tab(text: 'Pending (${stats['pending'] ?? 0})'),
                Tab(text: 'Consented (${stats['consented'] ?? 0})'),
              ],
            ),

            // Document list
            Expanded(
              child: docsAsync.when(
                data: (docs) {
                  return TabBarView(
                    controller: _tabController,
                    children: [
                      _buildDocumentList(docs, 'all'),
                      _buildDocumentList(docs, 'pending'),
                      _buildDocumentList(docs, 'consented'),
                    ],
                  );
                },
                loading: () => const Center(child: CircularProgressIndicator()),
                error: (e, st) => Center(child: Text('Error loading vault: $e')),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDocumentList(List<Map<String, dynamic>> allDocs, String statusFilter) {
    var filteredDocs = allDocs.where((doc) {
      // 1. Filter by Status
      final hasConsent = doc['consent_status'] == 'granted';
      if (statusFilter == 'pending' && hasConsent) return false;
      if (statusFilter == 'consented' && !hasConsent) return false;

      // 2. Filter by Type
      if (_filterType != 'all') {
        final docType = (doc['document_type'] as String?)?.toLowerCase() ?? 'other';
        if (!docType.contains(_filterType) && _filterType != 'other') return false;
      }

      // 3. Search text
      if (_searchQuery.isNotEmpty) {
        final query = _searchQuery.toLowerCase();
        final docType = (doc['document_type'] as String?)?.toLowerCase() ?? '';
        final id = (doc['id'] as String?)?.toLowerCase() ?? '';
        if (!docType.contains(query) && !id.contains(query)) return false;
      }

      return true;
    }).toList();

    if (filteredDocs.isEmpty) {
      return Center(
        child: Text('No documents found.', style: TextStyle(color: AppTheme.secondaryTextColor(context))),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: filteredDocs.length,
      itemBuilder: (context, index) {
        return _VaultDocumentCard(document: filteredDocs[index]);
      },
    );
  }
}

class _VaultDocumentCard extends StatelessWidget {
  final Map<String, dynamic> document;

  const _VaultDocumentCard({required this.document});

  String _getIcon(String type) {
    if (type.contains('aadhaar')) return '🪪';
    if (type.contains('pan')) return '💳';
    if (type.contains('passport')) return '📕';
    if (type.contains('bank')) return '🏦';
    return '📄';
  }

  @override
  Widget build(BuildContext context) {
    final typeStr = (document['document_type'] as String?)?.toLowerCase() ?? 'unknown';
    final isPending = document['consent_status'] != 'granted';
    final docId = document['id'] as String? ?? 'unknown';
    final shortId = docId.length > 8 ? docId.substring(0, 8) : docId;
    final dateStr = document['created_at'] != null 
        ? DateTime.parse(document['created_at']).toLocal().toString().split(' ')[0]
        : 'Unknown Date';

    return ModernCard(
      padding: EdgeInsets.zero,
      onTap: () {
        context.push('/vault/detail/$docId', extra: document);
      },
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            Row(
              children: [
                // Icon Box
                Container(
                  width: 48,
                  height: 48,
                  decoration: BoxDecoration(
                    color: AppTheme.accent.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  alignment: Alignment.center,
                  child: Text(_getIcon(typeStr), style: const TextStyle(fontSize: 24)),
                ),
                const SizedBox(width: 16),
                
                // Title and ID
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        typeStr.toUpperCase(), 
                        style: AppTheme.bodyMd.copyWith(
                          fontWeight: FontWeight.w600,
                          color: AppTheme.primaryTextColor(context)
                        )
                      ),
                      const SizedBox(height: 4),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                        decoration: BoxDecoration(
                          color: AppTheme.surfaceColor(context),
                          borderRadius: BorderRadius.circular(4),
                          border: Border.all(color: AppTheme.borderColor(context)),
                        ),
                        child: Text(
                          'ID: $shortId', 
                          style: TextStyle(fontFamily: 'monospace', fontSize: 11, color: AppTheme.secondaryTextColor(context)),
                        ),
                      ),
                    ],
                  ),
                ),
                
                // Status Chip
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: isPending
                        ? AppTheme.warning.withValues(alpha: 0.1)
                        : AppTheme.success.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: isPending ? AppTheme.warning.withValues(alpha: 0.3) : AppTheme.success.withValues(alpha: 0.3)),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        isPending ? Icons.access_time_rounded : Icons.check_circle_rounded,
                        size: 12,
                        color: isPending ? AppTheme.warning : AppTheme.success,
                      ),
                      const SizedBox(width: 4),
                      Text(
                        isPending ? 'Pending' : 'Granted',
                        style: TextStyle(
                          color: isPending ? AppTheme.warning : AppTheme.success,
                          fontWeight: FontWeight.w600,
                          fontSize: 10,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Divider(height: 1, color: AppTheme.borderColor(context)),
            const SizedBox(height: 16),
            
            // Footer Info
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    Icon(Icons.business_rounded, size: 14, color: AppTheme.secondaryTextColor(context)),
                    const SizedBox(width: 6),
                    Text(document['tenant_id'] ?? 'Private', style: TextStyle(fontSize: 12, color: AppTheme.secondaryTextColor(context))),
                  ],
                ),
                Text(
                  dateStr,
                  style: TextStyle(fontSize: 12, color: AppTheme.secondaryTextColor(context)),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
