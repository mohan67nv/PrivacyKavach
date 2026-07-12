export interface PurposeDefinition {
  code: string;
  description: string;
  requiresExplicitConsent: boolean;
  lawfulBases: readonly ("consent" | "contract" | "legal_obligation" | "policy_exemption")[];
}

/** Initial canonical mirror of the shipped purpose_catalog seed. */
export const PURPOSE_CATALOG = [
  { code: "ONBOARDING_KYC", description: "Identity verification and KYC compliance", requiresExplicitConsent: true, lawfulBases: ["consent", "legal_obligation"] },
  { code: "HEALTH_RECORDS", description: "Processing medical records and prescriptions", requiresExplicitConsent: true, lawfulBases: ["consent", "legal_obligation"] },
  { code: "MARKETING", description: "Promotional communications and personalized offers", requiresExplicitConsent: true, lawfulBases: ["consent"] },
  { code: "EMPLOYMENT", description: "Background checks and employment processing", requiresExplicitConsent: true, lawfulBases: ["consent", "contract", "legal_obligation"] },
  { code: "FINANCIAL_SCORING", description: "Credit scoring and loan eligibility checks", requiresExplicitConsent: true, lawfulBases: ["consent", "contract", "legal_obligation"] },
] as const satisfies readonly PurposeDefinition[];

export type PurposeCode = (typeof PURPOSE_CATALOG)[number]["code"];
