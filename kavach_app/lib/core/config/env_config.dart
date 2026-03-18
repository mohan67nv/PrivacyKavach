/// Strict environment configuration for Kavach.
/// This ensures credentials are NEVER hardcoded in the binary.
class EnvConfig {
  EnvConfig._();

  // ============================================
  // SUPABASE
  // ============================================
  static String get supabaseUrl {
    const value = String.fromEnvironment('SUPABASE_URL');
    if (value.isEmpty) {
      throw StateError('SUPABASE_URL environment variable is required.');
    }
    return value;
  }

  static String get supabaseAnonKey {
    const value = String.fromEnvironment('SUPABASE_ANON_KEY');
    if (value.isEmpty) {
      throw StateError('SUPABASE_ANON_KEY environment variable is required.');
    }
    return value;
  }

  // ============================================
  // CLOUDFLARE R2
  // ============================================
  static String get r2Endpoint {
    const value = String.fromEnvironment('R2_ENDPOINT');
    if (value.isEmpty) {
      throw StateError('R2_ENDPOINT environment variable is required.');
    }
    return value;
  }

  static String get r2Bucket {
    const value = String.fromEnvironment('R2_BUCKET');
    if (value.isEmpty) {
      throw StateError('R2_BUCKET environment variable is required.');
    }
    return value;
  }

  // ============================================
  // WHATSAPP
  // ============================================
  static String get whatsappBusinessNumber {
    const value = String.fromEnvironment('WHATSAPP_BUSINESS_NUMBER');
    if (value.isEmpty) {
      throw StateError('WHATSAPP_BUSINESS_NUMBER environment variable is required.');
    }
    return value;
  }

  /// Initialize and validate configuration on startup
  static void validate() {
    // Reading these properties will throw a StateError if they are missing
    supabaseUrl;
    supabaseAnonKey;
    r2Endpoint;
    r2Bucket;
    whatsappBusinessNumber;
  }
}
