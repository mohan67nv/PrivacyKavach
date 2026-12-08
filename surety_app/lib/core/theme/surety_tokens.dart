import 'package:flutter/material.dart';

abstract final class SuretySpacing {
  static const xxs = 4.0;
  static const xs = 8.0;
  static const sm = 12.0;
  static const md = 16.0;
  static const lg = 20.0;
  static const xl = 24.0;
  static const xxl = 32.0;
  static const xxxl = 40.0;
  static const display = 48.0;
}

abstract final class SuretyRadii {
  static const card = 24.0;
  static const hero = 28.0;
  static const sheet = 30.0;
  static const button = 18.0;
  static const fab = 32.0;
  static const search = 20.0;
}

abstract final class SuretyMotion {
  static const fast = Duration(milliseconds: 150);
  static const standard = Duration(milliseconds: 250);
  static const slow = Duration(milliseconds: 350);

  static Duration resolve(Duration duration, {required bool reduceMotion}) =>
      reduceMotion ? Duration.zero : duration;
}

abstract final class SuretyA11y {
  static const minTouchTarget = 44.0;
  static const maxSupportedTextScale = 2.0;
}

enum PrivacyScoreBand { critical, warning, healthy }

abstract final class PrivacyScoreTokens {
  static PrivacyScoreBand bandFor(int score) {
    assert(score >= 0 && score <= 100, 'Privacy score must be 0–100.');
    if (score < 40) return PrivacyScoreBand.critical;
    if (score < 70) return PrivacyScoreBand.warning;
    return PrivacyScoreBand.healthy;
  }

  static List<Color> gradientFor(int score) => switch (bandFor(score)) {
        PrivacyScoreBand.critical => const [Color(0xFFB91C1C), Color(0xFFF87171)],
        PrivacyScoreBand.warning => const [Color(0xFFB45309), Color(0xFFFBBF24)],
        PrivacyScoreBand.healthy => const [Color(0xFF047857), Color(0xFF34D399)],
      };
}
