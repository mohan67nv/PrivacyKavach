import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/app_theme.dart';

class ZkSnarkDashboardScreen extends ConsumerStatefulWidget {
  const ZkSnarkDashboardScreen({super.key});

  @override
  ConsumerState<ZkSnarkDashboardScreen> createState() => _ZkSnarkDashboardScreenState();
}

class _ZkSnarkDashboardScreenState extends ConsumerState<ZkSnarkDashboardScreen> with SingleTickerProviderStateMixin {
  late AnimationController _scanningController;
  final List<Map<String, dynamic>> _mockProofs = [
    {
      'id': 'VLT-7A9B2',
      'type': 'Signature Integrity',
      'hash': 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      'status': 'verified',
      'timestamp': '2 Mins Ago',
    },
    {
      'id': 'VLT-9C21X',
      'type': 'Age > 18 (KYC)',
      'hash': '8f2a7b9c1d3e5f7a9b2c4d6e8f0a1c3e5d7b9a1c3e5f7a9b2c4d6e8f0a1c3e5d',
      'status': 'verified',
      'timestamp': '15 Mins Ago',
    },
    {
      'id': 'VLT-4F8D1',
      'type': 'Non-Defaulter Status',
      'hash': '1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b',
      'status': 'pending',
      'timestamp': 'Live',
    }
  ];

  @override
  void initState() {
    super.initState();
    _scanningController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 3),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _scanningController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0F172A), // Deep technical background
      appBar: AppBar(
        title: const Text('Proof Verification Concept (Labs)', style: TextStyle(fontFamily: 'monospace', color: Colors.greenAccent)),
        backgroundColor: Colors.transparent,
        elevation: 0,
        iconTheme: const IconThemeData(color: Colors.greenAccent),
        actions: [
          IconButton(icon: const Icon(Icons.shield), onPressed: () {}),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            _buildMetricsHeader(),
            const SizedBox(height: 24),
            Text('LIVE PROOF VERIFICATION', style: AppTheme.bodySm.copyWith(color: Colors.grey, letterSpacing: 2.0)),
            const SizedBox(height: 12),
            Expanded(
              child: ListView.separated(
                itemCount: _mockProofs.length,
                separatorBuilder: (context, index) => const SizedBox(height: 12),
                itemBuilder: (context, index) => _buildProofCard(_mockProofs[index]),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildMetricsHeader() {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.05),
        border: Border.all(color: Colors.greenAccent.withValues(alpha: 0.3)),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceAround,
        children: [
          _buildMetricStat('Network', 'L2 Rollup', Icons.layers),
          _buildMetricStat('Avg Proof Time', '1.2s', Icons.timer),
          _buildMetricStat('Integrity', '100%', Icons.verified_user),
        ],
      ),
    );
  }

  Widget _buildMetricStat(String label, String value, IconData icon) {
    return Column(
      children: [
        Icon(icon, color: Colors.greenAccent, size: 24),
        const SizedBox(height: 8),
        Text(value, style: AppTheme.h2.copyWith(color: Colors.white)),
        Text(label, style: AppTheme.bodyXs.copyWith(color: Colors.grey)),
      ],
    );
  }

  Widget _buildProofCard(Map<String, dynamic> proof) {
    final bool isVerified = proof['status'] == 'verified';
    final Color statusColor = isVerified ? Colors.greenAccent : Colors.orangeAccent;

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.black.withValues(alpha: 0.4),
        border: Border(left: BorderSide(color: statusColor, width: 4)),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(proof['id'], style: const TextStyle(fontFamily: 'monospace', color: Colors.white, fontWeight: FontWeight.bold)),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: statusColor.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(4),
                ),
                child: Text(
                  isVerified ? 'VERIFIED' : 'COMPUTING...',
                  style: TextStyle(color: statusColor, fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text('Assertion: ${proof['type']}', style: AppTheme.bodySm.copyWith(color: Colors.grey[300])),
          const SizedBox(height: 8),
          
          if (!isVerified)
            AnimatedBuilder(
              animation: _scanningController,
              builder: (context, child) {
                return LinearProgressIndicator(
                  value: _scanningController.value,
                  backgroundColor: Colors.white10,
                  color: statusColor,
                  minHeight: 2,
                );
              }
            )
          else
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.02), borderRadius: BorderRadius.circular(4)),
              child: Text(
                'Proof: ${proof['hash'].toString().substring(0, 32)}...',
                style: const TextStyle(fontFamily: 'monospace', color: Colors.grey, fontSize: 11),
              ),
            ),
        ],
      ),
    );
  }
}
