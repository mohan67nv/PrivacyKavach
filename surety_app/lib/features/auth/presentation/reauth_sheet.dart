import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../../core/backend/supabase_providers.dart';
import '../../../core/platform/platform_failure.dart';
import '../../../core/theme/surety_tokens.dart';
import '../../../core/widgets/surety_components.dart';
import '../application/identity_session_controller.dart';
import '../data/identity_models.dart';
import '../data/identity_repository.dart';

/// Gates a sensitive action (e.g. `revoke_factor`, `remote_wipe`) behind a
/// fresh AAL2 proof, per `platform.sensitive_actions` / `require_reauth`.
///
/// Returns `true` once the current session holds a fresh step-up, prompting
/// for a re-entered SMS code first if it does not. Returns `false` if the
/// user cancels or verification fails.
Future<bool> requestReauth(
  BuildContext context,
  WidgetRef ref, {
  required String action,
}) async {
  final sessionId = ref.read(identitySessionControllerProvider).value;
  final repository = ref.read(identityRepositoryProvider);
  if (sessionId == null || repository == null) return false;

  final status = await repository.requireReauth(sessionId, action);
  if (status.allowed) return true;
  if (!context.mounted) return false;

  final confirmed = await showSuretySheet<bool>(
    context: context,
    builder: (_) => _ReauthSheet(sessionId: sessionId),
  );
  return confirmed ?? false;
}

class _ReauthSheet extends ConsumerStatefulWidget {
  const _ReauthSheet({required this.sessionId});

  final String sessionId;

  @override
  ConsumerState<_ReauthSheet> createState() => _ReauthSheetState();
}

class _ReauthSheetState extends ConsumerState<_ReauthSheet> {
  final _otp = TextEditingController();
  var _sent = false;
  var _loading = false;
  String? _error;

  @override
  void dispose() {
    _otp.dispose();
    super.dispose();
  }

  String? get _phone => ref.read(supabaseClientProvider)?.auth.currentUser?.phone;

  Future<void> _sendCode() async {
    final phone = _phone;
    if (phone == null || phone.isEmpty) {
      setState(() => _error = 'No verified phone number on this account.');
      return;
    }
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      await Supabase.instance.client.functions.invoke(
        'send-otp',
        body: {'phone': phone},
      );
      if (mounted) setState(() => _sent = true);
    } on Object {
      if (mounted) {
        setState(() => _error = 'The code could not be sent. Try again.');
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _confirm() async {
    final phone = _phone;
    final repository = ref.read(identityRepositoryProvider);
    if (phone == null || repository == null) return;
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final ok = await repository.verifyReauthOtp(phone, _otp.text);
      if (!ok) {
        if (mounted) setState(() => _error = 'That code is incorrect.');
        return;
      }
      final factors = await repository.listFactors();
      final factor = factors
          .where(
            (f) =>
                f.kind == AuthFactorKind.otpPhone ||
                f.kind == AuthFactorKind.otpEmail,
          )
          .firstOrNull;
      if (factor == null) {
        if (mounted) {
          setState(() => _error = 'No verified sign-in method to confirm with.');
        }
        return;
      }
      await repository.completeReauth(widget.sessionId, factor.id);
      if (mounted) Navigator.of(context).pop(true);
    } on PlatformFailure catch (error) {
      if (mounted) setState(() => _error = error.safeMessage);
    } on Object {
      if (mounted) setState(() => _error = 'Verification failed. Try again.');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(
          SuretySpacing.lg,
          SuretySpacing.sm,
          SuretySpacing.lg,
          SuretySpacing.xl,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Icon(Icons.verified_user_outlined, size: 40),
            const SizedBox(height: SuretySpacing.sm),
            Text(
              'Confirm it’s you',
              textAlign: TextAlign.center,
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: SuretySpacing.xs),
            Text(
              'This action needs a fresh check. We’ll text a code to your '
              'phone on file.',
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: SuretySpacing.md),
            if (_sent)
              TextField(
                key: const ValueKey('reauth-otp-input'),
                controller: _otp,
                keyboardType: TextInputType.number,
                maxLength: 6,
                textAlign: TextAlign.center,
                decoration: const InputDecoration(labelText: '6-digit code'),
              ),
            if (_error case final message?) ...[
              const SizedBox(height: SuretySpacing.xs),
              Semantics(
                liveRegion: true,
                child: Text(
                  message,
                  textAlign: TextAlign.center,
                  style: TextStyle(color: Theme.of(context).colorScheme.error),
                ),
              ),
            ],
            const SizedBox(height: SuretySpacing.md),
            SuretyButton(
              label: _sent ? 'Confirm' : 'Send code',
              loading: _loading,
              onPressed: _sent ? _confirm : _sendCode,
            ),
            const SizedBox(height: SuretySpacing.xs),
            SuretyButton(
              label: 'Cancel',
              style: SuretyButtonStyle.tertiary,
              onPressed: _loading
                  ? null
                  : () => Navigator.of(context).pop(false),
            ),
          ],
        ),
      ),
    );
  }
}

extension _FirstOrNull<T> on Iterable<T> {
  T? get firstOrNull => isEmpty ? null : first;
}
