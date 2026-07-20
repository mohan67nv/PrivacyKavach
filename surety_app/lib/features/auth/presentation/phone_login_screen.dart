import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../app/router/app_routes.dart';
import '../../../core/platform/platform_failure.dart';
import '../../../core/theme/surety_tokens.dart';
import '../../../core/widgets/surety_components.dart';
import '../../workspace/data/workspace_repository.dart';
import '../data/phone_auth_repository.dart';

enum _LoginStep { phone, otp }

class PhoneLoginScreen extends ConsumerStatefulWidget {
  const PhoneLoginScreen({super.key});

  @override
  ConsumerState<PhoneLoginScreen> createState() => _PhoneLoginScreenState();
}

class _PhoneLoginScreenState extends ConsumerState<PhoneLoginScreen> {
  final _phone = TextEditingController();
  final _otp = TextEditingController();
  var _step = _LoginStep.phone;
  var _loading = false;
  String? _error;

  @override
  void dispose() {
    _phone.dispose();
    _otp.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final repository = ref.read(phoneAuthRepositoryProvider);
    if (repository == null) {
      setState(() => _error = 'Secure login is not configured.');
      return;
    }
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      if (_step == _LoginStep.phone) {
        await repository.sendOtp(_phone.text);
        if (mounted) setState(() => _step = _LoginStep.otp);
      } else {
        await repository.verifyOtp(_phone.text, _otp.text);
        if (!mounted) return;
        final memberships = await ref
            .read(workspaceRepositoryProvider)
            ?.listMyMemberships();
        final hasWorkspace =
            memberships?.any((m) => m.isActive) ?? true;
        if (mounted) {
          context.go(hasWorkspace ? AppRoutes.home : AppRoutes.onboarding);
        }
      }
    } on PlatformFailure catch (error) {
      if (mounted) setState(() => _error = error.safeMessage);
    } on Object {
      if (mounted) setState(() => _error = 'Login is temporarily unavailable.');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isOtp = _step == _LoginStep.otp;
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(SuretySpacing.xl),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 440),
              child: SuretyCard(
                hero: true,
                padding: const EdgeInsets.all(SuretySpacing.xl),
                child: AutofillGroup(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      const Icon(Icons.shield_outlined, size: 54),
                      const SizedBox(height: SuretySpacing.md),
                      Text(
                        'Welcome to Surety',
                        textAlign: TextAlign.center,
                        style: Theme.of(context).textTheme.headlineMedium,
                      ),
                      const SizedBox(height: SuretySpacing.xs),
                      const Text(
                        'Your Privacy. Your Control.',
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: SuretySpacing.xl),
                      if (!isOtp)
                        TextField(
                          key: const ValueKey('phone-input'),
                          controller: _phone,
                          keyboardType: TextInputType.phone,
                          autofillHints: const [AutofillHints.telephoneNumber],
                          maxLength: 10,
                          decoration: const InputDecoration(
                            labelText: 'Mobile number',
                            prefixText: '+91 ',
                          ),
                          onSubmitted: (_) => _submit(),
                        )
                      else ...[
                        Text(
                          'We sent an SMS code to +91 ${_phone.text}.',
                          textAlign: TextAlign.center,
                        ),
                        const SizedBox(height: SuretySpacing.md),
                        TextField(
                          key: const ValueKey('otp-input'),
                          controller: _otp,
                          keyboardType: TextInputType.number,
                          autofillHints: const [AutofillHints.oneTimeCode],
                          maxLength: 6,
                          textAlign: TextAlign.center,
                          decoration: const InputDecoration(
                            labelText: '6-digit SMS code',
                          ),
                          onSubmitted: (_) => _submit(),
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
                      const SizedBox(height: SuretySpacing.md),
                      SuretyButton(
                        label: isOtp ? 'Verify and continue' : 'Send SMS code',
                        icon: isOtp
                            ? Icons.verified_user_outlined
                            : Icons.sms_outlined,
                        loading: _loading,
                        onPressed: _submit,
                      ),
                      if (isOtp) ...[
                        const SizedBox(height: SuretySpacing.xs),
                        SuretyButton(
                          label: 'Use another number',
                          style: SuretyButtonStyle.tertiary,
                          onPressed: _loading
                              ? null
                              : () => setState(() {
                                  _step = _LoginStep.phone;
                                  _otp.clear();
                                  _error = null;
                                }),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
