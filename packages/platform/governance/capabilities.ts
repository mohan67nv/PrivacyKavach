import type { Maturity } from "./maturities.ts";

export interface CapabilityDefinition {
  id: string;
  name: string;
  maturity: Maturity | "MIXED";
  sprint: string;
  engines: readonly string[];
}

/** The frozen 19-capability launch catalog from master plan §20.7.2. */
export const CAPABILITY_CATALOG = [
  { id: "mission-control", name: "Dashboard / Mission Control", maturity: "READY", sprint: "S2.5", engines: ["B3", "B8", "B6", "B7", "A2"] },
  { id: "vault", name: "Vault", maturity: "READY", sprint: "S2.2", engines: ["A1", "A6", "A2", "B9", "A4"] },
  { id: "scanner", name: "Scanner", maturity: "READY", sprint: "S2.1", engines: ["A3", "B6", "A6", "A5", "A2"] },
  { id: "discovery", name: "Discovery", maturity: "BETA", sprint: "S3.4", engines: ["A3", "A1", "A2", "B6"] },
  { id: "privacy-center", name: "Privacy Center", maturity: "READY", sprint: "S2.4", engines: ["B8", "B7", "A5", "B6", "A6"] },
  { id: "security-center", name: "Security Center", maturity: "BETA", sprint: "S4.7", engines: ["B2", "B9", "A2", "A6"] },
  { id: "consent-center", name: "Consent Center", maturity: "READY", sprint: "S2.3", engines: ["A5", "A2", "A1", "C3", "B5"] },
  { id: "compliance-center", name: "Compliance Center", maturity: "READY", sprint: "S4.4", engines: ["A5", "A6", "B7", "C2", "A2", "A1"] },
  { id: "reports", name: "Reports", maturity: "READY", sprint: "S4.5", engines: ["C2", "A2", "A6", "A1", "C3"] },
  { id: "copilot", name: "Copilot", maturity: "BETA", sprint: "S3.2", engines: ["B6", "A5", "A1", "C1"] },
  { id: "organizations-workspaces-rbac", name: "Organizations, Workspaces and RBAC", maturity: "READY", sprint: "S1.2", engines: ["B2", "A1", "A4", "A2"] },
  { id: "integrations", name: "Integrations", maturity: "MIXED", sprint: "S5.2", engines: ["A3", "A1", "A2", "B5"] },
  { id: "policies", name: "Policies", maturity: "BETA", sprint: "S3.4", engines: ["B7", "A2", "A5", "A6"] },
  { id: "audit", name: "Audit", maturity: "READY", sprint: "S4.6", engines: ["A2", "A1", "C2", "B9"] },
  { id: "evidence", name: "Evidence", maturity: "BETA", sprint: "S4.5", engines: ["C2", "A2", "A6", "A1"] },
  { id: "notifications-inbox-messaging", name: "Notifications, Inbox and Messaging", maturity: "READY", sprint: "S2.6", engines: ["B5", "B2", "A1", "A2", "B9", "C3"] },
  { id: "search", name: "Search", maturity: "MIXED", sprint: "S3.3", engines: ["B4", "A2", "A1", "B6"] },
  { id: "settings-labs-profile", name: "Settings, Labs and Profile", maturity: "READY", sprint: "S1.8", engines: ["A4", "A1", "B1", "B3"] },
  { id: "widget-gallery", name: "First-party Widget Gallery", maturity: "READY", sprint: "S1.7", engines: ["B3", "A4", "A1", "A2"] },
] as const satisfies readonly CapabilityDefinition[];

export type CapabilityId = (typeof CAPABILITY_CATALOG)[number]["id"];
