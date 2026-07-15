import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../features/shell/presentation/shell_placeholder_page.dart';
import 'app_routes.dart';
import 'surety_shell.dart';

final appRouterProvider = Provider<GoRouter>((ref) {
  final router = GoRouter(
    initialLocation: AppRoutes.home,
    errorBuilder: (context, state) => Scaffold(
      appBar: AppBar(title: const Text('Page unavailable')),
      body: const Center(child: Text('This destination is not available.')),
    ),
    routes: [
      GoRoute(path: '/', redirect: (_, _) => AppRoutes.home),
      ShellRoute(
        builder: (context, state, child) => SuretyShell(
          location: state.uri.path,
          child: child,
        ),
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
              description: 'Requests, approvals, and activity will appear here.',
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
            builder: (_, _) => const ShellPlaceholderPage(
              title: 'More',
              icon: Icons.more_horiz_rounded,
              description: 'Profile, settings, and support will appear here.',
            ),
          ),
        ],
      ),
    ],
  );
  ref.onDispose(router.dispose);
  return router;
});
