import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/theme/design_tokens.dart';
import 'widget_model.dart';
import 'widget_resolver.dart';

class WidgetHost extends ConsumerWidget {
  final String widgetId;
  final String widgetName;
  final Widget child;
  final VoidCallback? onRetry;

  const WidgetHost({
    super.key,
    required this.widgetId,
    required this.widgetName,
    required this.child,
    this.onRetry,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(widgetStateProvider(widgetId));
    final theme = Theme.of(context);

    return AnimatedSwitcher(
      duration: Motion.normal,
      switchInCurve: Motion.standard,
      child: _buildForState(state, theme),
    );
  }

  Widget _buildForState(WidgetLifecycle state, ThemeData theme) {
    switch (state) {
      case WidgetLifecycle.hidden:
        return const SizedBox.shrink();
      case WidgetLifecycle.loading:
        return const _LoadingShimmer(key: ValueKey('loading'));
      case WidgetLifecycle.error:
        return _ErrorView(
          key: const ValueKey('error'),
          widgetName: widgetName,
          onRetry: onRetry,
        );
      case WidgetLifecycle.stale:
        return Stack(
          children: [
            child,
            const Positioned(
              top: Spacing.xs,
              right: Spacing.xs,
              child: _StaleIndicator(),
            ),
          ],
        );
      case WidgetLifecycle.ready:
      case WidgetLifecycle.refreshing:
        return child;
    }
  }
}

class _LoadingShimmer extends StatefulWidget {
  const _LoadingShimmer({super.key});

  @override
  State<_LoadingShimmer> createState() => _LoadingShimmerState();
}

class _LoadingShimmerState extends State<_LoadingShimmer>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1500),
    )..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return AnimatedBuilder(
      animation: _controller,
      builder: (context, child) {
        return Container(
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(Radii.md),
            gradient: LinearGradient(
              begin: Alignment(-1.0 + 2.0 * _controller.value, 0),
              end: Alignment(-1.0 + 2.0 * _controller.value + 1.0, 0),
              colors: [
                theme.colorScheme.surfaceContainerHighest.withValues(alpha: 0.3),
                theme.colorScheme.surfaceContainerHighest.withValues(alpha: 0.6),
                theme.colorScheme.surfaceContainerHighest.withValues(alpha: 0.3),
              ],
            ),
          ),
          padding: const EdgeInsets.all(Spacing.lg),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 120,
                height: 14,
                decoration: BoxDecoration(
                  color: theme.colorScheme.surfaceContainerHighest,
                  borderRadius: BorderRadius.circular(Radii.sm),
                ),
              ),
              const SizedBox(height: Spacing.sm),
              Container(
                width: double.infinity,
                height: 10,
                decoration: BoxDecoration(
                  color: theme.colorScheme.surfaceContainerHighest,
                  borderRadius: BorderRadius.circular(Radii.sm),
                ),
              ),
              const SizedBox(height: Spacing.xs),
              Container(
                width: 180,
                height: 10,
                decoration: BoxDecoration(
                  color: theme.colorScheme.surfaceContainerHighest,
                  borderRadius: BorderRadius.circular(Radii.sm),
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}

class _ErrorView extends StatelessWidget {
  final String widgetName;
  final VoidCallback? onRetry;

  const _ErrorView({super.key, required this.widgetName, this.onRetry});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Container(
      padding: const EdgeInsets.all(Spacing.lg),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(Radii.md),
        border: Border.all(color: theme.colorScheme.error.withValues(alpha: 0.3)),
        color: theme.colorScheme.errorContainer.withValues(alpha: 0.1),
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.error_outline, color: theme.colorScheme.error, size: 28),
          const SizedBox(height: Spacing.sm),
          Text(
            widgetName,
            style: TextStyle(
              fontSize: TypeScale.label.size,
              fontWeight: TypeScale.label.weight,
              color: theme.colorScheme.onSurface,
            ),
          ),
          const SizedBox(height: Spacing.xs),
          Text(
            'Failed to load',
            style: TextStyle(
              fontSize: TypeScale.bodySm.size,
              color: theme.colorScheme.onSurfaceVariant,
            ),
          ),
          if (onRetry != null) ...[
            const SizedBox(height: Spacing.md),
            SizedBox(
              height: TouchTarget.min,
              child: TextButton.icon(
                onPressed: onRetry,
                icon: const Icon(Icons.refresh, size: 18),
                label: const Text('Retry'),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

class _StaleIndicator extends StatelessWidget {
  const _StaleIndicator();

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: Spacing.sm, vertical: Spacing.xxs),
      decoration: BoxDecoration(
        color: theme.colorScheme.tertiaryContainer,
        borderRadius: BorderRadius.circular(Radii.sm),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(Icons.access_time, size: 12, color: theme.colorScheme.onTertiaryContainer),
          const SizedBox(width: Spacing.xxs),
          Text(
            'Stale',
            style: TextStyle(
              fontSize: TypeScale.labelSm.size,
              fontWeight: TypeScale.labelSm.weight,
              color: theme.colorScheme.onTertiaryContainer,
            ),
          ),
        ],
      ),
    );
  }
}
