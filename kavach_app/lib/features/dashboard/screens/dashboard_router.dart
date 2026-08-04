/// Screen: DashboardRouter
/// Description: Routes the user to the appropriate dashboard view based on their authenticated role.
/// ZK Snark verification view is feature-flagged for auditors.
library;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'solo_owner_dashboard_screen.dart';
import '../../compliance/screens/zk_snark_dashboard_screen.dart';
import '../../../core/providers/auth_provider.dart';

// Feature flag for ZK Dashboard demonstration
final showZkDashboardProvider = StateProvider<bool>((ref) => false);

// This router now sits INSIDE the "Dashboard" tab (Index 3)
// It shows the "Business View" (Web Portal Mirror)
class DashboardRouter extends ConsumerWidget {
  const DashboardRouter({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final showZkDashboard = ref.watch(showZkDashboardProvider);
    final currentRole = ref.watch(currentUserRoleProvider);

    // Zero-Trust Enclosure: If feature flag enabled, show ZK verification
    if (showZkDashboard) {
      return const ZkSnarkDashboardScreen();
    }

    // Map role from authProvider
    if (currentRole == UserRole.enterpriseStaff) {
      // In future sprints, this could point to a limited staff view
      return const Center(child: Text('Staff Dashboard (Limited View)'));
    }

    // We default to SoloOwner (SME) view as requested
    return const SoloOwnerDashboardScreen();
  }
}
