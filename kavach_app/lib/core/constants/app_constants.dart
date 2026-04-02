import '../config/env_config.dart';

/// App-wide constants for Kavach
class AppConstants {
  AppConstants._();

  // ============================================
  // APP INFO
  // ============================================
  static const String appName = 'Kavach';
  static const String appTagline = 'DPDP Compliance Shield';
  static const String companyName = 'Privacy Kavach';
  static const String version = '1.0.0';

  // ============================================
  // SUPABASE (Fetched strictly from EnvConfig)
  // ============================================
  static String get supabaseUrl => EnvConfig.supabaseUrl;
  static String get supabaseAnonKey => EnvConfig.supabaseAnonKey;

  // ============================================
  // CLOUDFLARE R2
  // ============================================
  static String get r2Endpoint => EnvConfig.r2Endpoint;
  static String get r2Bucket => EnvConfig.r2Bucket;

  // ============================================
  // WHATSAPP
  // ============================================
  static String get whatsappBusinessNumber => EnvConfig.whatsappBusinessNumber;

  // ============================================
  // SCANNER SETTINGS
  // ============================================
  static const Duration scannerDebounce = Duration(milliseconds: 500);
  static const Duration aiInferenceTimeout = Duration(seconds: 5);
  static const int maxConcurrentDetections = 3;

  // ============================================
  // SECURITY
  // ============================================
  static const Duration sessionTimeout = Duration(minutes: 30);
  static const Duration secureViewerAutoClose = Duration(minutes: 5);
  static const int maxLoginAttempts = 5;
  static const Duration lockoutDuration = Duration(minutes: 15);

  // ============================================
  // VAULT SETTINGS
  // ============================================
  static const int maxFileSizeBytes = 50 * 1024 * 1024; // 50 MB
  static const List<String> supportedImageExtensions = [
    'jpg', 'jpeg', 'png', 'webp', 'heic', 'heif'
  ];
  static const List<String> supportedDocumentExtensions = [
    'pdf', 'xlsx', 'xls', 'csv'
  ];

  // ============================================
  // UI
  // ============================================
  static const Duration animationDuration = Duration(milliseconds: 300);
  static const Duration splashDuration = Duration(seconds: 2);
  static const double bottomNavHeight = 80;

  // ============================================
  // API ENDPOINTS
  // ============================================
  static String get ropaEndpoint => '$supabaseUrl/functions/v1/generate-ropa';
  static String get consentBotEndpoint => '$supabaseUrl/functions/v1/trigger-consent-bot';
  static String get erasureEndpoint => '$supabaseUrl/functions/v1/process-erasure';
}
