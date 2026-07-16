import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/platform/platform_failure.dart';
import '../../../core/theme/surety_tokens.dart';
import '../../../core/widgets/surety_components.dart';
import '../application/identity_session_controller.dart';
import '../data/identity_models.dart';
import '../data/identity_repository.dart';

/// The "where am I signed in?" screen (S1.1 exit criterion: sessions/devices,
/// revoke). Session revoke does not require step-up — only `revoke_factor`,
/// `remote_wipe` and other destructive actions listed in
/// `platform.sensitive_actions` do.
class SessionsDevicesScreen extends ConsumerStatefulWidget {
  const SessionsDevicesScreen({super.key});

  @override
  ConsumerState<SessionsDevicesScreen> createState() =>
      _SessionsDevicesScreenState();
}

class _SessionsDevicesScreenState
    extends ConsumerState<SessionsDevicesScreen> {
  Future<List<AuthSessionInfo>>? _future;

  @override
  void initState() {
    super.initState();
    _reload();
  }

  void _reload() {
    final repository = ref.read(identityRepositoryProvider);
    // FutureBuilder attaches its listener a frame after this future is
    // created; `.ignore()` prevents a synchronous rejection from being
    // flagged as unhandled in that gap without affecting what FutureBuilder
    // observes.
    final future = repository?.listSessions() ?? Future.value(const []);
    future.ignore();
    setState(() {
      _future = future;
    });
  }

  Future<void> _revoke(String sessionId) async {
    final repository = ref.read(identityRepositoryProvider);
    if (repository == null) return;
    try {
      await repository.revokeSession(sessionId);
      _reload();
    } on PlatformFailure catch (error) {
      if (mounted) _showError(error.safeMessage);
    }
  }

  Future<void> _revokeAllOthers(String currentSessionId) async {
    final repository = ref.read(identityRepositoryProvider);
    if (repository == null) return;
    try {
      await repository.revokeAllSessions(exceptSessionId: currentSessionId);
      _reload();
    } on PlatformFailure catch (error) {
      if (mounted) _showError(error.safeMessage);
    }
  }

  void _showError(String message) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
  }

  @override
  Widget build(BuildContext context) {
    final currentSessionId = ref.watch(identitySessionControllerProvider).value;

    return Scaffold(
      appBar: AppBar(title: const Text('Sessions & devices')),
      body: FutureBuilder<List<AuthSessionInfo>>(
        future: _future,
        builder: (context, snapshot) {
          if (snapshot.connectionState != ConnectionState.done) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            return SuretyStateView(
              kind: SuretyStateKind.error,
              title: 'Could not load your sessions',
              message: 'Please try again.',
              actionLabel: 'Retry',
              onAction: _reload,
            );
          }
          final sessions = snapshot.data ?? const [];
          if (sessions.isEmpty) {
            return const SuretyStateView(
              kind: SuretyStateKind.empty,
              title: 'No active sessions',
              message: 'Sign in again to start a new session.',
            );
          }
          return ListView(
            padding: const EdgeInsets.all(SuretySpacing.md),
            children: [
              for (final session in sessions)
                Padding(
                  padding: const EdgeInsets.only(bottom: SuretySpacing.sm),
                  child: _SessionTile(
                    session: session,
                    isCurrent: session.id == currentSessionId,
                    onRevoke: session.id == currentSessionId
                        ? null
                        : () => _revoke(session.id),
                  ),
                ),
              if (currentSessionId != null && sessions.length > 1) ...[
                const SizedBox(height: SuretySpacing.sm),
                SuretyButton(
                  label: 'Sign out of all other devices',
                  style: SuretyButtonStyle.destructive,
                  onPressed: () => _revokeAllOthers(currentSessionId),
                ),
              ],
            ],
          );
        },
      ),
    );
  }
}

class _SessionTile extends StatelessWidget {
  const _SessionTile({
    required this.session,
    required this.isCurrent,
    required this.onRevoke,
  });

  final AuthSessionInfo session;
  final bool isCurrent;
  final VoidCallback? onRevoke;

  @override
  Widget build(BuildContext context) {
    return SuretyCard(
      child: Row(
        children: [
          Icon(
            Icons.smartphone_outlined,
            color: Theme.of(context).colorScheme.primary,
          ),
          const SizedBox(width: SuretySpacing.sm),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Text(
                      isCurrent ? 'This device' : 'Another session',
                      style: Theme.of(context).textTheme.titleMedium,
                    ),
                    if (isCurrent) ...[
                      const SizedBox(width: SuretySpacing.xxs),
                      const SuretyChip(label: 'Current', selected: true),
                    ],
                  ],
                ),
                const SizedBox(height: SuretySpacing.xxs),
                Text('Last active ${relativeTime(session.lastSeenAt)}'),
              ],
            ),
          ),
          if (onRevoke != null)
            IconButton(
              tooltip: 'Sign out this session',
              onPressed: onRevoke,
              icon: const Icon(Icons.logout_rounded),
            ),
        ],
      ),
    );
  }
}
