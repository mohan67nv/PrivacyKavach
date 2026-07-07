# Kavach Mobile App

Flutter app for PrivacyKavach -- document scanning, PII classification,
consent capture, and the secure vault.

## Configuration

The app reads its backend configuration (Supabase project, R2 storage,
WhatsApp number) from compile-time constants, not a runtime `.env` file
-- see `lib/core/config/env_config.dart`. This means the values are baked
in at build time via Flutter's `--dart-define-from-file` flag rather than
read at app startup.

1. Copy the template and fill in real values:
   ```
   cp dart_define.example.json dart_define.json
   ```
   `dart_define.json` is gitignored -- it holds real project credentials
   and should never be committed. Get the real values from whoever holds
   `.env.securepasswords` (or the Supabase project dashboard directly).

2. Run or build with the file:
   ```
   flutter run --dart-define-from-file=dart_define.json
   flutter build apk --dart-define-from-file=dart_define.json
   flutter build ios --dart-define-from-file=dart_define.json
   ```

   Without `--dart-define-from-file`, the app throws a `StateError` on
   startup (see `EnvConfig.validate()`) rather than silently running
   against no backend or a hardcoded fallback -- this is deliberate, not
   a bug.

## Getting Started

This is a Flutter application. For general Flutter development help, see
the [online documentation](https://docs.flutter.dev/).
