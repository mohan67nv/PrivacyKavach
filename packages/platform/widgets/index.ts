/**
 * packages/platform/widgets — B3 Widget Engine contract
 *
 * Defines the Widget Manifest, lifecycle, layout, and first-party catalog.
 * The single source of truth for what a widget IS and what the host expects.
 */

// ─── Widget Sizes ────────────────────────────────────────────────────────────

export type WidgetSize = 'S' | 'M' | 'L';

export const WIDGET_SIZES: readonly WidgetSize[] = ['S', 'M', 'L'] as const;

export interface WidgetSizeSpec {
  readonly minCols: number;
  readonly maxCols: number;
  readonly minRows: number;
  readonly maxRows: number;
}

export const SIZE_SPECS: Record<WidgetSize, WidgetSizeSpec> = {
  S: { minCols: 1, maxCols: 1, minRows: 1, maxRows: 1 },
  M: { minCols: 2, maxCols: 2, minRows: 1, maxRows: 2 },
  L: { minCols: 2, maxCols: 4, minRows: 2, maxRows: 4 },
};

// ─── Widget States (lifecycle state machine) ─────────────────────────────────

export type WidgetState =
  | 'hidden'
  | 'loading'
  | 'ready'
  | 'refreshing'
  | 'error'
  | 'stale';

export const WIDGET_STATES: readonly WidgetState[] = [
  'hidden',
  'loading',
  'ready',
  'refreshing',
  'error',
  'stale',
] as const;

export const WIDGET_STATE_TRANSITIONS: Record<WidgetState, readonly WidgetState[]> = {
  hidden: ['loading'],
  loading: ['ready', 'error'],
  ready: ['refreshing', 'stale', 'hidden'],
  refreshing: ['ready', 'error'],
  error: ['loading', 'hidden'],
  stale: ['loading', 'ready', 'hidden'],
};

// ─── Refresh Policies ────────────────────────────────────────────────────────

export type RefreshPolicy =
  | 'realtime'
  | 'interval'
  | 'manual'
  | 'event_driven';

export interface RefreshConfig {
  readonly policy: RefreshPolicy;
  readonly intervalMs?: number;
  readonly events?: readonly string[];
}

// ─── Widget Maturity ─────────────────────────────────────────────────────────

export type WidgetMaturity = 'ready' | 'beta' | 'preview';

// ─── Widget Category ─────────────────────────────────────────────────────────

export type WidgetCategory =
  | 'overview'
  | 'privacy'
  | 'compliance'
  | 'vault'
  | 'activity'
  | 'intelligence';

// ─── Widget Manifest (the formal contract) ───────────────────────────────────

export interface WidgetManifest {
  readonly id: string;
  readonly version: number;
  readonly name: string;
  readonly description: string;
  readonly category: WidgetCategory;
  readonly maturity: WidgetMaturity;
  readonly requiredCapabilities: readonly string[];
  readonly dataSources: readonly string[];
  readonly refreshConfig: RefreshConfig;
  readonly realtimeChannels: readonly string[];
  readonly sizes: readonly WidgetSize[];
  readonly defaultSize: WidgetSize;
  readonly supportsTheme: boolean;
  readonly supportsA11y: boolean;
  readonly states: readonly WidgetState[];
}

// ─── Layout Types ────────────────────────────────────────────────────────────

export interface WidgetPlacement {
  readonly widgetId: string;
  readonly col: number;
  readonly row: number;
  readonly width: number;
  readonly height: number;
  readonly pinned: boolean;
  readonly hidden: boolean;
}

export interface LayoutSection {
  readonly id: string;
  readonly label: string;
  readonly order: number;
  readonly collapsed: boolean;
  readonly widgets: readonly WidgetPlacement[];
}

export interface DashboardLayout {
  readonly version: number;
  readonly columns: number;
  readonly sections: readonly LayoutSection[];
}

// ─── Layout Operations ───────────────────────────────────────────────────────

export type LayoutAction =
  | { type: 'move'; widgetId: string; col: number; row: number }
  | { type: 'resize'; widgetId: string; width: number; height: number }
  | { type: 'hide'; widgetId: string }
  | { type: 'show'; widgetId: string }
  | { type: 'pin'; widgetId: string }
  | { type: 'unpin'; widgetId: string }
  | { type: 'add_section'; label: string }
  | { type: 'remove_section'; sectionId: string }
  | { type: 'reorder_section'; sectionId: string; order: number }
  | { type: 'move_to_section'; widgetId: string; sectionId: string }
  | { type: 'import'; layout: DashboardLayout }
  | { type: 'restore_default' };

// ─── Layout Validation ───────────────────────────────────────────────────────

export interface LayoutValidationError {
  readonly widgetId?: string;
  readonly sectionId?: string;
  readonly message: string;
}

export function validateLayout(
  layout: DashboardLayout,
  catalog: readonly WidgetManifest[],
): LayoutValidationError[] {
  const errors: LayoutValidationError[] = [];
  const widgetIds = new Set(catalog.map((w) => w.id));

  for (const section of layout.sections) {
    for (const placement of section.widgets) {
      if (!widgetIds.has(placement.widgetId)) {
        errors.push({
          widgetId: placement.widgetId,
          sectionId: section.id,
          message: `Unknown widget: ${placement.widgetId}`,
        });
        continue;
      }

      const manifest = catalog.find((w) => w.id === placement.widgetId)!;
      const sizeSpec = findFittingSize(manifest, placement.width, placement.height);
      if (!sizeSpec) {
        errors.push({
          widgetId: placement.widgetId,
          message: `Invalid size ${placement.width}x${placement.height} for widget ${placement.widgetId}`,
        });
      }

      if (placement.col < 0 || placement.col + placement.width > layout.columns) {
        errors.push({
          widgetId: placement.widgetId,
          message: `Widget ${placement.widgetId} overflows grid (col=${placement.col}, width=${placement.width}, columns=${layout.columns})`,
        });
      }
    }
  }

  return errors;
}

function findFittingSize(
  manifest: WidgetManifest,
  width: number,
  height: number,
): WidgetSize | null {
  for (const size of manifest.sizes) {
    const spec = SIZE_SPECS[size];
    if (
      width >= spec.minCols && width <= spec.maxCols &&
      height >= spec.minRows && height <= spec.maxRows
    ) {
      return size;
    }
  }
  return null;
}

// ─── Layout Recovery ─────────────────────────────────────────────────────────

export function recoverLayout(
  layout: DashboardLayout,
  catalog: readonly WidgetManifest[],
): DashboardLayout {
  const widgetIds = new Set(catalog.map((w) => w.id));

  const sections = layout.sections.map((section) => ({
    ...section,
    widgets: section.widgets
      .filter((p) => widgetIds.has(p.widgetId))
      .map((p) => {
        const manifest = catalog.find((w) => w.id === p.widgetId)!;
        const sizeSpec = findFittingSize(manifest, p.width, p.height);
        if (sizeSpec) return p;
        const defaultSpec = SIZE_SPECS[manifest.defaultSize];
        return { ...p, width: defaultSpec.minCols, height: defaultSpec.minRows };
      })
      .map((p) => ({
        ...p,
        col: Math.max(0, Math.min(p.col, layout.columns - p.width)),
      })),
  }));

  return { ...layout, sections };
}

// ─── First-Party Widget Catalog ──────────────────────────────────────────────

export const WIDGET_CATALOG: readonly WidgetManifest[] = [
  // ── Overview ─────────────────────────────────────────────────────────────
  {
    id: 'privacy_score',
    version: 1,
    name: 'Privacy Score',
    description: 'Overall privacy health score with trend',
    category: 'overview',
    maturity: 'ready',
    requiredCapabilities: [],
    dataSources: ['privacy_score'],
    refreshConfig: { policy: 'event_driven', events: ['document.vaulted', 'consent.granted'] },
    realtimeChannels: ['workspace_events'],
    sizes: ['S', 'M'],
    defaultSize: 'S',
    supportsTheme: true,
    supportsA11y: true,
    states: ['hidden', 'loading', 'ready', 'refreshing', 'error', 'stale'],
  },
  {
    id: 'document_summary',
    version: 1,
    name: 'Document Summary',
    description: 'Count of documents by classification',
    category: 'vault',
    maturity: 'ready',
    requiredCapabilities: ['vault.read'],
    dataSources: ['document_counts'],
    refreshConfig: { policy: 'event_driven', events: ['document.vaulted', 'document.deleted'] },
    realtimeChannels: ['workspace_events'],
    sizes: ['S', 'M'],
    defaultSize: 'M',
    supportsTheme: true,
    supportsA11y: true,
    states: ['hidden', 'loading', 'ready', 'refreshing', 'error', 'stale'],
  },
  {
    id: 'consent_status',
    version: 1,
    name: 'Consent Status',
    description: 'Active, expiring, and withdrawn consents',
    category: 'compliance',
    maturity: 'ready',
    requiredCapabilities: ['consent.read'],
    dataSources: ['consent_summary'],
    refreshConfig: { policy: 'event_driven', events: ['consent.granted', 'consent.withdrawn', 'consent.expired'] },
    realtimeChannels: ['workspace_events'],
    sizes: ['S', 'M', 'L'],
    defaultSize: 'M',
    supportsTheme: true,
    supportsA11y: true,
    states: ['hidden', 'loading', 'ready', 'refreshing', 'error', 'stale'],
  },
  {
    id: 'compliance_overview',
    version: 1,
    name: 'Compliance Overview',
    description: 'Policy compliance status across jurisdictions',
    category: 'compliance',
    maturity: 'ready',
    requiredCapabilities: ['compliance.read'],
    dataSources: ['compliance_status'],
    refreshConfig: { policy: 'interval', intervalMs: 300_000 },
    realtimeChannels: [],
    sizes: ['M', 'L'],
    defaultSize: 'M',
    supportsTheme: true,
    supportsA11y: true,
    states: ['hidden', 'loading', 'ready', 'refreshing', 'error', 'stale'],
  },
  {
    id: 'recent_activity',
    version: 1,
    name: 'Recent Activity',
    description: 'Latest workspace events timeline',
    category: 'activity',
    maturity: 'ready',
    requiredCapabilities: ['audit.read'],
    dataSources: ['recent_events'],
    refreshConfig: { policy: 'realtime' },
    realtimeChannels: ['workspace_events'],
    sizes: ['M', 'L'],
    defaultSize: 'L',
    supportsTheme: true,
    supportsA11y: true,
    states: ['hidden', 'loading', 'ready', 'refreshing', 'error', 'stale'],
  },
  {
    id: 'quick_actions',
    version: 1,
    name: 'Quick Actions',
    description: 'Common actions for fast access',
    category: 'overview',
    maturity: 'ready',
    requiredCapabilities: [],
    dataSources: [],
    refreshConfig: { policy: 'manual' },
    realtimeChannels: [],
    sizes: ['S', 'M'],
    defaultSize: 'S',
    supportsTheme: true,
    supportsA11y: true,
    states: ['hidden', 'loading', 'ready', 'stale'],
  },
  {
    id: 'storage_usage',
    version: 1,
    name: 'Storage Usage',
    description: 'Vault storage consumption vs plan limit',
    category: 'vault',
    maturity: 'ready',
    requiredCapabilities: ['vault.read'],
    dataSources: ['storage_usage'],
    refreshConfig: { policy: 'interval', intervalMs: 600_000 },
    realtimeChannels: [],
    sizes: ['S'],
    defaultSize: 'S',
    supportsTheme: true,
    supportsA11y: true,
    states: ['hidden', 'loading', 'ready', 'refreshing', 'error', 'stale'],
  },
  {
    id: 'team_overview',
    version: 1,
    name: 'Team Overview',
    description: 'Active members and recent role changes',
    category: 'overview',
    maturity: 'ready',
    requiredCapabilities: ['team.read'],
    dataSources: ['team_summary'],
    refreshConfig: { policy: 'event_driven', events: ['membership.changed'] },
    realtimeChannels: ['workspace_events'],
    sizes: ['S', 'M'],
    defaultSize: 'S',
    supportsTheme: true,
    supportsA11y: true,
    states: ['hidden', 'loading', 'ready', 'refreshing', 'error', 'stale'],
  },
  {
    id: 'expiring_consents',
    version: 1,
    name: 'Expiring Consents',
    description: 'Consents expiring within 30 days',
    category: 'compliance',
    maturity: 'ready',
    requiredCapabilities: ['consent.read'],
    dataSources: ['expiring_consents'],
    refreshConfig: { policy: 'interval', intervalMs: 3_600_000 },
    realtimeChannels: [],
    sizes: ['M', 'L'],
    defaultSize: 'M',
    supportsTheme: true,
    supportsA11y: true,
    states: ['hidden', 'loading', 'ready', 'refreshing', 'error', 'stale'],
  },
  {
    id: 'ai_insights',
    version: 1,
    name: 'AI Insights',
    description: 'Recent AI-powered privacy recommendations',
    category: 'intelligence',
    maturity: 'beta',
    requiredCapabilities: ['copilot.access'],
    dataSources: ['ai_recommendations'],
    refreshConfig: { policy: 'event_driven', events: ['ai.generated'] },
    realtimeChannels: ['workspace_events'],
    sizes: ['M', 'L'],
    defaultSize: 'M',
    supportsTheme: true,
    supportsA11y: true,
    states: ['hidden', 'loading', 'ready', 'refreshing', 'error', 'stale'],
  },
  {
    id: 'notifications_feed',
    version: 1,
    name: 'Notifications',
    description: 'Unread notifications and alerts',
    category: 'activity',
    maturity: 'ready',
    requiredCapabilities: [],
    dataSources: ['notifications'],
    refreshConfig: { policy: 'realtime' },
    realtimeChannels: ['user_notifications'],
    sizes: ['S', 'M'],
    defaultSize: 'M',
    supportsTheme: true,
    supportsA11y: true,
    states: ['hidden', 'loading', 'ready', 'refreshing', 'error', 'stale'],
  },
  {
    id: 'data_map',
    version: 1,
    name: 'Data Map',
    description: 'Visual map of data categories and processing',
    category: 'privacy',
    maturity: 'beta',
    requiredCapabilities: ['discovery.read'],
    dataSources: ['data_map'],
    refreshConfig: { policy: 'interval', intervalMs: 600_000 },
    realtimeChannels: [],
    sizes: ['L'],
    defaultSize: 'L',
    supportsTheme: true,
    supportsA11y: true,
    states: ['hidden', 'loading', 'ready', 'refreshing', 'error', 'stale'],
  },
  {
    id: 'retention_monitor',
    version: 1,
    name: 'Retention Monitor',
    description: 'Documents approaching retention deadlines',
    category: 'compliance',
    maturity: 'ready',
    requiredCapabilities: ['compliance.read'],
    dataSources: ['retention_status'],
    refreshConfig: { policy: 'interval', intervalMs: 3_600_000 },
    realtimeChannels: [],
    sizes: ['M'],
    defaultSize: 'M',
    supportsTheme: true,
    supportsA11y: true,
    states: ['hidden', 'loading', 'ready', 'refreshing', 'error', 'stale'],
  },
  {
    id: 'scanner_history',
    version: 1,
    name: 'Scanner History',
    description: 'Recent scans and classification results',
    category: 'vault',
    maturity: 'ready',
    requiredCapabilities: [],
    dataSources: ['scan_history'],
    refreshConfig: { policy: 'event_driven', events: ['document.vaulted'] },
    realtimeChannels: ['workspace_events'],
    sizes: ['M', 'L'],
    defaultSize: 'M',
    supportsTheme: true,
    supportsA11y: true,
    states: ['hidden', 'loading', 'ready', 'refreshing', 'error', 'stale'],
  },
  {
    id: 'integration_status',
    version: 1,
    name: 'Integration Status',
    description: 'Connected service health and sync status',
    category: 'overview',
    maturity: 'beta',
    requiredCapabilities: ['integrations.read'],
    dataSources: ['connector_status'],
    refreshConfig: { policy: 'interval', intervalMs: 120_000 },
    realtimeChannels: [],
    sizes: ['S', 'M'],
    defaultSize: 'S',
    supportsTheme: true,
    supportsA11y: true,
    states: ['hidden', 'loading', 'ready', 'refreshing', 'error', 'stale'],
  },
] as const;

// ─── Default Layout ──────────────────────────────────────────────────────────

export const DEFAULT_LAYOUT: DashboardLayout = {
  version: 1,
  columns: 4,
  sections: [
    {
      id: 'overview',
      label: 'Overview',
      order: 0,
      collapsed: false,
      widgets: [
        { widgetId: 'privacy_score', col: 0, row: 0, width: 1, height: 1, pinned: true, hidden: false },
        { widgetId: 'quick_actions', col: 1, row: 0, width: 1, height: 1, pinned: false, hidden: false },
        { widgetId: 'storage_usage', col: 2, row: 0, width: 1, height: 1, pinned: false, hidden: false },
        { widgetId: 'team_overview', col: 3, row: 0, width: 1, height: 1, pinned: false, hidden: false },
      ],
    },
    {
      id: 'documents',
      label: 'Documents & Vault',
      order: 1,
      collapsed: false,
      widgets: [
        { widgetId: 'document_summary', col: 0, row: 0, width: 2, height: 1, pinned: false, hidden: false },
        { widgetId: 'scanner_history', col: 2, row: 0, width: 2, height: 1, pinned: false, hidden: false },
      ],
    },
    {
      id: 'compliance',
      label: 'Compliance & Consent',
      order: 2,
      collapsed: false,
      widgets: [
        { widgetId: 'consent_status', col: 0, row: 0, width: 2, height: 1, pinned: false, hidden: false },
        { widgetId: 'compliance_overview', col: 2, row: 0, width: 2, height: 1, pinned: false, hidden: false },
      ],
    },
    {
      id: 'activity',
      label: 'Activity',
      order: 3,
      collapsed: false,
      widgets: [
        { widgetId: 'recent_activity', col: 0, row: 0, width: 2, height: 2, pinned: false, hidden: false },
        { widgetId: 'notifications_feed', col: 2, row: 0, width: 2, height: 1, pinned: false, hidden: false },
      ],
    },
  ],
};

// ─── Resolvers ───────────────────────────────────────────────────────────────

export function resolveVisibleWidgets(
  capabilities: ReadonlySet<string>,
  showBeta: boolean,
): WidgetManifest[] {
  return WIDGET_CATALOG.filter((w) => {
    if (w.requiredCapabilities.some((cap) => !capabilities.has(cap))) {
      return false;
    }
    if (w.maturity === 'preview') return false;
    if (w.maturity === 'beta' && !showBeta) return false;
    return true;
  });
}

export function resolveLayoutWidgets(
  layout: DashboardLayout,
  capabilities: ReadonlySet<string>,
  showBeta: boolean,
): DashboardLayout {
  const visible = new Set(resolveVisibleWidgets(capabilities, showBeta).map((w) => w.id));

  return {
    ...layout,
    sections: layout.sections.map((section) => ({
      ...section,
      widgets: section.widgets.map((p) => ({
        ...p,
        hidden: p.hidden || !visible.has(p.widgetId),
      })),
    })),
  };
}

// ─── Import/Export ────────────────────────────────────────────────────────────

export interface ExportedLayout {
  readonly format: 'surety_layout_v1';
  readonly layout: DashboardLayout;
  readonly exportedAt: string;
}

export function exportLayout(layout: DashboardLayout, timestamp: string): ExportedLayout {
  return {
    format: 'surety_layout_v1',
    layout,
    exportedAt: timestamp,
  };
}

export function importLayout(data: unknown): DashboardLayout | null {
  if (
    typeof data !== 'object' || data === null ||
    !('format' in data) || (data as { format: unknown }).format !== 'surety_layout_v1' ||
    !('layout' in data)
  ) {
    return null;
  }
  return (data as ExportedLayout).layout;
}

// ─── Widget RPC Contracts ────────────────────────────────────────────────────

export const WIDGET_RPC = {
  hydrate: 'POST /dashboard/hydrate',
  getLayout: 'GET /dashboard/layout',
  saveLayout: 'PUT /dashboard/layout',
  resetLayout: 'POST /dashboard/layout/reset',
  favoriteWidget: 'POST /dashboard/widgets/:id/favorite',
  unfavoriteWidget: 'DELETE /dashboard/widgets/:id/favorite',
} as const;

// ─── Keyboard Alternatives ───────────────────────────────────────────────────

export const WIDGET_KEYBOARD_ACTIONS = {
  moveLeft: 'ArrowLeft',
  moveRight: 'ArrowRight',
  moveUp: 'ArrowUp',
  moveDown: 'ArrowDown',
  resize: 'r',
  pin: 'p',
  hide: 'h',
  refresh: 'Enter',
  details: 'Space',
} as const;

// ─── Summary counts ──────────────────────────────────────────────────────────

export const CATALOG_COUNT = WIDGET_CATALOG.length;
export const CATEGORY_COUNT = new Set(WIDGET_CATALOG.map((w) => w.category)).size;
export const READY_COUNT = WIDGET_CATALOG.filter((w) => w.maturity === 'ready').length;
export const BETA_COUNT = WIDGET_CATALOG.filter((w) => w.maturity === 'beta').length;
