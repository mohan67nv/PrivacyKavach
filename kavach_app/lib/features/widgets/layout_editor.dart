import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/theme/design_tokens.dart';
import 'widget_model.dart';
import 'widget_resolver.dart';

class LayoutEditorScreen extends ConsumerWidget {
  const LayoutEditorScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final layout = ref.watch(dashboardLayoutProvider);
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Edit Layout'),
        actions: [
          IconButton(
            icon: const Icon(Icons.file_upload_outlined),
            tooltip: 'Import',
            onPressed: () => _importLayout(context, ref),
          ),
          IconButton(
            icon: const Icon(Icons.file_download_outlined),
            tooltip: 'Export',
            onPressed: () => _exportLayout(context, layout),
          ),
          IconButton(
            icon: const Icon(Icons.restore),
            tooltip: 'Restore Default',
            onPressed: () => _restoreDefault(context, ref),
          ),
        ],
      ),
      body: ReorderableListView.builder(
        padding: const EdgeInsets.all(Spacing.lg),
        itemCount: layout.sections.length,
        onReorder: (oldIndex, newIndex) {
          if (newIndex > oldIndex) newIndex--;
          final section = layout.sections[oldIndex];
          ref.read(dashboardLayoutProvider.notifier).reorderSection(section.id, newIndex);
        },
        itemBuilder: (context, sectionIndex) {
          final section = layout.sections[sectionIndex];
          return _SectionEditor(
            key: ValueKey(section.id),
            section: section,
            columns: layout.columns,
            theme: theme,
          );
        },
      ),
    );
  }

  Future<void> _importLayout(BuildContext context, WidgetRef ref) async {
    final controller = TextEditingController();
    final result = await showDialog<String>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Import Layout'),
        content: TextField(
          controller: controller,
          maxLines: 8,
          decoration: const InputDecoration(
            hintText: 'Paste layout JSON here...',
            border: OutlineInputBorder(),
          ),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
          FilledButton(
            onPressed: () => Navigator.pop(ctx, controller.text),
            child: const Text('Import'),
          ),
        ],
      ),
    );

    if (result != null && result.isNotEmpty) {
      try {
        final json = jsonDecode(result) as Map<String, dynamic>;
        final layout = DashboardLayout.fromJson(json);
        ref.read(dashboardLayoutProvider.notifier).importLayout(layout);
      } catch (_) {
        if (context.mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Invalid layout JSON')),
          );
        }
      }
    }
  }

  void _exportLayout(BuildContext context, DashboardLayout layout) {
    final json = jsonEncode(layout.toJson());
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Export Layout'),
        content: SelectableText(
          json,
          style: TextStyle(fontSize: TypeScale.bodySm.size, fontFamily: 'monospace'),
        ),
        actions: [
          FilledButton(onPressed: () => Navigator.pop(ctx), child: const Text('Done')),
        ],
      ),
    );
  }

  Future<void> _restoreDefault(BuildContext context, WidgetRef ref) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Restore Default Layout'),
        content: const Text('This will reset all customizations. Continue?'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
          FilledButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Restore'),
          ),
        ],
      ),
    );

    if (confirmed == true) {
      ref.read(dashboardLayoutProvider.notifier).restoreDefault();
    }
  }
}

class _SectionEditor extends ConsumerWidget {
  final LayoutSection section;
  final int columns;
  final ThemeData theme;

  const _SectionEditor({
    super.key,
    required this.section,
    required this.columns,
    required this.theme,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Card(
      margin: const EdgeInsets.only(bottom: Spacing.md),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.md)),
      child: Padding(
        padding: const EdgeInsets.all(Spacing.lg),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.drag_handle, color: theme.colorScheme.onSurfaceVariant),
                const SizedBox(width: Spacing.sm),
                Expanded(
                  child: Text(
                    section.label,
                    style: TextStyle(
                      fontSize: TypeScale.h3.size,
                      fontWeight: TypeScale.h3.weight,
                    ),
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.delete_outline, size: 20),
                  onPressed: () =>
                      ref.read(dashboardLayoutProvider.notifier).removeSection(section.id),
                ),
              ],
            ),
            const SizedBox(height: Spacing.md),
            ...section.widgets.map((placement) {
              return _PlacementTile(
                placement: placement,
                columns: columns,
              );
            }),
          ],
        ),
      ),
    );
  }
}

class _PlacementTile extends ConsumerWidget {
  final WidgetPlacement placement;
  final int columns;

  const _PlacementTile({required this.placement, required this.columns});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final manifest = kWidgetCatalog.where((w) => w.id == placement.widgetId).firstOrNull;
    if (manifest == null) return const SizedBox.shrink();

    return Padding(
      padding: const EdgeInsets.only(bottom: Spacing.sm),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: Spacing.md, vertical: Spacing.sm),
        decoration: BoxDecoration(
          color: placement.hidden
              ? theme.colorScheme.surfaceContainerHighest.withValues(alpha: 0.3)
              : theme.colorScheme.surfaceContainerLow,
          borderRadius: BorderRadius.circular(Radii.sm),
          border: Border.all(
            color: placement.pinned
                ? theme.colorScheme.primary.withValues(alpha: 0.5)
                : theme.colorScheme.outlineVariant,
          ),
        ),
        child: Row(
          children: [
            Expanded(
              child: Text(
                manifest.name,
                style: TextStyle(
                  fontSize: TypeScale.bodyMd.size,
                  color: placement.hidden
                      ? theme.colorScheme.onSurfaceVariant
                      : theme.colorScheme.onSurface,
                  decoration: placement.hidden ? TextDecoration.lineThrough : null,
                ),
              ),
            ),
            _SizeSelector(manifest: manifest, placement: placement),
            const SizedBox(width: Spacing.sm),
            IconButton(
              icon: Icon(
                placement.pinned ? Icons.push_pin : Icons.push_pin_outlined,
                size: 18,
              ),
              onPressed: () {
                final notifier = ref.read(dashboardLayoutProvider.notifier);
                placement.pinned
                    ? notifier.unpin(placement.widgetId)
                    : notifier.pin(placement.widgetId);
              },
              tooltip: placement.pinned ? 'Unpin' : 'Pin',
              visualDensity: VisualDensity.compact,
            ),
            IconButton(
              icon: Icon(
                placement.hidden ? Icons.visibility_off : Icons.visibility,
                size: 18,
              ),
              onPressed: () {
                final notifier = ref.read(dashboardLayoutProvider.notifier);
                placement.hidden
                    ? notifier.show(placement.widgetId)
                    : notifier.hide(placement.widgetId);
              },
              tooltip: placement.hidden ? 'Show' : 'Hide',
              visualDensity: VisualDensity.compact,
            ),
          ],
        ),
      ),
    );
  }
}

class _SizeSelector extends ConsumerWidget {
  final WidgetManifest manifest;
  final WidgetPlacement placement;

  const _SizeSelector({required this.manifest, required this.placement});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);

    return Row(
      mainAxisSize: MainAxisSize.min,
      children: manifest.sizes.map((size) {
        final spec = kSizeSpecs[size]!;
        final isActive = placement.width == spec.minCols && placement.height == spec.minRows;
        return Padding(
          padding: const EdgeInsets.only(left: Spacing.xxs),
          child: InkWell(
            borderRadius: BorderRadius.circular(Radii.sm),
            onTap: () => ref
                .read(dashboardLayoutProvider.notifier)
                .resize(placement.widgetId, spec.minCols, spec.minRows),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: Spacing.sm, vertical: Spacing.xxs),
              decoration: BoxDecoration(
                color: isActive
                    ? theme.colorScheme.primaryContainer
                    : theme.colorScheme.surfaceContainerHighest,
                borderRadius: BorderRadius.circular(Radii.sm),
              ),
              child: Text(
                size.name.toUpperCase(),
                style: TextStyle(
                  fontSize: TypeScale.labelSm.size,
                  fontWeight: TypeScale.labelSm.weight,
                  color: isActive
                      ? theme.colorScheme.onPrimaryContainer
                      : theme.colorScheme.onSurfaceVariant,
                ),
              ),
            ),
          ),
        );
      }).toList(),
    );
  }
}
