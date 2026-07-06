/// PII Pattern definitions for Indian documents
class PIIPatterns {
  PIIPatterns._();

  // ============================================
  // AADHAAR (12 digits, starts with 2-9)
  // ============================================
  /// Pattern: XXXX XXXX XXXX or XXXXXXXXXXXX
  /// First digit must be 2-9 (not 0 or 1)
  static final RegExp aadhaar = RegExp(
    r'\b[2-9][0-9]{3}\s?[0-9]{4}\s?[0-9]{4}\b',
  );

  // ============================================
  // PAN (Permanent Account Number)
  // ============================================
  /// Format: AAAAA0000A
  /// - First 5: Letters (4th indicates holder type)
  /// - Next 4: Digits
  /// - Last 1: Letter
  /// 4th char: A=AOP, B=BOI, C=Company, F=Firm, G=Govt, H=HUF, J=AJP, 
  ///           L=LocalAuth, P=Person, T=Trust, K=Artificial Juridical Person
  static final RegExp pan = RegExp(
    r'\b[A-Z]{3}[ABCFGHLJPTK][A-Z][0-9]{4}[A-Z]\b',
    caseSensitive: false,
  );

  // ============================================
  // INDIAN PASSPORT
  // ============================================
  /// Format: One letter + 7 digits
  /// First letter: A, B, C, D, E, F, G, H, J, K, L, M, N, P, R, S, T, U, V, W, X, Y, Z
  /// (excluding I, O, Q)
  static final RegExp passport = RegExp(
    r'\b[A-HJ-NPR-Z][0-9]{7}\b',
    caseSensitive: false,
  );

  // ============================================
  // VOTER ID (EPIC)
  // ============================================
  /// Format: 3 letters + 7 digits
  static final RegExp voterId = RegExp(
    r'\b[A-Z]{3}[0-9]{7}\b',
    caseSensitive: false,
  );

  // ============================================
  // DRIVING LICENSE
  // ============================================
  /// Format varies by state, common: XX-YYYYNNNNNNN or XX-YYNNNNNNN
  /// XX = State code, YYYY = Year, N = Numbers
  static final RegExp drivingLicense = RegExp(
    r'\b[A-Z]{2}[-\s]?[0-9]{2,4}[-\s]?[0-9]{7,11}\b',
    caseSensitive: false,
  );

  // ============================================
  // INDIAN MOBILE NUMBER
  // ============================================
  /// 10 digits starting with 6, 7, 8, or 9
  /// May be prefixed with +91 or 91
  static final RegExp mobile = RegExp(
    r'\b(?:\+?91[-\s]?)?[6-9][0-9]{9}\b',
  );

  // ============================================
  // EMAIL ADDRESS
  // ============================================
  static final RegExp email = RegExp(
    r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b',
  );

  // ============================================
  // BANK ACCOUNT NUMBER
  // ============================================
  /// 9 to 18 digits (varies by bank)
  static final RegExp bankAccount = RegExp(
    r'\b[0-9]{9,18}\b',
  );

  // ============================================
  // IFSC CODE
  // ============================================
  /// Format: 4 letters + 0 + 6 alphanumeric
  static final RegExp ifsc = RegExp(
    r'\b[A-Z]{4}0[A-Z0-9]{6}\b',
    caseSensitive: false,
  );

  // ============================================
  // PINCODE
  // ============================================
  /// 6 digits, first digit 1-9
  static final RegExp pincode = RegExp(
    r'\b[1-9][0-9]{5}\b',
  );

  // ============================================
  // GST NUMBER
  // ============================================
  /// Format: 2 digits (state) + PAN + 1 alphanumeric + Z + 1 alphanumeric
  static final RegExp gst = RegExp(
    r'\b[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]\b',
    caseSensitive: false,
  );

  // ============================================
  // PII COLUMN HEADERS (for Excel/CSV detection)
  // ============================================
  static final List<String> piiColumnHeaders = [
    // Aadhaar
    'aadhaar', 'aadhar', 'aadhar no', 'aadhaar no', 'uid', 'aadhaar number',
    // PAN
    'pan', 'pan no', 'pan number', 'pancard', 'pan card',
    // Passport
    'passport', 'passport no', 'passport number',
    // Voter ID
    'voter', 'voter id', 'epic', 'voter id no',
    // Mobile
    'mobile', 'phone', 'contact', 'cell', 'mobile no', 'phone number',
    // Email
    'email', 'email id', 'e-mail', 'email address',
    // Address
    'address', 'addr', 'residence', 'residential address', 'permanent address',
    // Bank
    'account', 'account no', 'bank account', 'a/c', 'account number',
    'ifsc', 'ifsc code',
    // Personal
    'dob', 'date of birth', 'birthdate', 'birth date',
    'father', 'father name', 'mother', 'mother name',
    'spouse', 'husband', 'wife',
    // Financial
    'income', 'salary', 'ctc', 'annual income',
    // IDs
    'customer id', 'patient id', 'student id', 'employee id', 'emp id',
    'driving license', 'dl no', 'dl number',
  ];

  /// Check if a string contains any PII pattern
  static Map<String, List<String>> findAllPII(String text) {
    final results = <String, List<String>>{};

    // Find Aadhaar
    final aadhaarMatches = aadhaar.allMatches(text).map((m) => m.group(0)!).toList();
    if (aadhaarMatches.isNotEmpty) {
      results['aadhaar'] = aadhaarMatches;
    }

    // Find PAN
    final panMatches = pan.allMatches(text).map((m) => m.group(0)!).toList();
    if (panMatches.isNotEmpty) {
      results['pan'] = panMatches;
    }

    // Find Passport
    final passportMatches = passport.allMatches(text).map((m) => m.group(0)!).toList();
    if (passportMatches.isNotEmpty) {
      results['passport'] = passportMatches;
    }

    // Find Voter ID
    final voterMatches = voterId.allMatches(text).map((m) => m.group(0)!).toList();
    if (voterMatches.isNotEmpty) {
      results['voter_id'] = voterMatches;
    }

    // Find Mobile
    final mobileMatches = mobile.allMatches(text).map((m) => m.group(0)!).toList();
    if (mobileMatches.isNotEmpty) {
      results['mobile'] = mobileMatches;
    }

    // Find Email
    final emailMatches = email.allMatches(text).map((m) => m.group(0)!).toList();
    if (emailMatches.isNotEmpty) {
      results['email'] = emailMatches;
    }

    return results;
  }

  /// Check if a column header indicates PII content
  static bool isPIIColumnHeader(String header) {
    final normalizedHeader = header.toLowerCase().trim();
    return piiColumnHeaders.any(
      (piiHeader) => normalizedHeader.contains(piiHeader.toLowerCase()),
    );
  }
}
