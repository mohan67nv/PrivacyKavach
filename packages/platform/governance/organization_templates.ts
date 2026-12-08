import type { Maturity, Availability } from "./maturities.ts";

export interface OrganizationTemplateDefinition {
  id: string;
  name: string;
  maturity: Maturity | "COMING_SOON";
  availability: Availability;
  selectable: boolean;
  aliases: readonly string[];
  seedRoles: readonly string[];
}

/** Canonical 11-entry launch matrix from master plan §20.7.1. */
export const ORGANIZATION_TEMPLATE_CATALOG = [
  { id: "individual", name: "Individual", maturity: "READY", availability: "DEFAULT", selectable: true, aliases: [], seedRoles: ["owner"] },
  { id: "chartered-accountant", name: "Chartered Accountant", maturity: "READY", availability: "DEFAULT", selectable: true, aliases: ["CA Firm"], seedRoles: ["owner", "admin", "staff", "assistant", "client"] },
  { id: "lawyer", name: "Lawyer", maturity: "BETA", availability: "DEFAULT", selectable: true, aliases: ["Law Firm"], seedRoles: ["owner", "admin", "lawyer", "assistant", "client"] },
  { id: "financial-advisor", name: "Financial Advisor", maturity: "BETA", availability: "DEFAULT", selectable: true, aliases: ["Advisor"], seedRoles: ["owner", "advisor", "assistant", "client"] },
  { id: "sme", name: "SME", maturity: "BETA", availability: "DEFAULT", selectable: true, aliases: ["MSME", "Startup"], seedRoles: ["owner", "admin", "manager", "staff", "vendor", "customer"] },
  { id: "hospital", name: "Hospital", maturity: "PREVIEW", availability: "LABS", selectable: true, aliases: ["Clinic"], seedRoles: ["owner", "admin", "doctor", "nurse", "reception", "billing", "lab", "patient"] },
  { id: "school", name: "School", maturity: "PREVIEW", availability: "LABS", selectable: true, aliases: ["College", "University"], seedRoles: ["owner", "admin", "teacher", "parent", "student"] },
  { id: "enterprise", name: "Enterprise", maturity: "EARLY_ACCESS", availability: "CONTACT", selectable: false, aliases: [], seedRoles: ["owner", "admin", "dpo", "security-admin", "compliance-officer", "manager", "staff"] },
  { id: "government", name: "Government", maturity: "EARLY_ACCESS", availability: "CONTACT", selectable: false, aliases: [], seedRoles: ["owner", "admin", "security-admin", "compliance-officer", "staff"] },
  { id: "custom-organization", name: "Custom Organization", maturity: "BETA", availability: "DEFAULT", selectable: true, aliases: ["NGO", "Trust", "Real Estate", "Insurance", "HR Agency", "Consulting"], seedRoles: ["owner", "admin", "manager", "staff", "external-partner", "client"] },
  { id: "family", name: "Family", maturity: "COMING_SOON", availability: "COMING_SOON", selectable: false, aliases: [], seedRoles: [] },
] as const satisfies readonly OrganizationTemplateDefinition[];

export type OrganizationTemplateId = (typeof ORGANIZATION_TEMPLATE_CATALOG)[number]["id"];
