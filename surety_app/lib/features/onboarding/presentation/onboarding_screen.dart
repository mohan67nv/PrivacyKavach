import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../app/router/app_routes.dart';
import '../../../core/platform/platform_failure.dart';
import '../../../core/theme/surety_tokens.dart';
import '../../../core/widgets/surety_components.dart';
import '../../../core/workspace/workspace_context.dart';
import '../../workspace/data/workspace_repository.dart';
import '../data/onboarding_models.dart';
import '../data/onboarding_repository.dart';

enum _Phase { loading, templatePicker, wizard, error }

/// S1.4 onboarding (ADR-0026): first-run template choice, workspace setup,
/// privacy/E2EE/role explanations, optional invite/accessibility/trial
/// steps, and first-value activation. Resume checks the caller's *first*
/// membership only — a user managing an abandoned flow on a specific
/// non-first workspace isn't specifically targeted (see `KNOWN_GAPS.md`).
class OnboardingScreen extends ConsumerStatefulWidget {
  const OnboardingScreen({super.key});

  @override
  ConsumerState<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends ConsumerState<OnboardingScreen> {
  var _phase = _Phase.loading;
  String? _workspaceId;
  String? _templateId;
  String? _currentStep;
  var _loadingAction = false;
  String? _error;
  TrialEligibility? _trialEligibility;

  @override
  void initState() {
    super.initState();
    _resolveInitialState();
  }

  Future<void> _resolveInitialState() async {
    final workspaceRepository = ref.read(workspaceRepositoryProvider);
    final onboardingRepository = ref.read(onboardingRepositoryProvider);
    if (workspaceRepository == null || onboardingRepository == null) return;
    try {
      final memberships = await workspaceRepository.listMyMemberships();
      final existing = memberships.where((m) => m.isActive).firstOrNull;
      if (existing == null) {
        if (mounted) setState(() => _phase = _Phase.templatePicker);
        return;
      }
      final progress = await onboardingRepository.getProgress(
        existing.workspaceId,
      );
      if (progress.isInProgress) {
        setState(() {
          _workspaceId = existing.workspaceId;
          _templateId = progress.templateId;
          _currentStep = progress.currentStep;
          _phase = _Phase.wizard;
        });
      } else {
        setState(() => _phase = _Phase.templatePicker);
      }
    } on PlatformFailure catch (error) {
      setState(() {
        _error = error.safeMessage;
        _phase = _Phase.error;
      });
    }
  }

  Future<void> _pickTemplate(TemplateDescriptor template) async {
    final workspaceRepository = ref.read(workspaceRepositoryProvider);
    final onboardingRepository = ref.read(onboardingRepositoryProvider);
    if (workspaceRepository == null || onboardingRepository == null) return;
    setState(() {
      _loadingAction = true;
      _error = null;
    });
    try {
      final created = await workspaceRepository.createOrganization(
        '${template.name} Workspace',
      );
      final progress = await onboardingRepository.start(
        created.workspaceId,
        template.id,
      );
      setState(() {
        _workspaceId = created.workspaceId;
        _templateId = template.id;
        _currentStep = progress.currentStep;
        _phase = _Phase.wizard;
      });
    } on PlatformFailure catch (error) {
      setState(() => _error = error.safeMessage);
    } finally {
      if (mounted) setState(() => _loadingAction = false);
    }
  }

  Future<void> _advance({required bool skip}) async {
    final onboardingRepository = ref.read(onboardingRepositoryProvider);
    final workspaceId = _workspaceId;
    final step = _currentStep;
    if (onboardingRepository == null || workspaceId == null || step == null) {
      return;
    }
    setState(() {
      _loadingAction = true;
      _error = null;
    });
    try {
      final result = await onboardingRepository.completeStep(
        workspaceId,
        step,
        skip: skip,
      );
      if (result['completed'] == true) {
        await ref.read(activeWorkspaceProvider.notifier).select(workspaceId);
        if (mounted) context.go(AppRoutes.home);
        return;
      }
      setState(() => _currentStep = result['next_step'] as String?);
    } on PlatformFailure catch (error) {
      setState(() => _error = error.safeMessage);
    } finally {
      if (mounted) setState(() => _loadingAction = false);
    }
  }

  Future<void> _loadTrialEligibility() async {
    final onboardingRepository = ref.read(onboardingRepositoryProvider);
    final workspaceId = _workspaceId;
    if (onboardingRepository == null || workspaceId == null) return;
    final eligibility = await onboardingRepository.checkTrialEligibility(
      workspaceId,
    );
    if (mounted) setState(() => _trialEligibility = eligibility);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: switch (_phase) {
          _Phase.loading => const Center(child: CircularProgressIndicator()),
          _Phase.error => SuretyStateView(
            kind: SuretyStateKind.error,
            title: 'Something went wrong',
            message: _error ?? 'Please try again.',
            actionLabel: 'Retry',
            onAction: () {
              setState(() => _phase = _Phase.loading);
              _resolveInitialState();
            },
          ),
          _Phase.templatePicker => _TemplatePicker(
            loading: _loadingAction,
            error: _error,
            onSelect: _pickTemplate,
          ),
          _Phase.wizard => _buildWizard(context),
        },
      ),
    );
  }

  Widget _buildWizard(BuildContext context) {
    final step = _currentStep;
    if (step == null) {
      return const Center(child: CircularProgressIndicator());
    }
    final info = stepInfo(step);
    if (step == 'trial_eligibility' && _trialEligibility == null) {
      _loadTrialEligibility();
    }
    return _StepView(
      stepKey: step,
      info: info,
      templateId: _templateId,
      loading: _loadingAction,
      error: _error,
      trialEligibility: _trialEligibility,
      onContinue: () => _advance(skip: false),
      onSkip: isStepSkippable(step) ? () => _advance(skip: true) : null,
      onInviteTeam: () => context.push(AppRoutes.invitations),
    );
  }
}

class _TemplatePicker extends StatelessWidget {
  const _TemplatePicker({
    required this.loading,
    required this.error,
    required this.onSelect,
  });

  final bool loading;
  final String? error;
  final ValueChanged<TemplateDescriptor> onSelect;

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(SuretySpacing.lg),
      children: [
        Text(
          'Welcome to Surety',
          style: Theme.of(context).textTheme.headlineMedium,
        ),
        const SizedBox(height: SuretySpacing.xs),
        const Text('Choose the workspace that fits how you\'ll use Surety.'),
        if (error case final message?) ...[
          const SizedBox(height: SuretySpacing.sm),
          Text(message, style: TextStyle(color: Theme.of(context).colorScheme.error)),
        ],
        const SizedBox(height: SuretySpacing.lg),
        for (final template in selectableTemplates())
          Padding(
            padding: const EdgeInsets.only(bottom: SuretySpacing.sm),
            child: SuretyCard(
              child: InkWell(
                onTap: loading ? null : () => onSelect(template),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            template.name,
                            style: Theme.of(context).textTheme.titleMedium,
                          ),
                          const SizedBox(height: SuretySpacing.xxs),
                          Text(template.description),
                        ],
                      ),
                    ),
                    if (template.maturity != 'ready')
                      SuretyChip(label: template.maturity),
                  ],
                ),
              ),
            ),
          ),
      ],
    );
  }
}

class _StepView extends StatelessWidget {
  const _StepView({
    required this.stepKey,
    required this.info,
    required this.templateId,
    required this.loading,
    required this.error,
    required this.trialEligibility,
    required this.onContinue,
    required this.onSkip,
    required this.onInviteTeam,
  });

  final String stepKey;
  final OnboardingStepInfo? info;
  final String? templateId;
  final bool loading;
  final String? error;
  final TrialEligibility? trialEligibility;
  final VoidCallback onContinue;
  final VoidCallback? onSkip;
  final VoidCallback onInviteTeam;

  String get _templateName => kCanonicalTemplates
      .where((t) => t.id == templateId)
      .firstOrNull
      ?.name ??
      'this';

  String get _body => switch (stepKey) {
    'welcome' => 'Let\'s get your workspace set up in a few quick steps.',
    'template_choice' => 'Your $_templateName workspace has been created.',
    'personal_workspace_setup' ||
    'ca_workspace_setup' ||
    'workspace_setup' => 'Your workspace is ready. You can rename it later from Settings.',
    'privacy_explanation' =>
      'Surety encrypts your documents end-to-end. Only you — and anyone you explicitly '
          'share with — can ever read them.',
    'e2ee_explanation' =>
      'Your keys never leave your devices unencrypted. Even Surety cannot read your vault.',
    'role_permission_explanation' =>
      'Workspace members get roles like Owner, Admin, and Member, each with different access. '
          'You can manage this any time from Members.',
    'invite_team' => 'Invite your team now, or skip and do it later from Invitations.',
    'accessibility_choice' =>
      'You can adjust text size, contrast, and motion any time from Settings.',
    'trial_eligibility' => trialEligibility == null
        ? 'Checking trial eligibility…'
        : trialEligibility!.eligible
        ? 'You\'re eligible for a ${trialEligibility!.trialDays}-day ${trialEligibility!.trialPlan} trial.'
        : 'A trial isn\'t available right now (${trialEligibility!.reason}).',
    'sector_limitations' =>
      'This template is in preview. Some features are still being finished.',
    'first_value' => 'You\'re all set. Your workspace is ready to use.',
    _ => info?.description ?? '',
  };

  @override
  Widget build(BuildContext context) {
    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(SuretySpacing.xl),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 440),
          child: SuretyCard(
            padding: const EdgeInsets.all(SuretySpacing.xl),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  info?.name ?? stepKey,
                  textAlign: TextAlign.center,
                  style: Theme.of(context).textTheme.headlineSmall,
                ),
                const SizedBox(height: SuretySpacing.md),
                Text(_body, textAlign: TextAlign.center),
                if (stepKey == 'invite_team') ...[
                  const SizedBox(height: SuretySpacing.md),
                  SuretyButton(
                    label: 'Invite teammates',
                    icon: Icons.person_add_alt_rounded,
                    style: SuretyButtonStyle.secondary,
                    onPressed: onInviteTeam,
                  ),
                ],
                if (error case final message?) ...[
                  const SizedBox(height: SuretySpacing.sm),
                  Text(
                    message,
                    textAlign: TextAlign.center,
                    style: TextStyle(color: Theme.of(context).colorScheme.error),
                  ),
                ],
                const SizedBox(height: SuretySpacing.lg),
                SuretyButton(
                  label: stepKey == 'first_value' ? 'Go to Surety' : 'Continue',
                  loading: loading,
                  onPressed: onContinue,
                ),
                if (onSkip != null) ...[
                  const SizedBox(height: SuretySpacing.xs),
                  SuretyButton(
                    label: 'Skip',
                    style: SuretyButtonStyle.tertiary,
                    onPressed: loading ? null : onSkip,
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}

extension _FirstOrNull<T> on Iterable<T> {
  T? get firstOrNull => isEmpty ? null : first;
}
