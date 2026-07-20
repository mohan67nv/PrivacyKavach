import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../features/auth/screens/phone_login_screen.dart';
import '../features/auth/screens/otp_verification_screen.dart';
import '../features/auth/screens/gstin_verification_screen.dart';
import '../features/onboarding/screens/onboarding_type_screen.dart';
import '../features/onboarding/screens/industry_selection_screen.dart';
import '../features/onboarding/screens/folder_permission_screen.dart';
import '../features/onboarding/screens/payment_screen.dart';
import '../features/shell/app_shell.dart';
import '../features/vault/screens/vault_explorer_screen.dart';
import '../features/vault/screens/vault_detail_screen.dart';
import '../features/vault/screens/secure_viewer_screen.dart';
import '../features/scanner/screens/scanner_status_screen.dart';
import '../features/alerts/screens/alert_hub_screen.dart';
import '../features/settings/screens/settings_screen.dart';
import '../features/dashboard/screens/upload_screen.dart'; 
import '../features/dashboard/screens/digilocker_screen.dart'; // Added
import '../features/dashboard/screens/reports_screen.dart'; // Added
import '../features/compliance/screens/compliance_dashboard_screen.dart';
import '../features/certificates/screens/badge_screen.dart';
import '../features/team/screens/team_management_screen.dart';
import '../features/analytics/screens/analytics_screen.dart';
import '../features/erasure/screens/erasure_requests_screen.dart';
import '../features/consents/screens/consent_manager_screen.dart';
import '../features/share_receiver/share_receiver_screen.dart';
import '../features/quick_scan/quick_scan_result_screen.dart';
import '../features/discover/guided_discovery_screen.dart';
import '../core/services/auth_service.dart';
import '../core/services/authenticator_service.dart';
import 'package:receive_sharing_intent/receive_sharing_intent.dart';

/// App router provider
final routerProvider = Provider<GoRouter>((ref) {
  // Watch auth state for reactive routing
  ref.watch(authStateProvider);

  return GoRouter(
    navigatorKey: AuthenticatorService.navigatorKey,
    debugLogDiagnostics: true,
    initialLocation: '/',
    redirect: (context, state) {
      // TEMPORARY BYPASS FOR TESTING
      // final isLoggedIn = authState.valueOrNull != null;
      // final isAuthRoute = state.matchedLocation.startsWith('/auth');
      // final isOnboarding = state.matchedLocation.startsWith('/onboarding');

      // // If not logged in and not on auth route, redirect to login
      // if (!isLoggedIn && !isAuthRoute) {
      //   return '/auth/login';
      // }

      // // If logged in and on auth route, redirect to dashboard
      // if (isLoggedIn && isAuthRoute) {
      //   return '/dashboard';
      // }

      return null;
    },
    routes: [
      // ============================================
      // AUTH ROUTES
      // ============================================
      GoRoute(
        path: '/',
        redirect: (_, __) => '/auth/login',
      ),
      GoRoute(
        path: '/auth/login',
        name: 'login',
        pageBuilder: (context, state) => _buildPage(
          context,
          state,
          const PhoneLoginScreen(),
        ),
      ),
      GoRoute(
        path: '/auth/verify',
        name: 'verify',
        pageBuilder: (context, state) {
          final phone = state.uri.queryParameters['phone'] ?? '';
          return _buildPage(
            context,
            state,
            OtpVerificationScreen(phoneNumber: phone),
          );
        },
      ),
      GoRoute(
        path: '/auth/gstin',
        name: 'gstin',
        pageBuilder: (context, state) => _buildPage(
          context,
          state,
          const GstinVerificationScreen(),
        ),
      ),

      // ============================================
      // ONBOARDING ROUTES
      // ============================================
      GoRoute(
        path: '/onboarding',
        name: 'onboarding',
        pageBuilder: (context, state) => _buildPage(
          context,
          state,
          const OnboardingTypeScreen(),
        ),
        routes: [
          GoRoute(
            path: 'industry',
            name: 'industry-selection',
            pageBuilder: (context, state) => _buildPage(
              context,
              state,
              const IndustrySelectionScreen(),
            ),
          ),
          GoRoute(
            path: 'permissions',
            name: 'folder-permissions',
            pageBuilder: (context, state) => _buildPage(
              context,
              state,
              const FolderPermissionScreen(),
            ),
          ),
          GoRoute(
            path: 'payment',
            name: 'payment',
            pageBuilder: (context, state) => _buildPage(
              context,
              state,
              const PaymentScreen(),
            ),
          ),
        ],
      ),

      // ============================================
      // MAIN APP ROUTES
      // ============================================
      GoRoute(
        path: '/dashboard',
        name: 'dashboard',
        pageBuilder: (context, state) => _buildPage(
          context,
          state,
          const AppShell(),
        ),
        routes: [
           GoRoute(
             path: 'team',
             pageBuilder: (context, state) => _buildPage(context, state, const TeamManagementScreen()),
           ),
           GoRoute(
             path: 'analytics',
             pageBuilder: (context, state) => _buildPage(context, state, const AnalyticsScreen()),
           ),
           GoRoute(
             path: 'erasure',
             pageBuilder: (context, state) => _buildPage(context, state, const ErasureRequestsScreen()),
           ),
           GoRoute(
             path: 'consents',
             pageBuilder: (context, state) => _buildPage(context, state, const ConsentManagerScreen()),
           ),
           GoRoute(
             path: 'reports',
             name: 'reports',
             pageBuilder: (context, state) => _buildPage(context, state, const ReportsScreen()),
           ),
           GoRoute(
             path: 'compliance',
             name: 'compliance',
             pageBuilder: (context, state) => _buildPage(context, state, const ComplianceDashboardScreen()),
           ),
        ]
      ),
      GoRoute(
        path: '/share_receiver',
        name: 'share_receiver',
        pageBuilder: (context, state) {
          final files = state.extra as List<SharedMediaFile>? ?? [];
          return _buildPage(
            context,
            state,
            ShareReceiverScreen(sharedFiles: files),
          );
        },
      ),
      GoRoute(
        path: '/vault',
        name: 'vault',
        pageBuilder: (context, state) => _buildPage(
          context,
          state,
          const VaultExplorerScreen(),
        ),
        routes: [
          GoRoute(
            path: 'detail/:id',
            name: 'vault-detail',
            pageBuilder: (context, state) {
              final document = state.extra as Map<String, dynamic>? ?? {};
              return _buildPage(
                context,
                state,
                VaultDetailScreen(document: document),
              );
            },
          ),
          GoRoute(
            path: 'view/:id',
            name: 'vault-view',
            pageBuilder: (context, state) {
              final documentId = state.pathParameters['id']!;
              return _buildPage(
                context,
                state,
                SecureViewerScreen(documentId: documentId),
              );
            },
          ),
        ],
      ),
      GoRoute(
        path: '/scanner',
        name: 'scanner',
        redirect: (_, __) => '/dashboard', // The scanner itself is native now, so navigating here blindly redirects
        routes: [
          GoRoute(
            path: 'result',
            name: 'scanner_result',
            pageBuilder: (context, state) {
              final path = state.extra as String;
              return _buildPage(
                context,
                state,
                QuickScanResultScreen(imagePath: path),
              );
            },
          ),
          GoRoute(
            path: 'status',
            name: 'scanner_status',
            pageBuilder: (context, state) => _buildPage(
              context,
              state,
              const ScannerStatusScreen(),
            ),
          ),
          GoRoute(
            path: 'guided',
            name: 'guided_discovery',
            pageBuilder: (context, state) => _buildPage(
              context,
              state,
              const GuidedDiscoveryScreen(),
            ),
          ),
        ],
      ),
      GoRoute(
        path: '/alerts',
        name: 'alerts',
        pageBuilder: (context, state) => _buildPage(
          context,
          state,
          const AlertHubScreen(),
        ),
      ),
      GoRoute(
        path: '/certificates',
        name: 'certificates',
        pageBuilder: (context, state) => _buildPage(
          context,
          state,
          const BadgeScreen(),
        ),
      ),

      GoRoute(
        path: '/settings',
        name: 'settings',
        pageBuilder: (context, state) => _buildPage(
          context,
          state,
          const SettingsScreen(),
        ),
      ),
      GoRoute(
        path: '/upload',
        name: 'upload',
        pageBuilder: (context, state) => _buildPage(
          context,
          state,
          const UploadScreen(),
        ),
      ),
      GoRoute(
        path: '/digilocker',
        name: 'digilocker',
        pageBuilder: (context, state) => _buildPage(
          context,
          state,
          const DigiLockerScreen(),
        ),
      ),

    ],
    errorPageBuilder: (context, state) => _buildPage(
      context,
      state,
      Scaffold(
        body: Center(
          child: Text('Page not found: ${state.matchedLocation}'),
        ),
      ),
    ),
  );
});

/// Build page with fade transition
CustomTransitionPage<void> _buildPage(
  BuildContext context,
  GoRouterState state,
  Widget child,
) {
  return CustomTransitionPage<void>(
    key: state.pageKey,
    child: child,
    transitionsBuilder: (context, animation, secondaryAnimation, child) {
      return FadeTransition(
        opacity: animation,
        child: child,
      );
    },
  );
}
