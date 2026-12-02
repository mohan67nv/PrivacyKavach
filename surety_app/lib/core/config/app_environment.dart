enum AppEnvironmentName { development, test, production }

final class EnvironmentException implements Exception {
  const EnvironmentException(this.message);

  final String message;

  @override
  String toString() => 'EnvironmentException: $message';
}

final class AppEnvironment {
  const AppEnvironment({
    required this.name,
    required this.supabaseUrl,
    required this.supabaseAnonKey,
  });

  factory AppEnvironment.fromCompileTime() {
    return AppEnvironment.parse(
      name: const String.fromEnvironment('APP_ENV', defaultValue: 'production'),
      supabaseUrl: const String.fromEnvironment('SUPABASE_URL'),
      supabaseAnonKey: const String.fromEnvironment('SUPABASE_ANON_KEY'),
    );
  }

  factory AppEnvironment.parse({
    required String name,
    required String supabaseUrl,
    required String supabaseAnonKey,
  }) {
    final environment = switch (name.trim().toLowerCase()) {
      'development' => AppEnvironmentName.development,
      'test' => AppEnvironmentName.test,
      'production' => AppEnvironmentName.production,
      _ => throw const EnvironmentException('APP_ENV is invalid.'),
    };
    final url = Uri.tryParse(supabaseUrl.trim());
    if (url == null || !url.hasScheme || url.host.isEmpty) {
      throw const EnvironmentException('SUPABASE_URL is missing or malformed.');
    }
    final isLocal = url.host == 'localhost' || url.host == '127.0.0.1';
    if (environment == AppEnvironmentName.production && url.scheme != 'https') {
      throw const EnvironmentException('Production SUPABASE_URL must use HTTPS.');
    }
    if (environment == AppEnvironmentName.production && isLocal) {
      throw const EnvironmentException('Production cannot use a local backend.');
    }
    final key = supabaseAnonKey.trim();
    if (key.isEmpty || key.startsWith('your-') || key.contains('placeholder')) {
      throw const EnvironmentException('SUPABASE_ANON_KEY is missing or invalid.');
    }
    return AppEnvironment(
      name: environment,
      supabaseUrl: url,
      supabaseAnonKey: key,
    );
  }

  final AppEnvironmentName name;
  final Uri supabaseUrl;
  final String supabaseAnonKey;
}
