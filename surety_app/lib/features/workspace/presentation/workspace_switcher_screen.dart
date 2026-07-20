import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/platform/platform_failure.dart';
import '../../../core/theme/surety_tokens.dart';
import '../../../core/widgets/surety_components.dart';
import '../../../core/workspace/workspace_context.dart';
import '../data/workspace_models.dart';
import '../data/workspace_repository.dart';

/// S1.2's mobile workspace switcher: one identity, many workspaces (D6).
/// Reads only the caller's own memberships — there is no client-callable way
/// yet to see who *else* is in a workspace (see `KNOWN_GAPS.md`).
class WorkspaceSwitcherScreen extends ConsumerStatefulWidget {
  const WorkspaceSwitcherScreen({super.key});

  @override
  ConsumerState<WorkspaceSwitcherScreen> createState() =>
      _WorkspaceSwitcherScreenState();
}

class _WorkspaceSwitcherScreenState
    extends ConsumerState<WorkspaceSwitcherScreen> {
  Future<List<WorkspaceMembership>>? _future;

  @override
  void initState() {
    super.initState();
    _reload();
  }

  void _reload() {
    final repository = ref.read(workspaceRepositoryProvider);
    // See the matching comment in sessions_devices_screen.dart: `.ignore()`
    // prevents a synchronous repository rejection from being flagged as an
    // unhandled future before FutureBuilder attaches its own listener.
    final future = repository?.listMyMemberships() ?? Future.value(const []);
    future.ignore();
    setState(() {
      _future = future;
    });
  }

  Future<void> _select(WorkspaceMembership membership) async {
    await ref
        .read(activeWorkspaceProvider.notifier)
        .select(membership.workspaceId);
    if (mounted) Navigator.of(context).maybePop();
  }

  @override
  Widget build(BuildContext context) {
    final activeWorkspaceId = ref.watch(activeWorkspaceProvider).value?.workspaceId;

    return Scaffold(
      appBar: AppBar(title: const Text('Switch workspace')),
      body: FutureBuilder<List<WorkspaceMembership>>(
        future: _future,
        builder: (context, snapshot) {
          if (snapshot.connectionState != ConnectionState.done) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            final message = snapshot.error is PlatformFailure
                ? (snapshot.error! as PlatformFailure).safeMessage
                : 'Please try again.';
            return SuretyStateView(
              kind: SuretyStateKind.error,
              title: 'Could not load your workspaces',
              message: message,
              actionLabel: 'Retry',
              onAction: _reload,
            );
          }
          final memberships = snapshot.data ?? const [];
          if (memberships.isEmpty) {
            return const SuretyStateView(
              kind: SuretyStateKind.empty,
              title: 'No workspaces yet',
              message: 'You are not a member of any workspace.',
            );
          }
          return ListView(
            padding: const EdgeInsets.all(SuretySpacing.md),
            children: [
              for (final membership in memberships)
                Padding(
                  padding: const EdgeInsets.only(bottom: SuretySpacing.sm),
                  child: _WorkspaceTile(
                    membership: membership,
                    isActive: membership.workspaceId == activeWorkspaceId,
                    onTap: membership.isActive
                        ? () => _select(membership)
                        : null,
                  ),
                ),
            ],
          );
        },
      ),
    );
  }
}

class _WorkspaceTile extends StatelessWidget {
  const _WorkspaceTile({
    required this.membership,
    required this.isActive,
    required this.onTap,
  });

  final WorkspaceMembership membership;
  final bool isActive;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      key: const ValueKey('workspace-tile-tap'),
      onTap: onTap,
      borderRadius: BorderRadius.circular(SuretyRadii.card),
      child: SuretyCard(
        child: Row(
          children: [
            Icon(
              Icons.corporate_fare_rounded,
              color: Theme.of(context).colorScheme.primary,
            ),
            const SizedBox(width: SuretySpacing.sm),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    membership.workspaceName,
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: SuretySpacing.xxs),
                  Text(
                    membership.organizationName.isEmpty
                        ? membership.roleLabel
                        : '${membership.organizationName} · ${membership.roleLabel}',
                  ),
                  if (!membership.isActive) ...[
                    const SizedBox(height: SuretySpacing.xxs),
                    SuretyChip(label: membership.status),
                  ],
                ],
              ),
            ),
            if (isActive)
              Icon(
                Icons.check_circle_rounded,
                color: Theme.of(context).colorScheme.primary,
              ),
          ],
        ),
      ),
    );
  }
}
