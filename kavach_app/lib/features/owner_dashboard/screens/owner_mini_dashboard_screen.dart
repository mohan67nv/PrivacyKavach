import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';

/// Owner Mini Dashboard Screen
/// Shows transparency features for business owners - when CA accessed their data
class OwnerMiniDashboardScreen extends ConsumerStatefulWidget {
  const OwnerMiniDashboardScreen({super.key});

  @override
  ConsumerState<OwnerMiniDashboardScreen> createState() => _OwnerMiniDashboardScreenState();
}

class _OwnerMiniDashboardScreenState extends ConsumerState<OwnerMiniDashboardScreen> {
  bool _loading = true;
  
  // Mock data - would come from providers
  late OwnerDashboardData _data;
  late List<CAAccessLog> _accessLogs;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    // Simulate API call
    await Future.delayed(const Duration(milliseconds: 500));
    
    setState(() {
      _loading = false;
      _data = const OwnerDashboardData(
        complianceScore: 92,
        scoreTrend: 5,
        caName: 'CA Priya Sharma',
        caPhone: '+91 98765 43210',
        caFirmName: 'Sharma & Associates',
        totalDocuments: 24,
        consentedDocuments: 22,
        pendingConsent: 2,
        totalCustomers: 156,
        customerConsented: 142,
        customerPending: 14,
        subscriptionTier: 'Premium',
      );
      
      _accessLogs = [
        CAAccessLog(
          documentName: 'GST_Return_Oct.pdf',
          accessedAt: DateTime.now().subtract(const Duration(hours: 2)),
          purpose: 'GST Filing',
          action: 'VIEW',
        ),
        CAAccessLog(
          documentName: 'Aadhaar_Rahul.jpg',
          accessedAt: DateTime.now().subtract(const Duration(days: 1)),
          purpose: 'Income Tax',
          action: 'VIEW',
        ),
        CAAccessLog(
          documentName: 'PAN_Card.pdf',
          accessedAt: DateTime.now().subtract(const Duration(days: 2)),
          purpose: 'TDS Return',
          action: 'DOWNLOAD',
        ),
      ];
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('My Compliance Dashboard'),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _loadData,
              child: SingleChildScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Compliance Score (Prominent)
                    _buildComplianceScoreCard(),
                    const SizedBox(height: 24),

                    // My CA Information
                    _buildSectionTitle('My CA'),
                    const SizedBox(height: 12),
                    _buildCAInfoCard(),
                    const SizedBox(height: 24),

                    // ⭐ TRANSPARENCY: When CA accessed my data
                    _buildSectionTitle('CA Access Log'),
                    Text(
                      'See when your CA viewed your documents',
                      style: TextStyle(
                        color: Colors.grey[600],
                        fontSize: 12,
                      ),
                    ),
                    const SizedBox(height: 12),
                    _buildAccessLogList(),
                    const SizedBox(height: 24),

                    // Document Summary
                    _buildSectionTitle('My Documents'),
                    const SizedBox(height: 12),
                    _buildDocumentStats(),
                    const SizedBox(height: 16),

                    // Quick Actions
                    Row(
                      children: [
                        Expanded(
                          child: _ActionButton(
                            icon: Icons.folder_open,
                            label: 'View Vault',
                            onPressed: () {},
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: _ActionButton(
                            icon: Icons.upload_file,
                            label: 'Upload Doc',
                            onPressed: () {},
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 24),

                    // Customer Consent Status
                    _buildSectionTitle('Customer Consent Status'),
                    const SizedBox(height: 12),
                    _buildConsentStatusCard(),
                    const SizedBox(height: 24),

                    // Audit Trail & Certificates
                    OutlinedButton.icon(
                      icon: const Icon(Icons.history),
                      label: const Text('View Complete Audit History'),
                      onPressed: () {},
                      style: OutlinedButton.styleFrom(
                        minimumSize: const Size(double.infinity, 48),
                      ),
                    ),
                    const SizedBox(height: 12),
                    OutlinedButton.icon(
                      icon: const Icon(Icons.verified),
                      label: const Text('My Certificates & Badges'),
                      onPressed: () {},
                      style: OutlinedButton.styleFrom(
                        minimumSize: const Size(double.infinity, 48),
                      ),
                    ),
                    const SizedBox(height: 24),

                    // Delete My Data Option
                    Card(
                      color: Colors.red.shade50,
                      child: ListTile(
                        leading: Icon(Icons.delete_forever, color: Colors.red.shade700),
                        title: const Text('Request Data Deletion'),
                        subtitle: const Text('Delete your data stored with CA'),
                        trailing: const Icon(Icons.chevron_right),
                        onTap: () => _showDeletionDialog(),
                      ),
                    ),
                    const SizedBox(height: 24),

                    // Subscription
                    _buildSubscriptionCard(),
                    const SizedBox(height: 16),
                  ],
                ),
              ),
            ),
    );
  }

  Widget _buildSectionTitle(String title) {
    return Text(
      title,
      style: Theme.of(context).textTheme.titleLarge?.copyWith(
        fontWeight: FontWeight.bold,
      ),
    );
  }

  Widget _buildComplianceScoreCard() {
    final isPositiveTrend = _data.scoreTrend >= 0;
    
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [Colors.green.shade600, Colors.green.shade800],
        ),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Column(
        children: [
          const Text(
            'Your Compliance Score',
            style: TextStyle(
              color: Colors.white70,
              fontSize: 14,
            ),
          ),
          const SizedBox(height: 8),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text(
                '${_data.complianceScore}',
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 64,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const Padding(
                padding: EdgeInsets.only(bottom: 12),
                child: Text(
                  '%',
                  style: TextStyle(
                    color: Colors.white70,
                    fontSize: 24,
                  ),
                ),
              ),
            ],
          ),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                isPositiveTrend ? Icons.trending_up : Icons.trending_down,
                color: Colors.white,
                size: 16,
              ),
              const SizedBox(width: 4),
              Text(
                '${isPositiveTrend ? '+' : ''}${_data.scoreTrend}% this month',
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 12,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildCAInfoCard() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            CircleAvatar(
              radius: 24,
              backgroundColor: Colors.blue.shade100,
              child: Icon(Icons.person, color: Colors.blue.shade700),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    _data.caName,
                    style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 16,
                    ),
                  ),
                  Text(
                    _data.caFirmName,
                    style: TextStyle(
                      color: Colors.grey[600],
                      fontSize: 12,
                    ),
                  ),
                  Text(
                    _data.caPhone,
                    style: TextStyle(
                      color: Colors.grey[600],
                      fontSize: 12,
                    ),
                  ),
                ],
              ),
            ),
            IconButton(
              icon: const Icon(Icons.message),
              onPressed: () {},
              color: Colors.blue,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAccessLogList() {
    if (_accessLogs.isEmpty) {
      return Card(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Center(
            child: Text(
              'No access logs yet',
              style: TextStyle(color: Colors.grey[600]),
            ),
          ),
        ),
      );
    }

    return Card(
      child: Column(
        children: [
          ..._accessLogs.take(5).map((log) => _CAAccessLogTile(log: log)),
          if (_accessLogs.length > 5)
            TextButton(
              onPressed: () {},
              child: const Text('View All Access Logs'),
            ),
        ],
      ),
    );
  }

  Widget _buildDocumentStats() {
    return Row(
      children: [
        Expanded(
          child: _MiniStatCard(
            icon: Icons.folder_special,
            value: _data.totalDocuments.toString(),
            label: 'Total',
            color: Colors.blue,
          ),
        ),
        const SizedBox(width: 8),
        Expanded(
          child: _MiniStatCard(
            icon: Icons.check_circle,
            value: _data.consentedDocuments.toString(),
            label: 'Consented',
            color: Colors.green,
          ),
        ),
        const SizedBox(width: 8),
        Expanded(
          child: _MiniStatCard(
            icon: Icons.pending,
            value: _data.pendingConsent.toString(),
            label: 'Pending',
            color: Colors.orange,
          ),
        ),
      ],
    );
  }

  Widget _buildConsentStatusCard() {
    final percentage = (_data.customerConsented / _data.totalCustomers * 100).round();
    
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  '${_data.customerConsented}/${_data.totalCustomers} customers',
                  style: const TextStyle(fontWeight: FontWeight.bold),
                ),
                Text(
                  '$percentage%',
                  style: TextStyle(
                    fontWeight: FontWeight.bold,
                    color: Colors.green.shade700,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            LinearProgressIndicator(
              value: percentage / 100,
              backgroundColor: Colors.grey[200],
              valueColor: AlwaysStoppedAnimation(Colors.green.shade600),
            ),
            const SizedBox(height: 12),
            if (_data.customerPending > 0)
              SizedBox(
                width: double.infinity,
                child: OutlinedButton.icon(
                  icon: const Icon(Icons.send, size: 16),
                  label: Text('Resend to ${_data.customerPending} pending'),
                  onPressed: () {},
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildSubscriptionCard() {
    return Card(
      child: ListTile(
        leading: Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(
            color: Colors.purple.shade50,
            borderRadius: BorderRadius.circular(8),
          ),
          child: Icon(Icons.star, color: Colors.purple.shade700),
        ),
        title: Text(_data.subscriptionTier),
        subtitle: const Text('Business Owner Plan'),
        trailing: TextButton(
          onPressed: () {},
          child: const Text('Upgrade'),
        ),
      ),
    );
  }

  void _showDeletionDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Request Data Deletion'),
        content: const Text(
          'This will submit a request to your CA to delete all your data. '
          'They are legally required to respond within 30 days.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Deletion request submitted')),
              );
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.red,
              foregroundColor: Colors.white,
            ),
            child: const Text('Submit Request'),
          ),
        ],
      ),
    );
  }
}

/// Data model for owner dashboard
class OwnerDashboardData {
  final int complianceScore;
  final int scoreTrend;
  final String caName;
  final String caPhone;
  final String caFirmName;
  final int totalDocuments;
  final int consentedDocuments;
  final int pendingConsent;
  final int totalCustomers;
  final int customerConsented;
  final int customerPending;
  final String subscriptionTier;

  const OwnerDashboardData({
    required this.complianceScore,
    required this.scoreTrend,
    required this.caName,
    required this.caPhone,
    required this.caFirmName,
    required this.totalDocuments,
    required this.consentedDocuments,
    required this.pendingConsent,
    required this.totalCustomers,
    required this.customerConsented,
    required this.customerPending,
    required this.subscriptionTier,
  });
}

/// CA access log entry
class CAAccessLog {
  final String documentName;
  final DateTime accessedAt;
  final String purpose;
  final String action;

  const CAAccessLog({
    required this.documentName,
    required this.accessedAt,
    required this.purpose,
    required this.action,
  });
}

/// Access log tile widget
class _CAAccessLogTile extends StatelessWidget {
  final CAAccessLog log;

  const _CAAccessLogTile({required this.log});

  @override
  Widget build(BuildContext context) {
    final timeAgo = _formatTimeAgo(log.accessedAt);
    final isDownload = log.action == 'DOWNLOAD';
    
    return ListTile(
      leading: Container(
        padding: const EdgeInsets.all(8),
        decoration: BoxDecoration(
          color: isDownload ? Colors.orange.shade50 : Colors.blue.shade50,
          borderRadius: BorderRadius.circular(8),
        ),
        child: Icon(
          isDownload ? Icons.download : Icons.visibility,
          color: isDownload ? Colors.orange.shade700 : Colors.blue.shade700,
          size: 20,
        ),
      ),
      title: Text(
        log.documentName,
        style: const TextStyle(fontSize: 14),
      ),
      subtitle: Text(
        '${log.purpose} • $timeAgo',
        style: TextStyle(fontSize: 12, color: Colors.grey[600]),
      ),
      trailing: Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
        decoration: BoxDecoration(
          color: isDownload ? Colors.orange.shade100 : Colors.blue.shade100,
          borderRadius: BorderRadius.circular(12),
        ),
        child: Text(
          log.action,
          style: TextStyle(
            fontSize: 10,
            fontWeight: FontWeight.w600,
            color: isDownload ? Colors.orange.shade800 : Colors.blue.shade800,
          ),
        ),
      ),
    );
  }

  String _formatTimeAgo(DateTime date) {
    final now = DateTime.now();
    final diff = now.difference(date);
    
    if (diff.inMinutes < 60) {
      return '${diff.inMinutes}m ago';
    } else if (diff.inHours < 24) {
      return '${diff.inHours}h ago';
    } else if (diff.inDays < 7) {
      return '${diff.inDays}d ago';
    } else {
      return DateFormat('MMM d').format(date);
    }
  }
}

/// Mini stat card
class _MiniStatCard extends StatelessWidget {
  final IconData icon;
  final String value;
  final String label;
  final Color color;

  const _MiniStatCard({
    required this.icon,
    required this.value,
    required this.label,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          children: [
            Icon(icon, color: color, size: 24),
            const SizedBox(height: 4),
            Text(
              value,
              style: const TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),
            Text(
              label,
              style: TextStyle(
                fontSize: 10,
                color: Colors.grey[600],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Action button
class _ActionButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onPressed;

  const _ActionButton({
    required this.icon,
    required this.label,
    required this.onPressed,
  });

  @override
  Widget build(BuildContext context) {
    return OutlinedButton.icon(
      icon: Icon(icon),
      label: Text(label),
      onPressed: onPressed,
      style: OutlinedButton.styleFrom(
        padding: const EdgeInsets.symmetric(vertical: 12),
      ),
    );
  }
}
