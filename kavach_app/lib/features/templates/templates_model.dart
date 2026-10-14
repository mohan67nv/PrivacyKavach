/// Platform S5.3 — Templates + Themes D2 Maturity models

// ─── Enums ───────────────────────────────────────────────────────────────────

enum TemplateId {
  individual,
  ca,
  lawyer,
  financialAdvisor,
  sme,
  hospital,
  school,
  enterprise,
  government,
  customOrganization,
  family,
}

enum TemplateMaturity { ready, beta, preview, earlyAccess, comingSoon }

enum SelectabilityMode { selectable, contact, notSelectable }

enum SeedPackStatus { available, generating, applied, failed }

enum ThemeId {
  light,
  dark,
  wiseGreen,
  highContrast,
  obsidian,
  terracotta,
  forest,
  ocean,
  royalPurple,
}

enum CoBrandMode { none, logoOnly, logoAndColors, fullCustom }

// ─── Models ──────────────────────────────────────────────────────────────────

class TerminologyEntry {
  final String key;
  final String label;
  final String plural;

  const TerminologyEntry({
    required this.key,
    required this.label,
    required this.plural,
  });
}

class TemplateContract {
  final String id;
  final String workspaceId;
  final TemplateId templateId;
  final TemplateMaturity maturity;
  final SelectabilityMode selectability;
  final List<String> capabilities;
  final List<String> roles;
  final List<String> permissions;
  final List<TerminologyEntry> terminology;
  final List<String> onboardingSteps;
  final List<String> navSections;
  final List<String> defaultWidgets;
  final List<String> quickActions;
  final List<String> workflows;
  final List<String> reports;
  final List<String> policyDefaults;
  final ThemeId theme;
  final List<String> localization;
  final List<String> knownLimitations;

  const TemplateContract({
    required this.id,
    required this.workspaceId,
    required this.templateId,
    required this.maturity,
    required this.selectability,
    required this.capabilities,
    required this.roles,
    required this.permissions,
    required this.terminology,
    required this.onboardingSteps,
    required this.navSections,
    required this.defaultWidgets,
    required this.quickActions,
    required this.workflows,
    required this.reports,
    required this.policyDefaults,
    required this.theme,
    required this.localization,
    required this.knownLimitations,
  });

  bool get isSelectable => selectability == SelectabilityMode.selectable;
  bool get isReady => maturity == TemplateMaturity.ready;
  bool get isBeta => maturity == TemplateMaturity.beta;
  bool get isPreview => maturity == TemplateMaturity.preview;
  bool get isEarlyAccess => maturity == TemplateMaturity.earlyAccess;
  bool get isComingSoon => maturity == TemplateMaturity.comingSoon;
  bool get hasLimitations => knownLimitations.isNotEmpty;
  bool get isAvailable => selectability != SelectabilityMode.notSelectable;
}

class SeedPack {
  final String id;
  final String workspaceId;
  final TemplateId templateId;
  final SeedPackStatus status;
  final int version;
  final DateTime? appliedAt;
  final String? failedReason;

  const SeedPack({
    required this.id,
    required this.workspaceId,
    required this.templateId,
    required this.status,
    required this.version,
    this.appliedAt,
    this.failedReason,
  });

  bool get isApplied => status == SeedPackStatus.applied;
  bool get isFailed => status == SeedPackStatus.failed;
  bool get isGenerating => status == SeedPackStatus.generating;
  bool get isAvailable => status == SeedPackStatus.available;
  bool get hasError => failedReason != null && failedReason!.isNotEmpty;
}

class ThemeMaturityEntry {
  final String id;
  final ThemeId themeId;
  final TemplateMaturity maturity;
  final double a11yScore;
  final bool contrastAAPass;
  final bool contrastAAAPass;

  const ThemeMaturityEntry({
    required this.id,
    required this.themeId,
    required this.maturity,
    required this.a11yScore,
    required this.contrastAAPass,
    required this.contrastAAAPass,
  });

  bool get isReady => maturity == TemplateMaturity.ready;
  bool get meetsMinimumA11y => a11yScore >= 80.0;
  bool get isFullyAccessible => contrastAAPass && contrastAAAPass;
}

class CobrandConfig {
  final String id;
  final String workspaceId;
  final CoBrandMode mode;
  final String? logoUrl;
  final String? primaryColor;
  final String? secondaryColor;
  final double? contrastRatio;
  final bool meetsContrastAA;

  const CobrandConfig({
    required this.id,
    required this.workspaceId,
    required this.mode,
    this.logoUrl,
    this.primaryColor,
    this.secondaryColor,
    this.contrastRatio,
    required this.meetsContrastAA,
  });

  bool get hasCustomColors =>
      mode == CoBrandMode.logoAndColors || mode == CoBrandMode.fullCustom;
  bool get hasLogo =>
      mode != CoBrandMode.none && logoUrl != null && logoUrl!.isNotEmpty;
  bool get isFullCustom => mode == CoBrandMode.fullCustom;
  bool get isNone => mode == CoBrandMode.none;
}

// ─── Riverpod Providers (stub signatures) ────────────────────────────────────

// In a full Riverpod setup these would be:
// final templateContractProvider = FutureProvider.family<TemplateContract?, TemplateId>(...);
// final seedPackProvider = FutureProvider.family<SeedPack?, String>(...);
// final themeMaturityProvider = FutureProvider<List<ThemeMaturityEntry>>(...);
// final cobrandConfigProvider = FutureProvider.family<CobrandConfig?, String>(...);
// final terminologyProvider = FutureProvider.family<List<TerminologyEntry>, TemplateId>(...);
