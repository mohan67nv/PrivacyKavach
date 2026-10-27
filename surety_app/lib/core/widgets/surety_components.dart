import 'package:flutter/material.dart';
import 'package:shimmer/shimmer.dart';

import '../theme/surety_tokens.dart';

enum SuretyButtonStyle { primary, secondary, tertiary, destructive }

class SuretyButton extends StatelessWidget {
  const SuretyButton({
    required this.label,
    required this.onPressed,
    this.icon,
    this.style = SuretyButtonStyle.primary,
    this.loading = false,
    super.key,
  });

  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;
  final SuretyButtonStyle style;
  final bool loading;

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    final child = AnimatedSwitcher(
      duration: MediaQuery.disableAnimationsOf(context)
          ? Duration.zero
          : SuretyMotion.fast,
      child: loading
          ? const SizedBox.square(
              key: ValueKey('loading'),
              dimension: 20,
              child: CircularProgressIndicator(strokeWidth: 2),
            )
          : Row(
              key: const ValueKey('label'),
              mainAxisSize: MainAxisSize.min,
              children: [
                if (icon case final value?) ...[
                  Icon(value, size: 20),
                  const SizedBox(width: SuretySpacing.xs),
                ],
                Flexible(child: Text(label)),
              ],
            ),
    );
    final callback = loading ? null : onPressed;
    final button = switch (style) {
      SuretyButtonStyle.primary => FilledButton(onPressed: callback, child: child),
      SuretyButtonStyle.secondary => OutlinedButton(onPressed: callback, child: child),
      SuretyButtonStyle.tertiary => TextButton(onPressed: callback, child: child),
      SuretyButtonStyle.destructive => FilledButton(
          onPressed: callback,
          style: FilledButton.styleFrom(
            backgroundColor: colors.error,
            foregroundColor: colors.onError,
          ),
          child: child,
        ),
    };
    return Semantics(
      button: true,
      label: label,
      child: ConstrainedBox(
        constraints: const BoxConstraints(
          minHeight: SuretyA11y.minTouchTarget,
          minWidth: SuretyA11y.minTouchTarget,
        ),
        child: button,
      ),
    );
  }
}

class SuretyCard extends StatelessWidget {
  const SuretyCard({
    required this.child,
    this.padding = const EdgeInsets.all(SuretySpacing.md),
    this.hero = false,
    super.key,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final bool hero;

  @override
  Widget build(BuildContext context) {
    return Card(
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(
          hero ? SuretyRadii.hero : SuretyRadii.card,
        ),
      ),
      child: Padding(padding: padding, child: child),
    );
  }
}

class SuretyChip extends StatelessWidget {
  const SuretyChip({required this.label, this.icon, this.selected = false, super.key});

  final String label;
  final IconData? icon;
  final bool selected;

  @override
  Widget build(BuildContext context) => FilterChip(
        label: Text(label),
        avatar: icon == null ? null : Icon(icon, size: 18),
        selected: selected,
        onSelected: (_) {},
      );
}

class SuretyTextField extends StatelessWidget {
  const SuretyTextField({
    required this.label,
    this.hint,
    this.controller,
    this.search = false,
    super.key,
  });

  final String label;
  final String? hint;
  final TextEditingController? controller;
  final bool search;

  @override
  Widget build(BuildContext context) => TextField(
        controller: controller,
        decoration: InputDecoration(
          labelText: label,
          hintText: hint,
          prefixIcon: search ? const Icon(Icons.search_rounded) : null,
        ),
      );
}

class SuretySkeleton extends StatelessWidget {
  const SuretySkeleton({this.height = 88, super.key});

  final double height;

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    final box = Container(
      height: height,
      decoration: BoxDecoration(
        color: colors.surfaceContainerHighest,
        borderRadius: BorderRadius.circular(SuretyRadii.card),
      ),
    );
    if (MediaQuery.disableAnimationsOf(context)) return box;
    return Shimmer.fromColors(
      baseColor: colors.surfaceContainerHighest,
      highlightColor: colors.surface,
      child: box,
    );
  }
}

enum SuretyStateKind { empty, error, offline, denied }

class SuretyStateView extends StatelessWidget {
  const SuretyStateView({
    required this.kind,
    required this.title,
    required this.message,
    this.actionLabel,
    this.onAction,
    super.key,
  });

  final SuretyStateKind kind;
  final String title;
  final String message;
  final String? actionLabel;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    final icon = switch (kind) {
      SuretyStateKind.empty => Icons.inbox_outlined,
      SuretyStateKind.error => Icons.error_outline_rounded,
      SuretyStateKind.offline => Icons.cloud_off_outlined,
      SuretyStateKind.denied => Icons.lock_outline_rounded,
    };
    return Semantics(
      container: true,
      label: '$title. $message',
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Padding(
            padding: const EdgeInsets.all(SuretySpacing.xl),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(icon, size: 48),
                const SizedBox(height: SuretySpacing.md),
                Text(title, style: Theme.of(context).textTheme.titleLarge),
                const SizedBox(height: SuretySpacing.xs),
                Text(message, textAlign: TextAlign.center),
                if (actionLabel case final label?) ...[
                  const SizedBox(height: SuretySpacing.lg),
                  SuretyButton(label: label, onPressed: onAction),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}

Future<T?> showSuretySheet<T>({
  required BuildContext context,
  required WidgetBuilder builder,
}) =>
    showModalBottomSheet<T>(
      context: context,
      showDragHandle: true,
      isScrollControlled: true,
      builder: builder,
    );
