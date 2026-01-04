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
import '../features/dashboard/screens/dashboard_router.dart';
import '../features/shell/app_shell.dart';
import '../features/vault/screens/vault_explorer_screen.dart';
import '../features/vault/screens/secure_viewer_screen.dart';
import '../features/scanner/screens/scanner_status_screen.dart';
import '../features/alerts/screens/alert_hub_screen.dart';
import '../features/settings/screens/settings_screen.dart';
import '../features/certificates/screens/badge_screen.dart';
import '../core/services/auth_service.dart';

/// App router provider
final routerProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authStateProvider);

  return GoRouter(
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
            path: 'view/:id',
            name: 'secure-viewer',
            pageBuilder: (context, state) {
              final id = state.pathParameters['id'] ?? '';
              return _buildPage(
                context,
                state,
                SecureViewerScreen(documentId: id),
              );
            },
          ),
        ],
      ),
      GoRoute(
        path: '/scanner',
        name: 'scanner',
        pageBuilder: (context, state) => _buildPage(
          context,
          state,
          const ScannerStatusScreen(),
        ),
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
