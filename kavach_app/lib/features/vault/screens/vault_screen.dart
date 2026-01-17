import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/theme/app_theme.dart';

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
      backgroundColor: AppTheme.background,
      body: SafeArea(
        child: Column(
          children: [
            // Header
            Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: const [
                  Text('Vault', style: AppTheme.headlineLarge),
                  SizedBox(height: 8),
                  Text(
                    '128 documents encrypted & secured',
                    style: AppTheme.bodyMedium,
                  ),
                ],
              ),
            ),

            // Search bar
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: TextField(
                onChanged: (value) => setState(() => _searchQuery = value),
                decoration: InputDecoration(
                  hintText: 'Search documents...',
                  prefixIcon: const Icon(Icons.search, color: AppTheme.textTertiary),
                  filled: true,
                  fillColor: AppTheme.surfaceLight,
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: BorderSide.none,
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
                      selectedColor: AppTheme.primary.withOpacity(0.2),
                      checkmarkColor: AppTheme.primary,
                      labelStyle: TextStyle(
                        color: isSelected ? AppTheme.primary : AppTheme.textSecondary,
                      ),
                      side: BorderSide(
                        color: isSelected ? AppTheme.primary : AppTheme.border,
                      ),
                    ),
                  );
                },
              ),
            ),

            const SizedBox(height: 16),

            // Tabs
            TabBar(
              controller: _tabController,
              indicatorColor: AppTheme.primary,
              labelColor: AppTheme.primary,
              unselectedLabelColor: AppTheme.textSecondary,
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
    
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      child: InkWell(
        onTap: () {
          // TODO: Navigate to secure viewer
        },
        borderRadius: BorderRadius.circular(16),
        child: Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: AppTheme.surfaceLight,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: AppTheme.border),
          ),
          child: Row(
            children: [
              // Icon
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: AppTheme.primary.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(12),
                ),
                alignment: Alignment.center,
                child: Text(document.icon, style: const TextStyle(fontSize: 24)),
              ),
              
              const SizedBox(width: 12),
              
              // Details
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(document.displayType, style: AppTheme.titleMedium),
                    const SizedBox(height: 4),
                    Row(
                      children: [
                        Icon(
                          document.source == 'WhatsApp'
                              ? Icons.chat
                              : Icons.camera_alt,
                          size: 14,
                          color: AppTheme.textTertiary,
                        ),
                        const SizedBox(width: 4),
                        Text(
                          '${document.source} • ${document.date}',
                          style: AppTheme.bodySmall,
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              
              // Status
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: isPending
                      ? AppTheme.warning.withOpacity(0.1)
                      : AppTheme.success.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  isPending ? 'Pending' : 'Consented',
                  style: AppTheme.bodySmall.copyWith(
                    color: isPending ? AppTheme.warning : AppTheme.success,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
              
              const SizedBox(width: 8),
              
              // Lock icon
              const Icon(Icons.lock, color: AppTheme.primary, size: 20),
            ],
          ),
        ),
      ),
    );
  }
}
