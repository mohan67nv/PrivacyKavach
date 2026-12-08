export const MATURITY_STATES = ["READY", "BETA", "PREVIEW", "EARLY_ACCESS"] as const;

export type Maturity = (typeof MATURITY_STATES)[number];
export type Availability = "DEFAULT" | "LABS" | "CONTACT" | "WAITLIST" | "COMING_SOON";

export interface MaturityRule {
  maturity: Maturity;
  availability: Availability;
  securityReviewRequired: true;
  description: string;
}

export const MATURITY_RULES: readonly MaturityRule[] = [
  { maturity: "READY", availability: "DEFAULT", securityReviewRequired: true, description: "Feature-complete, stable, supported, documented, accessible and performance-budget passing" },
  { maturity: "BETA", availability: "DEFAULT", securityReviewRequired: true, description: "Feature-complete with minor known gaps listed in-product and supported" },
  { maturity: "PREVIEW", availability: "LABS", securityReviewRequired: true, description: "Core workflow works with known limitations; explicit Labs opt-in" },
  { maturity: "EARLY_ACCESS", availability: "WAITLIST", securityReviewRequired: true, description: "Security-reviewed limited cohort with direct support; free while in EA" },
] as const;
