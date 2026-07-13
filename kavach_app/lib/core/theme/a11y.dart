import 'package:flutter/material.dart';

import 'design_tokens.dart';

/// Accessibility utilities for the Surety design system.
/// Covers: dynamic type, reduced motion, touch targets, focus ring,
/// screen-reader semantics, and keyboard navigation.

// ─── Dynamic Type ─────────────────────────────────────────────────────────────

const double _minScale = 0.85;
const double _maxScale = 2.0;

double clampTypeScale(double userScale) {
  return userScale.clamp(_minScale, _maxScale);
}

TextStyle scaledStyle(TypeToken token, {double scaleFactor = 1.0}) {
  final clamped = clampTypeScale(scaleFactor);
  return TextStyle(
    fontSize: token.size * clamped,
    fontWeight: token.weight,
    height: token.height,
    letterSpacing: token.tracking,
  );
}

// ─── Reduced Motion ───────────────────────────────────────────────────────────

Duration effectiveDuration(Duration base, {required bool reduceMotion}) {
  return reduceMotion ? Motion.reducedMotion : base;
}

Curve effectiveCurve(Curve base, {required bool reduceMotion}) {
  return reduceMotion ? Curves.linear : base;
}

// ─── Touch Target ─────────────────────────────────────────────────────────────

class MinTouchTarget extends StatelessWidget {
  final Widget child;
  final double minSize;

  const MinTouchTarget({
    super.key,
    required this.child,
    this.minSize = TouchTarget.min,
  });

  @override
  Widget build(BuildContext context) {
    return ConstrainedBox(
      constraints: BoxConstraints(
        minWidth: minSize,
        minHeight: minSize,
      ),
      child: child,
    );
  }
}

// ─── Focus Ring ───────────────────────────────────────────────────────────────

const double _focusRingWidth = 3.0;
const double _focusRingOffset = 2.0;

BoxDecoration focusRingDecoration(BuildContext context, {bool focused = false}) {
  if (!focused) return const BoxDecoration();
  final accent = Theme.of(context).colorScheme.primary;
  return BoxDecoration(
    border: Border.all(color: accent, width: _focusRingWidth),
    borderRadius: BorderRadius.circular(Radii.md + _focusRingOffset),
  );
}

class FocusableWrapper extends StatefulWidget {
  final Widget child;
  final VoidCallback? onTap;
  final String? semanticLabel;

  const FocusableWrapper({
    super.key,
    required this.child,
    this.onTap,
    this.semanticLabel,
  });

  @override
  State<FocusableWrapper> createState() => _FocusableWrapperState();
}

class _FocusableWrapperState extends State<FocusableWrapper> {
  bool _focused = false;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: widget.semanticLabel,
      button: widget.onTap != null,
      child: Focus(
        onFocusChange: (hasFocus) => setState(() => _focused = hasFocus),
        child: GestureDetector(
          onTap: widget.onTap,
          child: MinTouchTarget(
            child: AnimatedContainer(
              duration: Motion.fast,
              decoration: focusRingDecoration(context, focused: _focused),
              child: widget.child,
            ),
          ),
        ),
      ),
    );
  }
}

// ─── Screen Reader Helpers ────────────────────────────────────────────────────

class SemanticHeader extends StatelessWidget {
  final String text;
  final int level;
  final Widget child;

  const SemanticHeader({
    super.key,
    required this.text,
    this.level = 1,
    required this.child,
  });

  @override
  Widget build(BuildContext context) {
    return Semantics(
      header: true,
      label: text,
      child: ExcludeSemantics(child: child),
    );
  }
}

class SemanticAction extends StatelessWidget {
  final String label;
  final String? hint;
  final VoidCallback? onTap;
  final Widget child;

  const SemanticAction({
    super.key,
    required this.label,
    this.hint,
    this.onTap,
    required this.child,
  });

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: label,
      hint: hint,
      button: true,
      onTap: onTap,
      child: child,
    );
  }
}

// ─── Keyboard Navigation ──────────────────────────────────────────────────────

class KeyboardNavigable extends StatelessWidget {
  final Widget child;
  final VoidCallback? onActivate;
  final String? semanticLabel;

  const KeyboardNavigable({
    super.key,
    required this.child,
    this.onActivate,
    this.semanticLabel,
  });

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: semanticLabel,
      button: onActivate != null,
      child: InkWell(
        onTap: onActivate,
        child: MinTouchTarget(child: child),
      ),
    );
  }
}
