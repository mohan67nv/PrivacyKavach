import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../app/router/app_routes.dart';
import '../../../core/platform/platform_failure.dart';
import '../../../core/theme/surety_tokens.dart';
import '../../../core/widgets/surety_components.dart';
import '../../../core/workspace/workspace_context.dart';
import '../data/invitation_models.dart';
import '../data/invitation_repository.dart';

enum _Step { enterCode, preview }

/// The invitee side of S1.3: paste an invite code, preview which workspace
/// it's for, then accept. `accept_invitation` provisions a personal vault
/// workspace automatically on first acceptance — nothing extra is needed
/// here for that; it simply appears next time the workspace switcher loads.
class AcceptInvitationScreen extends ConsumerStatefulWidget {
  const AcceptInvitationScreen({super.key});

  @override
  ConsumerState<AcceptInvitationScreen> createState() =>
      _AcceptInvitationScreenState();
}

class _AcceptInvitationScreenState
    extends ConsumerState<AcceptInvitationScreen> {
  final _token = TextEditingController();
  var _step = _Step.enterCode;
  var _loading = false;
  String? _error;
  InvitationPreview? _preview;

  @override
  void dispose() {
    _token.dispose();
    super.dispose();
  }

  Future<void> _lookUp() async {
    final repository = ref.read(invitationRepositoryProvider);
    if (repository == null) return;
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final preview = await repository.viewInvitation(_token.text.trim());
      if (mounted) {
        setState(() {
          _preview = preview;
          _step = _Step.preview;
        });
      }
    } on PlatformFailure catch (error) {
      if (mounted) setState(() => _error = error.safeMessage);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _accept() async {
    final repository = ref.read(invitationRepositoryProvider);
    if (repository == null) return;
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final accepted = await repository.acceptInvitation(_token.text.trim());
      await ref
          .read(activeWorkspaceProvider.notifier)
          .select(accepted.workspaceId);
      if (mounted) context.go(AppRoutes.home);
    } on PlatformFailure catch (error) {
      if (mounted) setState(() => _error = error.safeMessage);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final preview = _preview;
    return Scaffold(
      appBar: AppBar(title: const Text('Join a workspace')),
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(SuretySpacing.xl),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 440),
              child: SuretyCard(
                padding: const EdgeInsets.all(SuretySpacing.xl),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Icon(Icons.mail_outline_rounded, size: 48),
                    const SizedBox(height: SuretySpacing.md),
                    Text(
                      'Have an invite code?',
                      textAlign: TextAlign.center,
                      style: Theme.of(context).textTheme.headlineSmall,
                    ),
                    const SizedBox(height: SuretySpacing.md),
                    if (_step == _Step.enterCode)
                      TextField(
                        controller: _token,
                        decoration: const InputDecoration(
                          labelText: 'Invite code',
                        ),
                        maxLines: 1,
                      )
                    else if (preview != null) ...[
                      Text(
                        preview.workspaceName,
                        textAlign: TextAlign.center,
                        style: Theme.of(context).textTheme.titleLarge,
                      ),
                      const SizedBox(height: SuretySpacing.xxs),
                      Text(
                        preview.status == 'expired'
                            ? 'This invitation has expired.'
                            : 'You\'ll join this workspace.',
                        textAlign: TextAlign.center,
                      ),
                    ],
                    if (_error case final message?) ...[
                      const SizedBox(height: SuretySpacing.sm),
                      Semantics(
                        liveRegion: true,
                        child: Text(
                          message,
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            color: Theme.of(context).colorScheme.error,
                          ),
                        ),
                      ),
                    ],
                    const SizedBox(height: SuretySpacing.lg),
                    SuretyButton(
                      label: _step == _Step.enterCode ? 'Continue' : 'Accept',
                      loading: _loading,
                      onPressed: _step == _Step.enterCode
                          ? _lookUp
                          : (preview?.status == 'expired' ? null : _accept),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
