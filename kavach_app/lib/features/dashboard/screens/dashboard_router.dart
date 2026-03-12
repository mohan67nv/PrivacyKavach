import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/services/auth_service.dart';
import 'solo_owner_dashboard_screen.dart';
import 'staff_dashboard_screen.dart';
import 'home_screen.dart'; 

// This router now sits INSIDE the "Dashboard" tab (Index 3)
// It shows the "Business View" (Web Portal Mirror)
class DashboardRouter extends StatelessWidget {
  const DashboardRouter({super.key});

  @override
  Widget build(BuildContext context) {
    // In a real app, this would come from a Riverpod provider
    // const userRole = ref.watch(userRoleProvider);
    // For now, we default to SoloOwner (SME) view as requested
    
    // We default to SoloOwner (SME) view as requested
    return const SoloOwnerDashboardScreen();
  }
}
