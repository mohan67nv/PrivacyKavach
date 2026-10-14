import 'package:test/test.dart';
import 'package:kavach_app/features/templates/templates_model.dart';

void main() {
  // ─── Template IDs ──────────────────────────────────────────────────────────
  group('TemplateId', () {
    test('has 11 values', () {
      expect(TemplateId.values.length, 11);
    });

    test('includes all canonical templates', () {
      expect(TemplateId.values, contains(TemplateId.individual));
      expect(TemplateId.values, contains(TemplateId.ca));
      expect(TemplateId.values, contains(TemplateId.lawyer));
      expect(TemplateId.values, contains(TemplateId.financialAdvisor));
      expect(TemplateId.values, contains(TemplateId.sme));
      expect(TemplateId.values, contains(TemplateId.hospital));
      expect(TemplateId.values, contains(TemplateId.school));
      expect(TemplateId.values, contains(TemplateId.enterprise));
      expect(TemplateId.values, contains(TemplateId.government));
      expect(TemplateId.values, contains(TemplateId.customOrganization));
      expect(TemplateId.values, contains(TemplateId.family));
    });
  });

  // ─── Template Maturity ─────────────────────────────────────────────────────
  group('TemplateMaturity', () {
    test('has 5 values', () {
      expect(TemplateMaturity.values.length, 5);
    });
  });

  // ─── Selectability ─────────────────────────────────────────────────────────
  group('SelectabilityMode', () {
    test('has 3 values', () {
      expect(SelectabilityMode.values.length, 3);
    });
  });

  // ─── Seed Pack Status ──────────────────────────────────────────────────────
  group('SeedPackStatus', () {
    test('has 4 values', () {
      expect(SeedPackStatus.values.length, 4);
    });
  });

  // ─── Theme IDs ─────────────────────────────────────────────────────────────
  group('ThemeId', () {
    test('has 9 values', () {
      expect(ThemeId.values.length, 9);
    });

    test('includes original 5 plus 4 new', () {
      expect(ThemeId.values, contains(ThemeId.light));
      expect(ThemeId.values, contains(ThemeId.dark));
      expect(ThemeId.values, contains(ThemeId.wiseGreen));
      expect(ThemeId.values, contains(ThemeId.highContrast));
      expect(ThemeId.values, contains(ThemeId.obsidian));
      expect(ThemeId.values, contains(ThemeId.terracotta));
      expect(ThemeId.values, contains(ThemeId.forest));
      expect(ThemeId.values, contains(ThemeId.ocean));
      expect(ThemeId.values, contains(ThemeId.royalPurple));
    });
  });

  // ─── CoBrandMode ──────────────────────────────────────────────────────────
  group('CoBrandMode', () {
    test('has 4 values', () {
      expect(CoBrandMode.values.length, 4);
    });
  });

  // ─── TemplateContract ──────────────────────────────────────────────────────
  group('TemplateContract', () {
    final readyContract = TemplateContract(
      id: 'tc1', workspaceId: 'w1', templateId: TemplateId.individual,
      maturity: TemplateMaturity.ready, selectability: SelectabilityMode.selectable,
      capabilities: ['documents', 'consent'], roles: ['owner'],
      permissions: ['read', 'write'], terminology: [],
      onboardingSteps: ['welcome'], navSections: ['home', 'settings'],
      defaultWidgets: ['privacy_score'], quickActions: ['scan'],
      workflows: ['onboarding'], reports: ['privacy_summary'],
      policyDefaults: ['dpdpa_individual'], theme: ThemeId.light,
      localization: ['en'], knownLimitations: [],
    );

    final betaContract = TemplateContract(
      id: 'tc2', workspaceId: 'w1', templateId: TemplateId.lawyer,
      maturity: TemplateMaturity.beta, selectability: SelectabilityMode.selectable,
      capabilities: ['documents'], roles: ['partner', 'client'],
      permissions: ['read'], terminology: [],
      onboardingSteps: ['welcome'], navSections: ['home'],
      defaultWidgets: ['case_overview'], quickActions: [],
      workflows: [], reports: [],
      policyDefaults: [], theme: ThemeId.dark,
      localization: ['en'], knownLimitations: ['No offline sync'],
    );

    final familyContract = TemplateContract(
      id: 'tc3', workspaceId: 'w1', templateId: TemplateId.family,
      maturity: TemplateMaturity.comingSoon, selectability: SelectabilityMode.notSelectable,
      capabilities: [], roles: ['head', 'adult'],
      permissions: [], terminology: [],
      onboardingSteps: [], navSections: ['home'],
      defaultWidgets: [], quickActions: [],
      workflows: [], reports: [],
      policyDefaults: [], theme: ThemeId.light,
      localization: ['en'], knownLimitations: ['Feature not yet available'],
    );

    test('isSelectable returns true for selectable', () {
      expect(readyContract.isSelectable, true);
    });

    test('isReady returns true for ready maturity', () {
      expect(readyContract.isReady, true);
      expect(betaContract.isReady, false);
    });

    test('isBeta returns true for beta maturity', () {
      expect(betaContract.isBeta, true);
    });

    test('isComingSoon returns true for family', () {
      expect(familyContract.isComingSoon, true);
    });

    test('isAvailable returns false for not_selectable', () {
      expect(familyContract.isAvailable, false);
      expect(readyContract.isAvailable, true);
    });

    test('hasLimitations reflects knownLimitations list', () {
      expect(readyContract.hasLimitations, false);
      expect(betaContract.hasLimitations, true);
    });
  });

  // ─── SeedPack ──────────────────────────────────────────────────────────────
  group('SeedPack', () {
    final applied = SeedPack(
      id: 'sp1', workspaceId: 'w1', templateId: TemplateId.ca,
      status: SeedPackStatus.applied, version: 1,
      appliedAt: DateTime(2026, 7, 1),
    );

    final failed = SeedPack(
      id: 'sp2', workspaceId: 'w1', templateId: TemplateId.lawyer,
      status: SeedPackStatus.failed, version: 1,
      failedReason: 'Timeout during generation',
    );

    final available = SeedPack(
      id: 'sp3', workspaceId: 'w1', templateId: TemplateId.sme,
      status: SeedPackStatus.available, version: 1,
    );

    test('isApplied returns true when applied', () {
      expect(applied.isApplied, true);
      expect(failed.isApplied, false);
    });

    test('isFailed returns true when failed', () {
      expect(failed.isFailed, true);
      expect(applied.isFailed, false);
    });

    test('hasError returns true when failedReason is set', () {
      expect(failed.hasError, true);
      expect(available.hasError, false);
    });

    test('isAvailable returns true for available status', () {
      expect(available.isAvailable, true);
      expect(applied.isAvailable, false);
    });
  });

  // ─── CobrandConfig ────────────────────────────────────────────────────────
  group('CobrandConfig', () {
    final noConfig = CobrandConfig(
      id: 'cb1', workspaceId: 'w1', mode: CoBrandMode.none,
      meetsContrastAA: false,
    );

    final logoOnly = CobrandConfig(
      id: 'cb2', workspaceId: 'w1', mode: CoBrandMode.logoOnly,
      logoUrl: 'https://example.com/logo.png',
      meetsContrastAA: true,
    );

    final fullCustom = CobrandConfig(
      id: 'cb3', workspaceId: 'w1', mode: CoBrandMode.fullCustom,
      logoUrl: 'https://example.com/logo.png',
      primaryColor: '#1a2b3c', secondaryColor: '#ffffff',
      contrastRatio: 7.5, meetsContrastAA: true,
    );

    test('hasCustomColors for logo_and_colors and full_custom', () {
      expect(noConfig.hasCustomColors, false);
      expect(logoOnly.hasCustomColors, false);
      expect(fullCustom.hasCustomColors, true);
    });

    test('hasLogo returns true when logo URL is present', () {
      expect(noConfig.hasLogo, false);
      expect(logoOnly.hasLogo, true);
      expect(fullCustom.hasLogo, true);
    });

    test('isFullCustom', () {
      expect(fullCustom.isFullCustom, true);
      expect(logoOnly.isFullCustom, false);
    });

    test('isNone', () {
      expect(noConfig.isNone, true);
      expect(fullCustom.isNone, false);
    });

    test('meetsContrastAA reflects config', () {
      expect(fullCustom.meetsContrastAA, true);
      expect(noConfig.meetsContrastAA, false);
    });
  });
}
