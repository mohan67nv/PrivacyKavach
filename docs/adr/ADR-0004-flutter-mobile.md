# ADR-0004: Flutter for Mobile (Preserve)

**Status:** Accepted  
**Decided:** Original decision  
**Review:** Revisit if Kotlin Multiplatform proves materially better for native scanner integration

## Context

The mobile app uses Flutter with Dart. The native scanner uses C++ via NDK. The decision to use Flutter is already made and the app is partially built.

## Decision

Flutter stays. Do not rewrite in native Android/iOS or React Native.

## Why

1. Significant existing implementation. Rewriting would cost 3-4 months.
2. Flutter's cross-platform nature means iOS expansion later requires minimal work.
3. Dart is productive for UI-heavy compliance workflows.
4. C++ NDK scanner is already written and partially functional.
5. Riverpod state management is appropriate for this complexity level.

## Consequences

**Positive:** No rewrite cost. Cross-platform for future iOS.  
**Negative:** Some native integrations (Keystore, biometrics) require platform channels. These are already in place.
