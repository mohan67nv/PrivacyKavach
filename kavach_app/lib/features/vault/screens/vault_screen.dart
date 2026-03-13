import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/theme/app_theme.dart';
import '../../shared/widgets/modern_card.dart';

/// Vault explorer screen showing all vaulted documents
class VaultScreen extends ConsumerStatefulWidget {
  const VaultScreen({super.key});

  @override
  ConsumerState<VaultScreen> createState() => _VaultScreenState();
}

class _VaultScreenState extends ConsumerState<VaultScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;
  // ignore: unused_field - will be used for filtering in future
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
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor(context),
      body: SafeArea(
        child: Column(
          children: [
            // Header
            // Header
            Padding(
              padding: const EdgeInsets.all(16),
              child: SizedBox(
                width: double.infinity,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.center,
                  children: [
                     Text('Vault', style: AppTheme.h1.copyWith(color: AppTheme.primaryTextColor(context))),
                    const SizedBox(height: 8),
                    Text(
                      '128 documents encrypted & secured',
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
                      label: Text(option['label']!),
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
              tabs: const [
                Tab(text: 'All (128)'),
                Tab(text: 'Pending (12)'),
                Tab(text: 'Consented (116)'),
              ],
            ),

            // Document list
            Expanded(
              child: TabBarView(
                controller: _tabController,
                children: [
                  _buildDocumentList('all'),
                  _buildDocumentList('pending'),
                  _buildDocumentList('consented'),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDocumentList(String status) {
    // Sample data - would come from provider
    final documents = List.generate(
      10,
      (index) => _VaultDocument(
        id: 'doc_$index',
        type: index % 3 == 0 ? 'aadhaar' : (index % 3 == 1 ? 'pan' : 'passport'),
        source: index % 2 == 0 ? 'WhatsApp' : 'Camera',
        date: 'Jan ${15 - index}, 2024',
        status: status == 'pending'
            ? 'pending'
            : (index % 4 == 0 ? 'pending' : 'granted'),
      ),
    );

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: documents.length,
      itemBuilder: (context, index) {
        final doc = documents[index];
        return _VaultDocumentCard(document: doc);
      },
    );
  }
}

class _VaultDocument {
  final String id;
  final String type;
  final String source;
  final String date;
  final String status;

  _VaultDocument({
    required this.id,
    required this.type,
    required this.source,
    required this.date,
    required this.status,
  });

  String get icon {
    switch (type) {
      case 'aadhaar':
        return '🪪';
      case 'pan':
        return '💳';
      case 'passport':
        return '📕';
      case 'bank_statement':
        return '🏦';
      default:
        return '📄';
    }
  }

  String get displayType {
    switch (type) {
      case 'aadhaar':
        return 'Aadhaar Card';
      case 'pan':
        return 'PAN Card';
      case 'passport':
        return 'Passport';
      case 'bank_statement':
        return 'Bank Statement';
      default:
        return 'Document';
    }
  }
}


class _VaultDocumentCard extends StatelessWidget {
  final _VaultDocument document;

  const _VaultDocumentCard({required this.document});

  @override
  Widget build(BuildContext context) {
    final isPending = document.status == 'pending';
    
    return ModernCard(
      padding: EdgeInsets.zero,
      onTap: () {},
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
                  child: Text(document.icon, style: const TextStyle(fontSize: 24)),
                ),
                const SizedBox(width: 16),
                
                // Title and ID
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        document.displayType, 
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
                          'XXXX XXXX ${document.id.substring(document.id.length > 4 ? document.id.length - 4 : 0)}', 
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
                    Text('Sharma Electronics', style: TextStyle(fontSize: 12, color: AppTheme.secondaryTextColor(context))),
                  ],
                ),
                Text(
                  document.date,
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

