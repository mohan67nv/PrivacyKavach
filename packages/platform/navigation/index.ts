// =============================================================================
// Platform · Navigation Engine (B1) — ADR-0028
//
// Frozen architecture (PFA §B1):
//   "Resolve the drawer/nav for (role, template, capabilities, preferences);
//    host the Command Registry; enforce the fixed group skeleton with
//    customizable order/visibility within (G5); render maturity chips."
//
// Navigation groups (D12): Core | Intelligence | Governance | Platform
// The mobile shell uses bottom nav (5 primary items) + grouped drawer.
// The dashboard shell uses a sidebar + Cmd-K palette.
//
// D15: navigation events carry item_id + workspace_id ONLY, never content.
// =============================================================================

import type { CapabilityId } from "../governance/capabilities.ts";

// ─── Nav Groups (D12) ─────────────────────────────────────────────────────────

export type NavGroup = "core" | "intelligence" | "governance" | "platform";

export const NAV_GROUPS: readonly NavGroup[] = [
  "core",
  "intelligence",
  "governance",
  "platform",
] as const;

export const NAV_GROUP_LABELS: Record<NavGroup, string> = {
  core: "Core",
  intelligence: "Intelligence",
  governance: "Governance",
  platform: "Platform",
};

// ─── Maturity ─────────────────────────────────────────────────────────────────

export type NavItemMaturity = "ready" | "beta" | "preview" | "early_access";

// ─── Nav Item Declaration ─────────────────────────────────────────────────────

export interface NavItem {
  id: string;
  group: NavGroup;
  label: string;
  icon: string;
  route: string;
  requiredCapability: CapabilityId | null;
  maturity: NavItemMaturity;
  mobileBottomNav?: boolean;
  mobileBottomNavOrder?: number;
  drawerOrder: number;
  commandId?: string;
}

// ─── The Canonical Nav Manifest ───────────────────────────────────────────────

export const NAV_MANIFEST: readonly NavItem[] = [
  // ── Core ──────────────────────────────────────────────────────────────────
  {
    id: "home",
    group: "core",
    label: "Home",
    icon: "home",
    route: "/",
    requiredCapability: "mission-control",
    maturity: "ready",
    mobileBottomNav: true,
    mobileBottomNavOrder: 0,
    drawerOrder: 0,
  },
  {
    id: "vault",
    group: "core",
    label: "Vault",
    icon: "lock",
    route: "/vault",
    requiredCapability: "vault",
    maturity: "ready",
    mobileBottomNav: true,
    mobileBottomNavOrder: 1,
    drawerOrder: 1,
  },
  {
    id: "scanner",
    group: "core",
    label: "Scanner",
    icon: "qr_code_scanner",
    route: "/scanner",
    requiredCapability: "scanner",
    maturity: "ready",
    mobileBottomNav: true,
    mobileBottomNavOrder: 2,
    drawerOrder: 2,
  },
  {
    id: "discovery",
    group: "core",
    label: "Discovery",
    icon: "search",
    route: "/discovery",
    requiredCapability: "discovery",
    maturity: "ready",
    drawerOrder: 3,
  },
  {
    id: "privacy_center",
    group: "core",
    label: "Privacy Center",
    icon: "shield",
    route: "/privacy",
    requiredCapability: "privacy-center",
    maturity: "ready",
    drawerOrder: 4,
  },
  // ── Intelligence ──────────────────────────────────────────────────────────
  {
    id: "copilot",
    group: "intelligence",
    label: "Copilot",
    icon: "smart_toy",
    route: "/copilot",
    requiredCapability: "copilot",
    maturity: "beta",
    drawerOrder: 0,
  },
  {
    id: "search",
    group: "intelligence",
    label: "Search",
    icon: "manage_search",
    route: "/search",
    requiredCapability: "search",
    maturity: "ready",
    drawerOrder: 1,
  },
  // ── Governance ────────────────────────────────────────────────────────────
  {
    id: "consent_center",
    group: "governance",
    label: "Consent Center",
    icon: "handshake",
    route: "/consent",
    requiredCapability: "consent-center",
    maturity: "ready",
    drawerOrder: 0,
  },
  {
    id: "compliance_center",
    group: "governance",
    label: "Compliance",
    icon: "verified",
    route: "/compliance",
    requiredCapability: "compliance-center",
    maturity: "ready",
    drawerOrder: 1,
  },
  {
    id: "reports",
    group: "governance",
    label: "Reports",
    icon: "summarize",
    route: "/reports",
    requiredCapability: "reports",
    maturity: "ready",
    drawerOrder: 2,
  },
  {
    id: "audit",
    group: "governance",
    label: "Audit Trail",
    icon: "history",
    route: "/audit",
    requiredCapability: "audit",
    maturity: "ready",
    drawerOrder: 3,
  },
  {
    id: "evidence",
    group: "governance",
    label: "Evidence",
    icon: "fact_check",
    route: "/evidence",
    requiredCapability: "evidence",
    maturity: "ready",
    drawerOrder: 4,
  },
  {
    id: "policies",
    group: "governance",
    label: "Policies",
    icon: "policy",
    route: "/policies",
    requiredCapability: "policies",
    maturity: "ready",
    drawerOrder: 5,
  },
  // ── Platform ──────────────────────────────────────────────────────────────
  {
    id: "settings",
    group: "platform",
    label: "Settings",
    icon: "settings",
    route: "/settings",
    requiredCapability: "settings-labs-profile",
    maturity: "ready",
    mobileBottomNav: true,
    mobileBottomNavOrder: 4,
    drawerOrder: 0,
  },
  {
    id: "team",
    group: "platform",
    label: "Team",
    icon: "group",
    route: "/team",
    requiredCapability: "organizations-workspaces-rbac",
    maturity: "ready",
    drawerOrder: 1,
  },
  {
    id: "integrations",
    group: "platform",
    label: "Integrations",
    icon: "extension",
    route: "/integrations",
    requiredCapability: "integrations",
    maturity: "beta",
    drawerOrder: 2,
  },
  {
    id: "widgets",
    group: "platform",
    label: "Widget Gallery",
    icon: "widgets",
    route: "/widgets",
    requiredCapability: "widget-gallery",
    maturity: "preview",
    drawerOrder: 3,
  },
  {
    id: "notifications",
    group: "platform",
    label: "Notifications",
    icon: "notifications",
    route: "/notifications",
    requiredCapability: "notifications-inbox-messaging",
    maturity: "ready",
    mobileBottomNav: true,
    mobileBottomNavOrder: 3,
    drawerOrder: 4,
  },
] as const;

// ─── Command Registry ─────────────────────────────────────────────────────────

export interface Command {
  id: string;
  label: string;
  keywords: string[];
  requiredCapability: CapabilityId | null;
  action: string;
  category: "navigation" | "action" | "setting";
}

export const COMMAND_REGISTRY: readonly Command[] = [
  { id: "cmd_go_home", label: "Go to Home", keywords: ["home", "dashboard", "mission control"], requiredCapability: "mission-control", action: "navigate:/", category: "navigation" },
  { id: "cmd_go_vault", label: "Go to Vault", keywords: ["vault", "documents", "files"], requiredCapability: "vault", action: "navigate:/vault", category: "navigation" },
  { id: "cmd_go_scanner", label: "Open Scanner", keywords: ["scan", "camera", "capture"], requiredCapability: "scanner", action: "navigate:/scanner", category: "navigation" },
  { id: "cmd_go_consent", label: "Go to Consent Center", keywords: ["consent", "permissions", "dpdp"], requiredCapability: "consent-center", action: "navigate:/consent", category: "navigation" },
  { id: "cmd_go_compliance", label: "Go to Compliance", keywords: ["compliance", "score", "audit"], requiredCapability: "compliance-center", action: "navigate:/compliance", category: "navigation" },
  { id: "cmd_go_reports", label: "Go to Reports", keywords: ["reports", "generate", "dpdp"], requiredCapability: "reports", action: "navigate:/reports", category: "navigation" },
  { id: "cmd_go_settings", label: "Go to Settings", keywords: ["settings", "preferences", "account"], requiredCapability: "settings-labs-profile", action: "navigate:/settings", category: "navigation" },
  { id: "cmd_go_team", label: "Go to Team", keywords: ["team", "members", "invite"], requiredCapability: "organizations-workspaces-rbac", action: "navigate:/team", category: "navigation" },
  { id: "cmd_go_privacy", label: "Go to Privacy Center", keywords: ["privacy", "rights", "data"], requiredCapability: "privacy-center", action: "navigate:/privacy", category: "navigation" },
  { id: "cmd_go_copilot", label: "Open Copilot", keywords: ["copilot", "ai", "assistant"], requiredCapability: "copilot", action: "navigate:/copilot", category: "navigation" },
  { id: "cmd_switch_theme", label: "Switch Theme", keywords: ["theme", "dark", "light", "appearance"], requiredCapability: null, action: "setting:theme", category: "setting" },
  { id: "cmd_switch_workspace", label: "Switch Workspace", keywords: ["workspace", "switch", "organization"], requiredCapability: null, action: "action:switch_workspace", category: "action" },
] as const;

// ─── Nav Resolver ─────────────────────────────────────────────────────────────

export interface NavContext {
  capabilities: ReadonlySet<CapabilityId>;
  showPreview: boolean;
}

export function resolveNav(ctx: NavContext): NavItem[] {
  return NAV_MANIFEST.filter((item) => {
    if (item.requiredCapability && !ctx.capabilities.has(item.requiredCapability)) {
      return false;
    }
    if (item.maturity === "preview" && !ctx.showPreview) {
      return false;
    }
    return true;
  }) as NavItem[];
}

export function resolveBottomNav(ctx: NavContext): NavItem[] {
  return resolveNav(ctx)
    .filter((item) => item.mobileBottomNav)
    .sort((a, b) => (a.mobileBottomNavOrder ?? 99) - (b.mobileBottomNavOrder ?? 99));
}

export function resolveDrawer(ctx: NavContext): Record<NavGroup, NavItem[]> {
  const items = resolveNav(ctx);
  const grouped: Record<NavGroup, NavItem[]> = {
    core: [],
    intelligence: [],
    governance: [],
    platform: [],
  };
  for (const item of items) {
    grouped[item.group].push(item);
  }
  for (const group of NAV_GROUPS) {
    grouped[group].sort((a, b) => a.drawerOrder - b.drawerOrder);
  }
  return grouped;
}

export function resolveCommands(ctx: NavContext): Command[] {
  return COMMAND_REGISTRY.filter((cmd) => {
    if (cmd.requiredCapability && !ctx.capabilities.has(cmd.requiredCapability)) {
      return false;
    }
    return true;
  }) as Command[];
}

export function searchCommands(query: string, ctx: NavContext): Command[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  const available = resolveCommands(ctx);
  return available.filter(
    (cmd) =>
      cmd.label.toLowerCase().includes(q) ||
      cmd.keywords.some((kw) => kw.includes(q)),
  );
}

// ─── FAB Context ──────────────────────────────────────────────────────────────

export interface FabAction {
  id: string;
  label: string;
  icon: string;
  route: string;
}

export const CONTEXTUAL_FABS: Record<string, FabAction> = {
  "/": { id: "fab_scan", label: "Scan", icon: "qr_code_scanner", route: "/scanner" },
  "/vault": { id: "fab_upload", label: "Upload", icon: "upload", route: "/vault/upload" },
  "/consent": { id: "fab_new_consent", label: "New Consent", icon: "add", route: "/consent/new" },
  "/team": { id: "fab_invite", label: "Invite", icon: "person_add", route: "/team/invite" },
  "/reports": { id: "fab_generate", label: "Generate", icon: "summarize", route: "/reports/new" },
};

export function fabForRoute(route: string): FabAction | null {
  return CONTEXTUAL_FABS[route] ?? null;
}

// ─── Navigation RPC ───────────────────────────────────────────────────────────

export const NAVIGATION_RPC = [
  "resolve_nav",
  "resolve_bottom_nav",
  "resolve_drawer",
  "resolve_commands",
  "search_commands",
  "fab_for_route",
] as const;
