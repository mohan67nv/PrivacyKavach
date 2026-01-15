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
  // SUPABASE (Replace with actual values or use env)
  // ============================================
  static const String supabaseUrl = String.fromEnvironment(
    'SUPABASE_URL',
    defaultValue: 'https://ikgkjrewowhpomohrory.supabase.co',
  );
  static const String supabaseAnonKey = String.fromEnvironment(
    'SUPABASE_ANON_KEY',
    defaultValue: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlrZ2tqcmV3b3docG9tb2hyb3J5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg0MjM5MjUsImV4cCI6MjA4Mzk5OTkyNX0.5ngJ0kSdSHi4Wb9ytRy8H7eUzSC07IM2QewGmo3EuBw',
  );

  // ============================================
  // CLOUDFLARE R2
  // ============================================
  static const String r2Endpoint = String.fromEnvironment(
    'R2_ENDPOINT',
    defaultValue: 'https://your-account.r2.cloudflarestorage.com',
  );
  static const String r2Bucket = String.fromEnvironment(
    'R2_BUCKET',
    defaultValue: 'kavach-vault',
  );

  // ============================================
  // WHATSAPP
  // ============================================
  static const String whatsappBusinessNumber = String.fromEnvironment(
    'WHATSAPP_BUSINESS_NUMBER',
    defaultValue: '91XXXXXXXXXX',
  );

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
