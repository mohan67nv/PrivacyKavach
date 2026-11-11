import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../features/shell/presentation/shell_placeholder_page.dart';
import '../../features/auth/presentation/phone_login_screen.dart';
import '../../features/auth/presentation/security_factors_screen.dart';
import '../../features/auth/presentation/sessions_devices_screen.dart';
import '../../features/more/presentation/more_page.dart';
import '../../features/invitations/presentation/accept_invitation_screen.dart';
import '../../features/invitations/presentation/invitations_screen.dart';
import '../../features/onboarding/presentation/onboarding_screen.dart';
import '../../features/workspace/presentation/members_screen.dart';
import '../../features/workspace/presentation/workspace_switcher_screen.dart';
import '../../core/backend/supabase_providers.dart';
import 'app_routes.dart';
import 'surety_shell.dart';

final appRouterProvider = Provider<GoRouter>((ref) {
  final backendReady = ref.watch(supabaseClientProvider) != null;
  final session = ref.watch(sessionProvider);
  final router = GoRouter(
    initialLocation: backendReady && session == null
        ? AppRoutes.login
        : AppRoutes.home,
    redirect: (context, state) {
      final onLogin = state.uri.path == AppRoutes.login;
      if (backendReady && session == null && !onLogin) return AppRoutes.login;
      if (backendReady && session != null && onLogin) return AppRoutes.home;
      return null;
    },
    errorBuilder: (context, state) => Scaffold(
      appBar: AppBar(title: const Text('Page unavailable')),
      body: const Center(child: Text('This destination is not available.')),
    ),
    routes: [
      GoRoute(
        path: '/',
        redirect: (_, _) =>
            backendReady && session == null ? AppRoutes.login : AppRoutes.home,
      ),
      GoRoute(
        path: AppRoutes.login,
        builder: (_, _) => const PhoneLoginScreen(),
      ),
      GoRoute(
        path: AppRoutes.onboarding,
        builder: (_, _) => const OnboardingScreen(),
      ),
      ShellRoute(
        builder: (context, state, child) =>
            SuretyShell(location: state.uri.path, child: child),
        routes: [
          GoRoute(
            path: AppRoutes.home,
            builder: (_, _) => const ShellPlaceholderPage(
              title: 'Mission Control',
              icon: Icons.shield_outlined,
              description: 'Your privacy overview will appear here.',
            ),
          ),
          GoRoute(
            path: AppRoutes.inbox,
            builder: (_, _) => const ShellPlaceholderPage(
              title: 'Inbox',
              icon: Icons.inbox_outlined,
              description:
                  'Requests, approvals, and activity will appear here.',
            ),
          ),
          GoRoute(
            path: AppRoutes.vault,
            builder: (_, _) => const ShellPlaceholderPage(
              title: 'Vault',
              icon: Icons.lock_outline_rounded,
              description: 'Your protected documents will appear here.',
            ),
          ),
          GoRoute(
            path: AppRoutes.more,
            builder: (_, _) => const MorePage(),
          ),
        ],
      ),
      GoRoute(
        path: AppRoutes.sessionsDevices,
        builder: (_, _) => const SessionsDevicesScreen(),
      ),
      GoRoute(
        path: AppRoutes.securityFactors,
        builder: (_, _) => const SecurityFactorsScreen(),
      ),
      GoRoute(
        path: AppRoutes.workspaceSwitcher,
        builder: (_, _) => const WorkspaceSwitcherScreen(),
      ),
      GoRoute(
        path: AppRoutes.members,
        builder: (_, _) => const MembersScreen(),
      ),
      GoRoute(
        path: AppRoutes.invitations,
        builder: (_, _) => const InvitationsScreen(),
      ),
      GoRoute(
        path: AppRoutes.acceptInvitation,
        builder: (_, _) => const AcceptInvitationScreen(),
      ),
    ],
  );
  ref.onDispose(router.dispose);
  return router;
});
