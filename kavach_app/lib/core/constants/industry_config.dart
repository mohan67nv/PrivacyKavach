/// Industry configurations with detection thresholds and document types
class IndustryConfig {
  final String id;
  final String name;
  final String description;
  final String icon;
  final double detectionThreshold;
  final List<String> primaryDocuments;
  final List<String> keywords;

  const IndustryConfig({
    required this.id,
    required this.name,
    required this.description,
    required this.icon,
    required this.detectionThreshold,
    required this.primaryDocuments,
    required this.keywords,
  });

  /// All supported industries
  static const List<IndustryConfig> industries = [
    IndustryConfig(
      id: 'diagnostic_lab',
      name: 'Diagnostic Lab',
      description: 'Pathology labs, diagnostic centers',
      icon: '🧪',
      detectionThreshold: 0.85,
      primaryDocuments: ['aadhaar', 'medical_report', 'insurance_card'],
      keywords: ['lab', 'pathology', 'diagnostic', 'test', 'report'],
    ),
    IndustryConfig(
      id: 'hospital',
      name: 'Hospital & Clinic',
      description: 'Hospitals, clinics, healthcare facilities',
      icon: '🏥',
      detectionThreshold: 0.85,
      primaryDocuments: ['aadhaar', 'medical_report', 'insurance_card', 'pan'],
      keywords: ['hospital', 'clinic', 'healthcare', 'medical', 'doctor'],
    ),
    IndustryConfig(
      id: 'visa_agent',
      name: 'Visa & Travel Agent',
      description: 'Travel agencies, visa consultants',
      icon: '✈️',
      detectionThreshold: 0.90,
      primaryDocuments: ['passport', 'aadhaar', 'pan', 'bank_statement'],
      keywords: ['visa', 'travel', 'passport', 'immigration', 'tour'],
    ),
    IndustryConfig(
      id: 'real_estate',
      name: 'Real Estate',
      description: 'Property dealers, builders, agents',
      icon: '🏠',
      detectionThreshold: 0.80,
      primaryDocuments: ['aadhaar', 'pan', 'address_proof', 'bank_statement'],
      keywords: ['property', 'real estate', 'builder', 'flat', 'house'],
    ),
    IndustryConfig(
      id: 'jewelry',
      name: 'Jewelry Shop',
      description: 'Jewelers, gold shops (KYC heavy)',
      icon: '💎',
      detectionThreshold: 0.80,
      primaryDocuments: ['aadhaar', 'pan', 'address_proof'],
      keywords: ['jewelry', 'gold', 'diamond', 'ornament', 'jeweller'],
    ),
    IndustryConfig(
      id: 'nbfc',
      name: 'NBFC & Microfinance',
      description: 'Non-banking financial companies',
      icon: '🏦',
      detectionThreshold: 0.85,
      primaryDocuments: ['aadhaar', 'pan', 'bank_statement', 'income_proof'],
      keywords: ['loan', 'finance', 'nbfc', 'microfinance', 'credit'],
    ),
    IndustryConfig(
      id: 'coaching_center',
      name: 'Coaching Center',
      description: 'Tuition classes, coaching institutes',
      icon: '📚',
      detectionThreshold: 0.75,
      primaryDocuments: ['aadhaar', 'student_id', 'address_proof'],
      keywords: ['coaching', 'tuition', 'class', 'institute', 'academy'],
    ),
    IndustryConfig(
      id: 'ca_firm',
      name: 'CA Firm',
      description: 'Chartered Accountants, tax consultants',
      icon: '📋',
      detectionThreshold: 0.80,
      primaryDocuments: ['pan', 'aadhaar', 'bank_statement', 'itr'],
      keywords: ['ca', 'chartered', 'accountant', 'tax', 'audit', 'gst'],
    ),
    IndustryConfig(
      id: 'marriage_bureau',
      name: 'Marriage Bureau',
      description: 'Matchmaking services, matrimonial',
      icon: '💒',
      detectionThreshold: 0.80,
      primaryDocuments: ['aadhaar', 'biodata', 'address_proof', 'photo'],
      keywords: ['marriage', 'matrimonial', 'matchmaking', 'wedding'],
    ),
    IndustryConfig(
      id: 'school',
      name: 'School & College',
      description: 'Educational institutions',
      icon: '🎓',
      detectionThreshold: 0.85,
      primaryDocuments: ['aadhaar', 'student_id', 'birth_certificate'],
      keywords: ['school', 'college', 'university', 'education', 'student'],
    ),
    IndustryConfig(
      id: 'finance_company',
      name: 'Finance Company',
      description: 'Loan providers, financial services',
      icon: '💰',
      detectionThreshold: 0.85,
      primaryDocuments: ['aadhaar', 'pan', 'bank_statement', 'income_proof'],
      keywords: ['finance', 'loan', 'emi', 'credit', 'lending'],
    ),
    IndustryConfig(
      id: 'automotive',
      name: 'Automotive Dealer',
      description: 'Car dealerships, vehicle sales',
      icon: '🚗',
      detectionThreshold: 0.80,
      primaryDocuments: ['aadhaar', 'pan', 'driving_license', 'address_proof'],
      keywords: ['car', 'vehicle', 'automobile', 'dealer', 'showroom'],
    ),
    IndustryConfig(
      id: 'ecommerce',
      name: 'E-commerce',
      description: 'Online stores, delivery services',
      icon: '🛒',
      detectionThreshold: 0.75,
      primaryDocuments: ['aadhaar', 'address_proof', 'phone_number'],
      keywords: ['ecommerce', 'online', 'delivery', 'store', 'shop'],
    ),
    IndustryConfig(
      id: 'other',
      name: 'Other',
      description: 'Other business types',
      icon: '🏢',
      detectionThreshold: 0.80,
      primaryDocuments: ['aadhaar', 'pan', 'address_proof'],
      keywords: [],
    ),
  ];

  /// Get industry by ID
  static IndustryConfig? getById(String id) {
    try {
      return industries.firstWhere((i) => i.id == id);
    } catch (_) {
      return null;
    }
  }

  /// Get threshold for industry
  static double getThreshold(String industryId) {
    return getById(industryId)?.detectionThreshold ?? 0.80;
  }
}
