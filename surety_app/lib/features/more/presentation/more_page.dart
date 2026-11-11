import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../app/router/app_routes.dart';
import '../../../core/backend/supabase_providers.dart';
import '../../../core/theme/surety_tokens.dart';
import '../../auth/application/identity_session_controller.dart';

/// Entry point for account/security surfaces.
class MorePage extends ConsumerWidget {
  const MorePage({super.key});

  Future<void> _signOut(BuildContext context, WidgetRef ref) async {
    await ref
        .read(identitySessionControllerProvider.notifier)
        .forgetCurrentSession();
    await ref.read(supabaseClientProvider)?.auth.signOut();
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return SafeArea(
      child: ListView(
        padding: const EdgeInsets.all(SuretySpacing.md),
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(vertical: SuretySpacing.sm),
            child: Text('Workspace', style: Theme.of(context).textTheme.titleMedium),
          ),
          Card(
            child: Column(
              children: [
                ListTile(
                  leading: const Icon(Icons.corporate_fare_rounded),
                  title: const Text('Switch workspace'),
                  subtitle: const Text('One identity, many workspaces'),
                  trailing: const Icon(Icons.chevron_right_rounded),
                  onTap: () => context.push(AppRoutes.workspaceSwitcher),
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.groups_outlined),
                  title: const Text('Members'),
                  subtitle: const Text('Manage roles, suspend, or remove (admins only)'),
                  trailing: const Icon(Icons.chevron_right_rounded),
                  onTap: () => context.push(AppRoutes.members),
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.mail_outline_rounded),
                  title: const Text('Invitations'),
                  subtitle: const Text('Invite people to this workspace (admins only)'),
                  trailing: const Icon(Icons.chevron_right_rounded),
                  onTap: () => context.push(AppRoutes.invitations),
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.qr_code_2_rounded),
                  title: const Text('Join a workspace'),
                  subtitle: const Text('Have an invite code? Use it here'),
                  trailing: const Icon(Icons.chevron_right_rounded),
                  onTap: () => context.push(AppRoutes.acceptInvitation),
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.add_business_outlined),
                  title: const Text('Set up a new workspace'),
                  subtitle: const Text('Create another workspace from scratch'),
                  trailing: const Icon(Icons.chevron_right_rounded),
                  onTap: () => context.push(AppRoutes.onboarding),
                ),
              ],
            ),
          ),
          const SizedBox(height: SuretySpacing.lg),
          Padding(
            padding: const EdgeInsets.symmetric(vertical: SuretySpacing.sm),
            child: Text('Security', style: Theme.of(context).textTheme.titleMedium),
          ),
          Card(
            child: Column(
              children: [
                ListTile(
                  leading: const Icon(Icons.smartphone_outlined),
                  title: const Text('Sessions & devices'),
                  subtitle: const Text('See where you’re signed in and sign out remotely'),
                  trailing: const Icon(Icons.chevron_right_rounded),
                  onTap: () => context.push(AppRoutes.sessionsDevices),
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.verified_user_outlined),
                  title: const Text('Sign-in methods'),
                  subtitle: const Text('Manage how you prove it’s you'),
                  trailing: const Icon(Icons.chevron_right_rounded),
                  onTap: () => context.push(AppRoutes.securityFactors),
                ),
              ],
            ),
          ),
          const SizedBox(height: SuretySpacing.lg),
          Card(
            child: ListTile(
              leading: const Icon(Icons.logout_rounded),
              title: const Text('Sign out'),
              onTap: () => _signOut(context, ref),
            ),
          ),
        ],
      ),
    );
  }
}
