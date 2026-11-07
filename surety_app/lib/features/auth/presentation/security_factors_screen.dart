import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/platform/platform_failure.dart';
import '../../../core/theme/surety_tokens.dart';
import '../../../core/widgets/surety_components.dart';
import '../application/identity_session_controller.dart';
import '../data/identity_models.dart';
import '../data/identity_repository.dart';
import 'reauth_sheet.dart';

String _labelFor(AuthFactorKind kind) => switch (kind) {
  AuthFactorKind.otpPhone => 'SMS code',
  AuthFactorKind.otpEmail => 'Email code',
  AuthFactorKind.passkey => 'Passkey',
  AuthFactorKind.biometric => 'Biometric unlock',
};

IconData _iconFor(AuthFactorKind kind) => switch (kind) {
  AuthFactorKind.otpPhone => Icons.sms_outlined,
  AuthFactorKind.otpEmail => Icons.email_outlined,
  AuthFactorKind.passkey => Icons.key_outlined,
  AuthFactorKind.biometric => Icons.fingerprint_outlined,
};

/// "Sign-in methods" — S1.1's factor list + revoke, gated by reauth per
/// `platform.sensitive_actions['revoke_factor']`. SF-1/SF-2 (secure fallback)
/// are enforced by the database; this screen only disables the button early
/// so the user never sees a raw constraint-violation error.
class SecurityFactorsScreen extends ConsumerStatefulWidget {
  const SecurityFactorsScreen({super.key});

  @override
  ConsumerState<SecurityFactorsScreen> createState() =>
      _SecurityFactorsScreenState();
}

class _SecurityFactorsScreenState
    extends ConsumerState<SecurityFactorsScreen> {
  Future<List<AuthFactorInfo>>? _future;

  @override
  void initState() {
    super.initState();
    _reload();
  }

  void _reload() {
    final repository = ref.read(identityRepositoryProvider);
    // See the matching comment in sessions_devices_screen.dart: `.ignore()`
    // prevents a synchronous repository rejection from being flagged as an
    // unhandled future before FutureBuilder attaches its own listener.
    final future = repository?.listFactors() ?? Future.value(const []);
    future.ignore();
    setState(() {
      _future = future;
    });
  }

  Future<void> _revoke(String factorId) async {
    final repository = ref.read(identityRepositoryProvider);
    if (repository == null) return;
    final confirmed = await requestReauth(
      context,
      ref,
      action: 'revoke_factor',
    );
    if (!confirmed) return;
    try {
      await repository.revokeFactor(factorId);
      _reload();
    } on PlatformFailure catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text(error.safeMessage)));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    // Ensures the platform session id is resolved before a revoke action
    // needs it for `require_reauth` — see identitySessionControllerProvider.
    ref.watch(identitySessionControllerProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('Sign-in methods')),
      body: FutureBuilder<List<AuthFactorInfo>>(
        future: _future,
        builder: (context, snapshot) {
          if (snapshot.connectionState != ConnectionState.done) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            return SuretyStateView(
              kind: SuretyStateKind.error,
              title: 'Could not load your sign-in methods',
              message: 'Please try again.',
              actionLabel: 'Retry',
              onAction: _reload,
            );
          }
          final factors = snapshot.data ?? const [];
          return ListView(
            padding: const EdgeInsets.all(SuretySpacing.md),
            children: [
              for (final factor in factors)
                Padding(
                  padding: const EdgeInsets.only(bottom: SuretySpacing.sm),
                  child: _FactorTile(
                    factor: factor,
                    blocked: blockedReasonForRevoke(factors, factor.id),
                    onRevoke: () => _revoke(factor.id),
                  ),
                ),
            ],
          );
        },
      ),
    );
  }
}

class _FactorTile extends StatelessWidget {
  const _FactorTile({
    required this.factor,
    required this.blocked,
    required this.onRevoke,
  });

  final AuthFactorInfo factor;
  final FactorRevokeBlockReason? blocked;
  final VoidCallback onRevoke;

  @override
  Widget build(BuildContext context) {
    return SuretyCard(
      child: Row(
        children: [
          Icon(_iconFor(factor.kind), color: Theme.of(context).colorScheme.primary),
          const SizedBox(width: SuretySpacing.sm),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  _labelFor(factor.kind),
                  style: Theme.of(context).textTheme.titleMedium,
                ),
                const SizedBox(height: SuretySpacing.xxs),
                Text('Added ${relativeTime(factor.enrolledAt)}'),
              ],
            ),
          ),
          IconButton(
            tooltip: switch (blocked) {
              FactorRevokeBlockReason.lastFactor =>
                'This is your only sign-in method',
              FactorRevokeBlockReason.wouldStrandBiometric =>
                'Remove biometric unlock first',
              null => 'Remove this sign-in method',
            },
            onPressed: blocked == null ? onRevoke : null,
            icon: const Icon(Icons.delete_outline_rounded),
          ),
        ],
      ),
    );
  }
}
