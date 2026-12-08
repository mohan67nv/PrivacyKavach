/// Mirrors `packages/platform/onboarding/index.ts` (ADR-0026). Template and
/// step catalogs are static reference data (no RLS/GRANT exists on
/// `platform.template_descriptors`/`platform.onboarding_steps` — this data
/// never changes at runtime, so it is compiled in rather than fetched).
library;

class TemplateDescriptor {
  const TemplateDescriptor({
    required this.id,
    required this.name,
    required this.maturity,
    required this.selectable,
    required this.description,
    required this.trialEligible,
    required this.onboardingSteps,
  });

  final String id;
  final String name;
  final String maturity;
  final bool selectable;
  final String description;
  final bool trialEligible;
  final List<String> onboardingSteps;
}

const List<TemplateDescriptor> kCanonicalTemplates = [
  TemplateDescriptor(
    id: 'individual',
    name: 'Individual',
    maturity: 'ready',
    selectable: true,
    description: 'Personal vault, privacy/security/settings',
    trialEligible: false,
    onboardingSteps: [
      'welcome',
      'privacy_explanation',
      'e2ee_explanation',
      'accessibility_choice',
      'personal_workspace_setup',
      'first_value',
    ],
  ),
  TemplateDescriptor(
    id: 'chartered_accountant',
    name: 'Chartered Accountant',
    maturity: 'ready',
    selectable: true,
    description: 'Owner/admin/staff/assistant/client roles',
    trialEligible: true,
    onboardingSteps: [
      'welcome',
      'template_choice',
      'ca_workspace_setup',
      'privacy_explanation',
      'e2ee_explanation',
      'role_permission_explanation',
      'invite_team',
      'accessibility_choice',
      'trial_eligibility',
      'first_value',
    ],
  ),
  TemplateDescriptor(
    id: 'lawyer',
    name: 'Lawyer',
    maturity: 'beta',
    selectable: true,
    description: 'Cases/clients/evidence/contracts/deadlines',
    trialEligible: true,
    onboardingSteps: [
      'welcome',
      'template_choice',
      'workspace_setup',
      'privacy_explanation',
      'e2ee_explanation',
      'role_permission_explanation',
      'invite_team',
      'accessibility_choice',
      'trial_eligibility',
      'first_value',
    ],
  ),
  TemplateDescriptor(
    id: 'financial_advisor',
    name: 'Financial Advisor',
    maturity: 'beta',
    selectable: true,
    description: 'Clients/KYC/investment/tax/insurance/reminders',
    trialEligible: true,
    onboardingSteps: [
      'welcome',
      'template_choice',
      'workspace_setup',
      'privacy_explanation',
      'e2ee_explanation',
      'role_permission_explanation',
      'invite_team',
      'accessibility_choice',
      'trial_eligibility',
      'first_value',
    ],
  ),
  TemplateDescriptor(
    id: 'sme',
    name: 'SME',
    maturity: 'beta',
    selectable: true,
    description: 'SME/MSME/Startup terminology packs',
    trialEligible: true,
    onboardingSteps: [
      'welcome',
      'template_choice',
      'workspace_setup',
      'privacy_explanation',
      'e2ee_explanation',
      'role_permission_explanation',
      'invite_team',
      'accessibility_choice',
      'trial_eligibility',
      'first_value',
    ],
  ),
  TemplateDescriptor(
    id: 'hospital',
    name: 'Hospital',
    maturity: 'preview',
    selectable: true,
    description: 'Patient/doctor/nurse/reception/billing/lab roles',
    trialEligible: false,
    onboardingSteps: [
      'welcome',
      'template_choice',
      'workspace_setup',
      'privacy_explanation',
      'e2ee_explanation',
      'role_permission_explanation',
      'invite_team',
      'accessibility_choice',
      'sector_limitations',
      'first_value',
    ],
  ),
  TemplateDescriptor(
    id: 'school',
    name: 'School',
    maturity: 'preview',
    selectable: true,
    description: 'Admin/teacher/parent/student roles',
    trialEligible: false,
    onboardingSteps: [
      'welcome',
      'template_choice',
      'workspace_setup',
      'privacy_explanation',
      'e2ee_explanation',
      'role_permission_explanation',
      'invite_team',
      'accessibility_choice',
      'sector_limitations',
      'first_value',
    ],
  ),
  TemplateDescriptor(
    id: 'enterprise',
    name: 'Enterprise',
    maturity: 'early_access',
    selectable: false,
    description: 'Departments/teams/DPO/security/compliance roles',
    trialEligible: false,
    onboardingSteps: [
      'welcome',
      'template_choice',
      'workspace_setup',
      'privacy_explanation',
      'e2ee_explanation',
      'role_permission_explanation',
      'accessibility_choice',
      'first_value',
    ],
  ),
  TemplateDescriptor(
    id: 'government',
    name: 'Government',
    maturity: 'early_access',
    selectable: false,
    description: 'Security-review and procurement intake',
    trialEligible: false,
    onboardingSteps: [
      'welcome',
      'template_choice',
      'workspace_setup',
      'privacy_explanation',
      'e2ee_explanation',
      'role_permission_explanation',
      'accessibility_choice',
      'first_value',
    ],
  ),
  TemplateDescriptor(
    id: 'custom_organization',
    name: 'Custom Organization',
    maturity: 'beta',
    selectable: true,
    description: 'Configurable terminology, roles, permissions',
    trialEligible: true,
    onboardingSteps: [
      'welcome',
      'template_choice',
      'workspace_setup',
      'privacy_explanation',
      'e2ee_explanation',
      'role_permission_explanation',
      'invite_team',
      'accessibility_choice',
      'trial_eligibility',
      'first_value',
    ],
  ),
  TemplateDescriptor(
    id: 'family',
    name: 'Family',
    maturity: 'coming_soon',
    selectable: false,
    description: 'Demand card only; V2',
    trialEligible: false,
    onboardingSteps: [],
  ),
];

List<TemplateDescriptor> selectableTemplates() =>
    kCanonicalTemplates.where((t) => t.selectable).toList(growable: false);

class OnboardingStepInfo {
  const OnboardingStepInfo({
    required this.key,
    required this.name,
    required this.description,
    required this.required,
    required this.category,
  });

  final String key;
  final String name;
  final String description;
  final bool required;
  final String category;
}

const List<OnboardingStepInfo> kOnboardingSteps = [
  OnboardingStepInfo(
    key: 'welcome',
    name: 'Welcome',
    description: 'First-run welcome screen',
    required: true,
    category: 'setup',
  ),
  OnboardingStepInfo(
    key: 'template_choice',
    name: 'Template Choice',
    description: 'Choose organization template',
    required: true,
    category: 'setup',
  ),
  OnboardingStepInfo(
    key: 'personal_workspace_setup',
    name: 'Personal Workspace',
    description: 'Configure personal vault workspace',
    required: true,
    category: 'setup',
  ),
  OnboardingStepInfo(
    key: 'ca_workspace_setup',
    name: 'CA Firm Setup',
    description: 'Configure CA firm workspace',
    required: true,
    category: 'setup',
  ),
  OnboardingStepInfo(
    key: 'workspace_setup',
    name: 'Workspace Setup',
    description: 'Configure workspace name and basics',
    required: true,
    category: 'setup',
  ),
  OnboardingStepInfo(
    key: 'privacy_explanation',
    name: 'Privacy Explanation',
    description: 'How Surety protects your data',
    required: true,
    category: 'explanation',
  ),
  OnboardingStepInfo(
    key: 'e2ee_explanation',
    name: 'E2EE Explanation',
    description: 'End-to-end encryption explained',
    required: true,
    category: 'explanation',
  ),
  OnboardingStepInfo(
    key: 'role_permission_explanation',
    name: 'Roles & Permissions',
    description: 'How roles and access control work',
    required: true,
    category: 'explanation',
  ),
  OnboardingStepInfo(
    key: 'invite_team',
    name: 'Invite Team',
    description: 'Invite team members (skippable)',
    required: false,
    category: 'setup',
  ),
  OnboardingStepInfo(
    key: 'accessibility_choice',
    name: 'Accessibility',
    description: 'Choose accessibility preferences',
    required: false,
    category: 'choice',
  ),
  OnboardingStepInfo(
    key: 'trial_eligibility',
    name: 'Trial Eligibility',
    description: 'Pro trial offer (if eligible)',
    required: false,
    category: 'choice',
  ),
  OnboardingStepInfo(
    key: 'sector_limitations',
    name: 'Sector Limitations',
    description: 'Preview/known limitations notice',
    required: true,
    category: 'explanation',
  ),
  OnboardingStepInfo(
    key: 'first_value',
    name: 'First Value',
    description: 'Reach first meaningful action',
    required: true,
    category: 'activation',
  ),
];

OnboardingStepInfo? stepInfo(String key) =>
    kOnboardingSteps.where((s) => s.key == key).firstOrNull;

bool isStepRequired(String key) => stepInfo(key)?.required ?? true;

bool isStepSkippable(String key) => !isStepRequired(key);

extension _FirstOrNull<T> on Iterable<T> {
  T? get firstOrNull => isEmpty ? null : first;
}

class OnboardingProgress {
  const OnboardingProgress({
    required this.status,
    this.progressId,
    this.templateId,
    this.currentStep,
    this.steps = const {},
    this.alreadyCompleted = false,
  });

  factory OnboardingProgress.fromJson(Map<String, dynamic> json) {
    final stepsJson = json['steps'];
    return OnboardingProgress(
      status: json['status'] as String? ?? 'not_started',
      progressId: json['progress_id'] as String?,
      templateId: json['template_id'] as String?,
      currentStep: json['current_step'] as String?,
      steps: stepsJson is Map
          ? stepsJson.map(
              (key, value) => MapEntry(
                key as String,
                (value as Map)['status'] as String? ?? 'pending',
              ),
            )
          : const {},
      alreadyCompleted: json['already_completed'] == true,
    );
  }

  final String status;
  final String? progressId;
  final String? templateId;
  final String? currentStep;
  final Map<String, String> steps;
  final bool alreadyCompleted;

  bool get isInProgress => status == 'in_progress';
}

class TrialEligibility {
  const TrialEligibility({
    required this.eligible,
    required this.reason,
    this.trialPlan,
    this.trialDays,
  });

  factory TrialEligibility.fromJson(Map<String, dynamic> json) =>
      TrialEligibility(
        eligible: json['eligible'] == true,
        reason: json['reason'] as String? ?? 'unknown',
        trialPlan: json['trial_plan'] as String?,
        trialDays: json['trial_days'] as int?,
      );

  final bool eligible;
  final String reason;
  final String? trialPlan;
  final int? trialDays;
}
