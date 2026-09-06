import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/theme/design_tokens.dart';
import 'widget_model.dart';
import 'widget_resolver.dart';

class WidgetGalleryScreen extends ConsumerStatefulWidget {
  const WidgetGalleryScreen({super.key});

  @override
  ConsumerState<WidgetGalleryScreen> createState() => _WidgetGalleryScreenState();
}

class _WidgetGalleryScreenState extends ConsumerState<WidgetGalleryScreen>
    with SingleTickerProviderStateMixin {
  late final TabController _tabController;

  static const _categories = WidgetCategory.values;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: _categories.length, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final visible = ref.watch(visibleWidgetsProvider);
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Widget Gallery'),
        bottom: TabBar(
          controller: _tabController,
          isScrollable: true,
          tabs: _categories.map((c) => Tab(text: _categoryLabel(c))).toList(),
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: _categories.map((category) {
          final filtered = visible.where((w) => w.category == category).toList();
          if (filtered.isEmpty) {
            return Center(
              child: Text(
                'No widgets available',
                style: TextStyle(
                  fontSize: TypeScale.bodyMd.size,
                  color: theme.colorScheme.onSurfaceVariant,
                ),
              ),
            );
          }
          return ListView.separated(
            padding: const EdgeInsets.all(Spacing.lg),
            itemCount: filtered.length,
            separatorBuilder: (_, __) => const SizedBox(height: Spacing.md),
            itemBuilder: (context, index) => _WidgetEntry(manifest: filtered[index]),
          );
        }).toList(),
      ),
    );
  }

  String _categoryLabel(WidgetCategory category) {
    switch (category) {
      case WidgetCategory.overview:
        return 'Overview';
      case WidgetCategory.privacy:
        return 'Privacy';
      case WidgetCategory.compliance:
        return 'Compliance';
      case WidgetCategory.vault:
        return 'Vault';
      case WidgetCategory.activity:
        return 'Activity';
      case WidgetCategory.intelligence:
        return 'Intelligence';
    }
  }
}

class _WidgetEntry extends ConsumerWidget {
  final WidgetManifest manifest;

  const _WidgetEntry({required this.manifest});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final layout = ref.watch(dashboardLayoutProvider);
    final isAdded = layout.sections
        .any((s) => s.widgets.any((p) => p.widgetId == manifest.id && !p.hidden));

    return Card(
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.md)),
      child: Padding(
        padding: const EdgeInsets.all(Spacing.lg),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Flexible(
                        child: Text(
                          manifest.name,
                          style: TextStyle(
                            fontSize: TypeScale.h3.size,
                            fontWeight: TypeScale.h3.weight,
                          ),
                        ),
                      ),
                      if (manifest.maturity != WidgetMaturity.ready) ...[
                        const SizedBox(width: Spacing.sm),
                        _MaturityChip(maturity: manifest.maturity),
                      ],
                    ],
                  ),
                  const SizedBox(height: Spacing.xs),
                  Text(
                    manifest.description,
                    style: TextStyle(
                      fontSize: TypeScale.bodySm.size,
                      color: theme.colorScheme.onSurfaceVariant,
                    ),
                  ),
                  const SizedBox(height: Spacing.sm),
                  Wrap(
                    spacing: Spacing.xs,
                    children: manifest.sizes.map((s) {
                      return Chip(
                        label: Text(s.name.toUpperCase()),
                        labelStyle: TextStyle(fontSize: TypeScale.labelSm.size),
                        visualDensity: VisualDensity.compact,
                        padding: EdgeInsets.zero,
                      );
                    }).toList(),
                  ),
                ],
              ),
            ),
            const SizedBox(width: Spacing.md),
            SizedBox(
              height: TouchTarget.min,
              child: isAdded
                  ? OutlinedButton(
                      onPressed: () =>
                          ref.read(dashboardLayoutProvider.notifier).hide(manifest.id),
                      child: const Text('Hide'),
                    )
                  : FilledButton(
                      onPressed: () =>
                          ref.read(dashboardLayoutProvider.notifier).show(manifest.id),
                      child: const Text('Add'),
                    ),
            ),
          ],
        ),
      ),
    );
  }
}

class _MaturityChip extends StatelessWidget {
  final WidgetMaturity maturity;

  const _MaturityChip({required this.maturity});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isBeta = maturity == WidgetMaturity.beta;
    final color = isBeta ? theme.colorScheme.tertiary : theme.colorScheme.secondary;

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: Spacing.sm, vertical: Spacing.xxs),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.12),
        borderRadius: BorderRadius.circular(Radii.sm),
      ),
      child: Text(
        isBeta ? 'BETA' : 'PREVIEW',
        style: TextStyle(
          fontSize: TypeScale.labelSm.size,
          fontWeight: TypeScale.labelSm.weight,
          color: color,
        ),
      ),
    );
  }
}
