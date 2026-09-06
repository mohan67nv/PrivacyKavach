import 'package:flutter/foundation.dart';

// ─── Widget Sizes ────────────────────────────────────────────────────────────

enum WidgetSize { s, m, l }

class WidgetSizeSpec {
  final int minCols;
  final int maxCols;
  final int minRows;
  final int maxRows;
  const WidgetSizeSpec(this.minCols, this.maxCols, this.minRows, this.maxRows);
}

const kSizeSpecs = <WidgetSize, WidgetSizeSpec>{
  WidgetSize.s: WidgetSizeSpec(1, 1, 1, 1),
  WidgetSize.m: WidgetSizeSpec(2, 2, 1, 2),
  WidgetSize.l: WidgetSizeSpec(2, 4, 2, 4),
};

// ─── Widget States ───────────────────────────────────────────────────────────

enum WidgetLifecycle { hidden, loading, ready, refreshing, error, stale }

const kWidgetStateTransitions = <WidgetLifecycle, List<WidgetLifecycle>>{
  WidgetLifecycle.hidden: [WidgetLifecycle.loading],
  WidgetLifecycle.loading: [WidgetLifecycle.ready, WidgetLifecycle.error],
  WidgetLifecycle.ready: [WidgetLifecycle.refreshing, WidgetLifecycle.stale, WidgetLifecycle.hidden],
  WidgetLifecycle.refreshing: [WidgetLifecycle.ready, WidgetLifecycle.error],
  WidgetLifecycle.error: [WidgetLifecycle.loading, WidgetLifecycle.hidden],
  WidgetLifecycle.stale: [WidgetLifecycle.loading, WidgetLifecycle.ready, WidgetLifecycle.hidden],
};

// ─── Enums ───────────────────────────────────────────────────────────────────

enum WidgetMaturity { ready, beta, preview }

enum WidgetCategory { overview, privacy, compliance, vault, activity, intelligence }

enum RefreshPolicy { realtime, interval, manual, eventDriven }

// ─── Widget Manifest ─────────────────────────────────────────────────────────

@immutable
class WidgetManifest {
  final String id;
  final int version;
  final String name;
  final String description;
  final WidgetCategory category;
  final WidgetMaturity maturity;
  final List<String> requiredCapabilities;
  final List<String> dataSources;
  final RefreshPolicy refreshPolicy;
  final int? refreshIntervalMs;
  final List<String> realtimeChannels;
  final List<WidgetSize> sizes;
  final WidgetSize defaultSize;
  final bool supportsTheme;
  final bool supportsA11y;

  const WidgetManifest({
    required this.id,
    required this.version,
    required this.name,
    required this.description,
    required this.category,
    required this.maturity,
    this.requiredCapabilities = const [],
    this.dataSources = const [],
    required this.refreshPolicy,
    this.refreshIntervalMs,
    this.realtimeChannels = const [],
    required this.sizes,
    required this.defaultSize,
    this.supportsTheme = true,
    this.supportsA11y = true,
  });
}

// ─── Layout Types ────────────────────────────────────────────────────────────

@immutable
class WidgetPlacement {
  final String widgetId;
  final int col;
  final int row;
  final int width;
  final int height;
  final bool pinned;
  final bool hidden;

  const WidgetPlacement({
    required this.widgetId,
    required this.col,
    required this.row,
    required this.width,
    required this.height,
    this.pinned = false,
    this.hidden = false,
  });

  WidgetPlacement copyWith({
    String? widgetId,
    int? col,
    int? row,
    int? width,
    int? height,
    bool? pinned,
    bool? hidden,
  }) {
    return WidgetPlacement(
      widgetId: widgetId ?? this.widgetId,
      col: col ?? this.col,
      row: row ?? this.row,
      width: width ?? this.width,
      height: height ?? this.height,
      pinned: pinned ?? this.pinned,
      hidden: hidden ?? this.hidden,
    );
  }

  Map<String, dynamic> toJson() => {
        'widgetId': widgetId,
        'col': col,
        'row': row,
        'width': width,
        'height': height,
        'pinned': pinned,
        'hidden': hidden,
      };

  factory WidgetPlacement.fromJson(Map<String, dynamic> json) => WidgetPlacement(
        widgetId: json['widgetId'] as String,
        col: json['col'] as int,
        row: json['row'] as int,
        width: json['width'] as int,
        height: json['height'] as int,
        pinned: json['pinned'] as bool? ?? false,
        hidden: json['hidden'] as bool? ?? false,
      );
}

@immutable
class LayoutSection {
  final String id;
  final String label;
  final int order;
  final bool collapsed;
  final List<WidgetPlacement> widgets;

  const LayoutSection({
    required this.id,
    required this.label,
    required this.order,
    this.collapsed = false,
    this.widgets = const [],
  });

  LayoutSection copyWith({
    String? id,
    String? label,
    int? order,
    bool? collapsed,
    List<WidgetPlacement>? widgets,
  }) {
    return LayoutSection(
      id: id ?? this.id,
      label: label ?? this.label,
      order: order ?? this.order,
      collapsed: collapsed ?? this.collapsed,
      widgets: widgets ?? this.widgets,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'label': label,
        'order': order,
        'collapsed': collapsed,
        'widgets': widgets.map((w) => w.toJson()).toList(),
      };

  factory LayoutSection.fromJson(Map<String, dynamic> json) => LayoutSection(
        id: json['id'] as String,
        label: json['label'] as String,
        order: json['order'] as int,
        collapsed: json['collapsed'] as bool? ?? false,
        widgets: (json['widgets'] as List<dynamic>?)
                ?.map((e) => WidgetPlacement.fromJson(e as Map<String, dynamic>))
                .toList() ??
            [],
      );
}

@immutable
class DashboardLayout {
  final int version;
  final int columns;
  final List<LayoutSection> sections;

  const DashboardLayout({
    required this.version,
    required this.columns,
    required this.sections,
  });

  DashboardLayout copyWith({
    int? version,
    int? columns,
    List<LayoutSection>? sections,
  }) {
    return DashboardLayout(
      version: version ?? this.version,
      columns: columns ?? this.columns,
      sections: sections ?? this.sections,
    );
  }

  Map<String, dynamic> toJson() => {
        'format': 'surety_layout_v1',
        'layout': {
          'version': version,
          'columns': columns,
          'sections': sections.map((s) => s.toJson()).toList(),
        },
      };

  factory DashboardLayout.fromJson(Map<String, dynamic> json) {
    final layout = json.containsKey('layout')
        ? json['layout'] as Map<String, dynamic>
        : json;
    return DashboardLayout(
      version: layout['version'] as int,
      columns: layout['columns'] as int,
      sections: (layout['sections'] as List<dynamic>)
          .map((e) => LayoutSection.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }
}

// ─── First-Party Widget Catalog ──────────────────────────────────────────────

const kWidgetCatalog = <WidgetManifest>[
  WidgetManifest(
    id: 'privacy_score',
    version: 1,
    name: 'Privacy Score',
    description: 'Overall privacy health score with trend',
    category: WidgetCategory.overview,
    maturity: WidgetMaturity.ready,
    dataSources: ['privacy_score'],
    refreshPolicy: RefreshPolicy.eventDriven,
    realtimeChannels: ['workspace_events'],
    sizes: [WidgetSize.s, WidgetSize.m],
    defaultSize: WidgetSize.s,
  ),
  WidgetManifest(
    id: 'document_summary',
    version: 1,
    name: 'Document Summary',
    description: 'Count of documents by classification',
    category: WidgetCategory.vault,
    maturity: WidgetMaturity.ready,
    requiredCapabilities: ['vault.read'],
    dataSources: ['document_counts'],
    refreshPolicy: RefreshPolicy.eventDriven,
    realtimeChannels: ['workspace_events'],
    sizes: [WidgetSize.s, WidgetSize.m],
    defaultSize: WidgetSize.m,
  ),
  WidgetManifest(
    id: 'consent_status',
    version: 1,
    name: 'Consent Status',
    description: 'Active, expiring, and withdrawn consents',
    category: WidgetCategory.compliance,
    maturity: WidgetMaturity.ready,
    requiredCapabilities: ['consent.read'],
    dataSources: ['consent_summary'],
    refreshPolicy: RefreshPolicy.eventDriven,
    realtimeChannels: ['workspace_events'],
    sizes: [WidgetSize.s, WidgetSize.m, WidgetSize.l],
    defaultSize: WidgetSize.m,
  ),
  WidgetManifest(
    id: 'compliance_overview',
    version: 1,
    name: 'Compliance Overview',
    description: 'Policy compliance status across jurisdictions',
    category: WidgetCategory.compliance,
    maturity: WidgetMaturity.ready,
    requiredCapabilities: ['compliance.read'],
    dataSources: ['compliance_status'],
    refreshPolicy: RefreshPolicy.interval,
    refreshIntervalMs: 300000,
    sizes: [WidgetSize.m, WidgetSize.l],
    defaultSize: WidgetSize.m,
  ),
  WidgetManifest(
    id: 'recent_activity',
    version: 1,
    name: 'Recent Activity',
    description: 'Latest workspace events timeline',
    category: WidgetCategory.activity,
    maturity: WidgetMaturity.ready,
    requiredCapabilities: ['audit.read'],
    dataSources: ['recent_events'],
    refreshPolicy: RefreshPolicy.realtime,
    realtimeChannels: ['workspace_events'],
    sizes: [WidgetSize.m, WidgetSize.l],
    defaultSize: WidgetSize.l,
  ),
  WidgetManifest(
    id: 'quick_actions',
    version: 1,
    name: 'Quick Actions',
    description: 'Common actions for fast access',
    category: WidgetCategory.overview,
    maturity: WidgetMaturity.ready,
    dataSources: [],
    refreshPolicy: RefreshPolicy.manual,
    sizes: [WidgetSize.s, WidgetSize.m],
    defaultSize: WidgetSize.s,
  ),
  WidgetManifest(
    id: 'storage_usage',
    version: 1,
    name: 'Storage Usage',
    description: 'Vault storage consumption vs plan limit',
    category: WidgetCategory.vault,
    maturity: WidgetMaturity.ready,
    requiredCapabilities: ['vault.read'],
    dataSources: ['storage_usage'],
    refreshPolicy: RefreshPolicy.interval,
    refreshIntervalMs: 600000,
    sizes: [WidgetSize.s],
    defaultSize: WidgetSize.s,
  ),
  WidgetManifest(
    id: 'team_overview',
    version: 1,
    name: 'Team Overview',
    description: 'Active members and recent role changes',
    category: WidgetCategory.overview,
    maturity: WidgetMaturity.ready,
    requiredCapabilities: ['team.read'],
    dataSources: ['team_summary'],
    refreshPolicy: RefreshPolicy.eventDriven,
    realtimeChannels: ['workspace_events'],
    sizes: [WidgetSize.s, WidgetSize.m],
    defaultSize: WidgetSize.s,
  ),
  WidgetManifest(
    id: 'expiring_consents',
    version: 1,
    name: 'Expiring Consents',
    description: 'Consents expiring within 30 days',
    category: WidgetCategory.compliance,
    maturity: WidgetMaturity.ready,
    requiredCapabilities: ['consent.read'],
    dataSources: ['expiring_consents'],
    refreshPolicy: RefreshPolicy.interval,
    refreshIntervalMs: 3600000,
    sizes: [WidgetSize.m, WidgetSize.l],
    defaultSize: WidgetSize.m,
  ),
  WidgetManifest(
    id: 'ai_insights',
    version: 1,
    name: 'AI Insights',
    description: 'Recent AI-powered privacy recommendations',
    category: WidgetCategory.intelligence,
    maturity: WidgetMaturity.beta,
    requiredCapabilities: ['copilot.access'],
    dataSources: ['ai_recommendations'],
    refreshPolicy: RefreshPolicy.eventDriven,
    realtimeChannels: ['workspace_events'],
    sizes: [WidgetSize.m, WidgetSize.l],
    defaultSize: WidgetSize.m,
  ),
  WidgetManifest(
    id: 'notifications_feed',
    version: 1,
    name: 'Notifications',
    description: 'Unread notifications and alerts',
    category: WidgetCategory.activity,
    maturity: WidgetMaturity.ready,
    dataSources: ['notifications'],
    refreshPolicy: RefreshPolicy.realtime,
    realtimeChannels: ['user_notifications'],
    sizes: [WidgetSize.s, WidgetSize.m],
    defaultSize: WidgetSize.m,
  ),
  WidgetManifest(
    id: 'data_map',
    version: 1,
    name: 'Data Map',
    description: 'Visual map of data categories and processing',
    category: WidgetCategory.privacy,
    maturity: WidgetMaturity.beta,
    requiredCapabilities: ['discovery.read'],
    dataSources: ['data_map'],
    refreshPolicy: RefreshPolicy.interval,
    refreshIntervalMs: 600000,
    sizes: [WidgetSize.l],
    defaultSize: WidgetSize.l,
  ),
  WidgetManifest(
    id: 'retention_monitor',
    version: 1,
    name: 'Retention Monitor',
    description: 'Documents approaching retention deadlines',
    category: WidgetCategory.compliance,
    maturity: WidgetMaturity.ready,
    requiredCapabilities: ['compliance.read'],
    dataSources: ['retention_status'],
    refreshPolicy: RefreshPolicy.interval,
    refreshIntervalMs: 3600000,
    sizes: [WidgetSize.m],
    defaultSize: WidgetSize.m,
  ),
  WidgetManifest(
    id: 'scanner_history',
    version: 1,
    name: 'Scanner History',
    description: 'Recent scans and classification results',
    category: WidgetCategory.vault,
    maturity: WidgetMaturity.ready,
    dataSources: ['scan_history'],
    refreshPolicy: RefreshPolicy.eventDriven,
    realtimeChannels: ['workspace_events'],
    sizes: [WidgetSize.m, WidgetSize.l],
    defaultSize: WidgetSize.m,
  ),
  WidgetManifest(
    id: 'integration_status',
    version: 1,
    name: 'Integration Status',
    description: 'Connected service health and sync status',
    category: WidgetCategory.overview,
    maturity: WidgetMaturity.beta,
    requiredCapabilities: ['integrations.read'],
    dataSources: ['connector_status'],
    refreshPolicy: RefreshPolicy.interval,
    refreshIntervalMs: 120000,
    sizes: [WidgetSize.s, WidgetSize.m],
    defaultSize: WidgetSize.s,
  ),
];

// ─── Default Layout ──────────────────────────────────────────────────────────

const kDefaultLayout = DashboardLayout(
  version: 1,
  columns: 4,
  sections: [
    LayoutSection(
      id: 'overview',
      label: 'Overview',
      order: 0,
      widgets: [
        WidgetPlacement(widgetId: 'privacy_score', col: 0, row: 0, width: 1, height: 1, pinned: true),
        WidgetPlacement(widgetId: 'quick_actions', col: 1, row: 0, width: 1, height: 1),
        WidgetPlacement(widgetId: 'storage_usage', col: 2, row: 0, width: 1, height: 1),
        WidgetPlacement(widgetId: 'team_overview', col: 3, row: 0, width: 1, height: 1),
      ],
    ),
    LayoutSection(
      id: 'documents',
      label: 'Documents & Vault',
      order: 1,
      widgets: [
        WidgetPlacement(widgetId: 'document_summary', col: 0, row: 0, width: 2, height: 1),
        WidgetPlacement(widgetId: 'scanner_history', col: 2, row: 0, width: 2, height: 1),
      ],
    ),
    LayoutSection(
      id: 'compliance',
      label: 'Compliance & Consent',
      order: 2,
      widgets: [
        WidgetPlacement(widgetId: 'consent_status', col: 0, row: 0, width: 2, height: 1),
        WidgetPlacement(widgetId: 'compliance_overview', col: 2, row: 0, width: 2, height: 1),
      ],
    ),
    LayoutSection(
      id: 'activity',
      label: 'Activity',
      order: 3,
      widgets: [
        WidgetPlacement(widgetId: 'recent_activity', col: 0, row: 0, width: 2, height: 2),
        WidgetPlacement(widgetId: 'notifications_feed', col: 2, row: 0, width: 2, height: 1),
      ],
    ),
  ],
);

// ─── Helper Functions ────────────────────────────────────────────────────────

List<WidgetManifest> resolveVisibleWidgets(Set<String> capabilities, bool showBeta) {
  return kWidgetCatalog.where((w) {
    if (w.requiredCapabilities.any((cap) => !capabilities.contains(cap))) {
      return false;
    }
    if (w.maturity == WidgetMaturity.preview) return false;
    if (w.maturity == WidgetMaturity.beta && !showBeta) return false;
    return true;
  }).toList();
}

WidgetSize? _findFittingSize(WidgetManifest manifest, int width, int height) {
  for (final size in manifest.sizes) {
    final spec = kSizeSpecs[size]!;
    if (width >= spec.minCols &&
        width <= spec.maxCols &&
        height >= spec.minRows &&
        height <= spec.maxRows) {
      return size;
    }
  }
  return null;
}

List<String> validateLayout(DashboardLayout layout) {
  final errors = <String>[];
  final widgetIds = kWidgetCatalog.map((w) => w.id).toSet();

  for (final section in layout.sections) {
    for (final placement in section.widgets) {
      if (!widgetIds.contains(placement.widgetId)) {
        errors.add('Unknown widget: ${placement.widgetId}');
        continue;
      }

      final manifest = kWidgetCatalog.firstWhere((w) => w.id == placement.widgetId);
      final sizeSpec = _findFittingSize(manifest, placement.width, placement.height);
      if (sizeSpec == null) {
        errors.add(
            'Invalid size ${placement.width}x${placement.height} for widget ${placement.widgetId}');
      }

      if (placement.col < 0 || placement.col + placement.width > layout.columns) {
        errors.add(
            'Widget ${placement.widgetId} overflows grid (col=${placement.col}, width=${placement.width}, columns=${layout.columns})');
      }
    }
  }

  return errors;
}

DashboardLayout recoverLayout(DashboardLayout layout) {
  final widgetIds = kWidgetCatalog.map((w) => w.id).toSet();

  final sections = layout.sections.map((section) {
    final recovered = section.widgets
        .where((p) => widgetIds.contains(p.widgetId))
        .map((p) {
      final manifest = kWidgetCatalog.firstWhere((w) => w.id == p.widgetId);
      final sizeSpec = _findFittingSize(manifest, p.width, p.height);
      if (sizeSpec != null) return p;
      final defaultSpec = kSizeSpecs[manifest.defaultSize]!;
      return p.copyWith(width: defaultSpec.minCols, height: defaultSpec.minRows);
    }).map((p) {
      final clampedCol = p.col.clamp(0, layout.columns - p.width);
      return p.copyWith(col: clampedCol);
    }).toList();

    return section.copyWith(widgets: recovered);
  }).toList();

  return layout.copyWith(sections: sections);
}
