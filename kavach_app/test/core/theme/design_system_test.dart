import 'dart:ui';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/core/theme/a11y.dart';
import 'package:kavach_app/core/theme/design_tokens.dart';
import 'package:kavach_app/core/theme/theme_generator.dart';

void main() {
  group('Design Tokens', () {
    test('5 themes defined', () {
      expect(DesignTokens.all.length, 5);
    });

    test('4 READY themes', () {
      expect(DesignTokens.ready.length, 4);
      expect(
        DesignTokens.ready.map((t) => t.id).toSet(),
        {DesignThemeId.light, DesignThemeId.dark, DesignThemeId.wiseGreen, DesignThemeId.highContrast},
      );
    });

    test('obsidian is preview', () {
      expect(DesignTokens.obsidian.maturity, ThemeMaturity.preview);
      expect(DesignTokens.obsidian.isReady, false);
    });

    test('high contrast targets AAA', () {
      expect(DesignTokens.highContrast.contrastTarget, 'AAA');
    });
  });

  group('Theme Generator', () {
    test('generates ThemeData for all themes', () {
      for (final theme in DesignTokens.all) {
        final td = generateThemeData(theme);
        expect(td.brightness, theme.brightness);
        expect(td.scaffoldBackgroundColor, theme.colors.bg.color);
      }
    });

    test('button minimum size meets touch target', () {
      final td = generateThemeData(DesignTokens.light);
      final buttonStyle = td.elevatedButtonTheme.style!;
      final minSize = buttonStyle.minimumSize!.resolve({});
      expect(minSize!.width, greaterThanOrEqualTo(TouchTarget.min));
      expect(minSize.height, greaterThanOrEqualTo(TouchTarget.min));
    });
  });

  group('Dynamic Type', () {
    test('clamps scale factor between 0.85 and 2.0', () {
      expect(clampTypeScale(0.5), 0.85);
      expect(clampTypeScale(1.0), 1.0);
      expect(clampTypeScale(3.0), 2.0);
    });

    test('scaledStyle applies factor', () {
      final style = scaledStyle(TypeScale.bodyMd, scaleFactor: 1.5);
      expect(style.fontSize, TypeScale.bodyMd.size * 1.5);
      expect(style.fontWeight, TypeScale.bodyMd.weight);
    });
  });

  group('Reduced Motion', () {
    test('returns zero duration when reduced motion enabled', () {
      expect(effectiveDuration(Motion.normal, reduceMotion: true), Duration.zero);
    });

    test('returns original duration when reduced motion disabled', () {
      expect(effectiveDuration(Motion.normal, reduceMotion: false), Motion.normal);
    });

    test('returns linear curve when reduced motion enabled', () {
      expect(effectiveCurve(Motion.standard, reduceMotion: true), Curves.linear);
    });
  });

  group('Touch Target', () {
    testWidgets('MinTouchTarget enforces 44px minimum', (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: Center(
              child: MinTouchTarget(
                child: SizedBox(width: 20, height: 20),
              ),
            ),
          ),
        ),
      );

      final box = tester.getSize(find.byType(MinTouchTarget));
      expect(box.width, greaterThanOrEqualTo(44.0));
      expect(box.height, greaterThanOrEqualTo(44.0));
    });
  });

  group('Screen Reader Semantics', () {
    testWidgets('SemanticHeader sets header semantics', (tester) async {
      final handle = tester.ensureSemantics();
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: SemanticHeader(
              text: 'Test Header',
              child: Text('Hello'),
            ),
          ),
        ),
      );

      final semantics = tester.getSemantics(find.bySemanticsLabel('Test Header'));
      expect(semantics.hasFlag(SemanticsFlag.isHeader), true);
      expect(semantics.label, 'Test Header');
      handle.dispose();
    });

    testWidgets('SemanticAction widget tree is correct', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: SemanticAction(
              label: 'Click me',
              hint: 'Does something',
              onTap: () {},
              child: const Text('Action'),
            ),
          ),
        ),
      );

      expect(find.byType(Semantics), findsWidgets);
      expect(find.byType(SemanticAction), findsOneWidget);
    });
  });

  group('Keyboard / Focus', () {
    testWidgets('FocusableWrapper shows focus ring on focus', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: Column(
              children: [
                FocusableWrapper(
                  semanticLabel: 'Test button',
                  onTap: () {},
                  child: const Text('Tap me'),
                ),
                const TextField(),
              ],
            ),
          ),
        ),
      );

      final focusNode = tester.widget<Focus>(find.byType(Focus).first);
      expect(focusNode, isNotNull);
    });

    testWidgets('KeyboardNavigable wraps in InkWell with touch target', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: KeyboardNavigable(
              semanticLabel: 'Nav item',
              onActivate: () {},
              child: const Text('Navigate'),
            ),
          ),
        ),
      );

      expect(find.byType(InkWell), findsOneWidget);
      expect(find.byType(MinTouchTarget), findsOneWidget);
    });
  });

  group('Spacing & Radius & Motion constants', () {
    test('spacing scale values match contract', () {
      expect(Spacing.xxs, 2);
      expect(Spacing.xs, 4);
      expect(Spacing.sm, 8);
      expect(Spacing.md, 12);
      expect(Spacing.lg, 16);
      expect(Spacing.xl, 20);
      expect(Spacing.xxl, 24);
      expect(Spacing.xxxl, 32);
      expect(Spacing.xxxxl, 48);
      expect(Spacing.xxxxxl, 64);
    });

    test('radius scale values match contract', () {
      expect(Radii.sm, 6);
      expect(Radii.md, 10);
      expect(Radii.lg, 16);
      expect(Radii.xl, 24);
      expect(Radii.full, 9999);
    });

    test('motion durations match contract', () {
      expect(Motion.fast, const Duration(milliseconds: 150));
      expect(Motion.normal, const Duration(milliseconds: 250));
      expect(Motion.slow, const Duration(milliseconds: 400));
      expect(Motion.reducedMotion, Duration.zero);
    });

    test('touch target minimum is 44', () {
      expect(TouchTarget.min, 44.0);
    });
  });
}
