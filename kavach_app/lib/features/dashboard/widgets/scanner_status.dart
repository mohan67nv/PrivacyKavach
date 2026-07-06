// ignore_for_file: dead_code

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/theme/app_theme.dart';

class ScannerStatusCard extends ConsumerWidget {
  const ScannerStatusCard({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    // TODO: Get actual scanner status from native bridge
    const bool isActive = true;
    const filesScanned = 1247;
    const lastScan = '2 min ago';

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: isActive
            ? AppTheme.success.withValues(alpha: 0.1)
            : AppTheme.error.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: isActive ? AppTheme.success : AppTheme.error,
        ),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: isActive
                  ? AppTheme.success.withValues(alpha: 0.2)
                  : AppTheme.error.withValues(alpha: 0.2),
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Icon(
              isActive ? Icons.radar : Icons.error_outline,
              color: isActive ? AppTheme.success : AppTheme.error,
              size: 24,
            ),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      width: 8,
                      height: 8,
                      decoration: const BoxDecoration(
                        color: isActive ? AppTheme.success : AppTheme.error,
                        shape: BoxShape.circle,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      isActive ? 'Scanner Active' : 'Scanner Paused',
                      style: AppTheme.titleMedium.copyWith(
                        color: isActive ? AppTheme.success : AppTheme.error,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                const Text(
                  '$filesScanned files scanned • Last: $lastScan',
                  style: AppTheme.bodySmall,
                ),
              ],
            ),
          ),
          IconButton(
            onPressed: () {
              // TODO: Toggle scanner
            },
            icon: const Icon(
              isActive ? Icons.pause : Icons.play_arrow,
              color: isActive ? AppTheme.success : AppTheme.error,
            ),
            style: IconButton.styleFrom(
              backgroundColor: isActive
                  ? AppTheme.success.withValues(alpha: 0.2)
                  : AppTheme.error.withValues(alpha: 0.2),
            ),
          ),
        ],
      ),
    );
  }
}
