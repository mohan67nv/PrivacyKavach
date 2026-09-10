// ─── Scanner Sources ─────────────────────────────────────────────────────────

enum ScannerSource { camera, gallery, file, pdf }

// ─── Pipeline Stages ─────────────────────────────────────────────────────────

enum PipelineStage {
  capture,
  preprocess,
  deskew,
  languageDetect,
  ocr,
  classify,
  piiDetect,
  metadataExtract,
  personMatch,
  dedup,
  recommend,
}

// ─── Preprocessing Operations ────────────────────────────────────────────────

enum PreprocessOp {
  autoCrop,
  perspectiveCorrect,
  contrastEnhance,
  noiseReduce,
  binarize,
  rotateCorrect,
}

// ─── Document Types ──────────────────────────────────────────────────────────

enum DocumentType {
  aadhaar,
  pan,
  passport,
  voterId,
  drivingLicense,
  bankStatement,
  medicalReport,
  insuranceCard,
  studentId,
  biodata,
  addressProof,
  incomeProof,
  phoneNumber,
  emailAddress,
  bulkPiiList,
  unknown,
}

// ─── PII Fields ──────────────────────────────────────────────────────────────

enum PIIField {
  name,
  dateOfBirth,
  address,
  phone,
  email,
  aadhaarNumber,
  panNumber,
  passportNumber,
  voterIdNumber,
  licenseNumber,
  accountNumber,
  ifscCode,
  upiId,
  gstin,
  photo,
}

// ─── Confidence ──────────────────────────────────────────────────────────────

enum ConfidenceLevel { high, medium, low, uncertain }

class ConfidenceThresholds {
  final double high;
  final double medium;
  final double low;
  final double reject;

  const ConfidenceThresholds({
    required this.high,
    required this.medium,
    required this.low,
    required this.reject,
  });
}

const ConfidenceThresholds kDefaultConfidenceThresholds = ConfidenceThresholds(
  high: 0.90,
  medium: 0.70,
  low: 0.50,
  reject: 0.30,
);

ConfidenceLevel classifyConfidence(
  double score, [
  ConfidenceThresholds thresholds = kDefaultConfidenceThresholds,
]) {
  if (score >= thresholds.high) return ConfidenceLevel.high;
  if (score >= thresholds.medium) return ConfidenceLevel.medium;
  if (score >= thresholds.low) return ConfidenceLevel.low;
  return ConfidenceLevel.uncertain;
}

// ─── Scanner Decisions ───────────────────────────────────────────────────────

enum ScannerDecision { protect, delete, ignore, move, encrypt, archive }

// ─── Scanner Recommendations ─────────────────────────────────────────────────

enum ScannerRecommendation { protect, review, ignore }

ScannerRecommendation recommendFromConfidence(
  double confidence, [
  ConfidenceThresholds thresholds = kDefaultConfidenceThresholds,
]) {
  final level = classifyConfidence(confidence, thresholds);
  switch (level) {
    case ConfidenceLevel.high:
      return ScannerRecommendation.protect;
    case ConfidenceLevel.medium:
      return ScannerRecommendation.review;
    case ConfidenceLevel.low:
    case ConfidenceLevel.uncertain:
      return ScannerRecommendation.ignore;
  }
}

// ─── Device Tier Budgets ─────────────────────────────────────────────────────

enum DeviceTier { low, mid, high }

enum ModelSize { tiny, small, full }

class TierBudget {
  final DeviceTier tier;
  final int maxScanTimeMs;
  final int maxMemoryMb;
  final int maxBatchSize;
  final int ocrConcurrency;
  final ModelSize modelSize;

  const TierBudget({
    required this.tier,
    required this.maxScanTimeMs,
    required this.maxMemoryMb,
    required this.maxBatchSize,
    required this.ocrConcurrency,
    required this.modelSize,
  });
}

const List<TierBudget> kTierBudgets = [
  TierBudget(
    tier: DeviceTier.low,
    maxScanTimeMs: 5000,
    maxMemoryMb: 128,
    maxBatchSize: 3,
    ocrConcurrency: 1,
    modelSize: ModelSize.tiny,
  ),
  TierBudget(
    tier: DeviceTier.mid,
    maxScanTimeMs: 3000,
    maxMemoryMb: 256,
    maxBatchSize: 10,
    ocrConcurrency: 2,
    modelSize: ModelSize.small,
  ),
  TierBudget(
    tier: DeviceTier.high,
    maxScanTimeMs: 1500,
    maxMemoryMb: 512,
    maxBatchSize: 25,
    ocrConcurrency: 4,
    modelSize: ModelSize.full,
  ),
];

TierBudget budgetForTier(DeviceTier tier) {
  return kTierBudgets.firstWhere((b) => b.tier == tier);
}

// ─── Scan Session ────────────────────────────────────────────────────────────

enum ScanSessionStatus { active, processing, awaitingDecision, completed, cancelled }

// ─── Scan Item Result ────────────────────────────────────────────────────────

class ScanItemResult {
  final String id;
  final String sessionId;
  final ScannerSource source;
  final DocumentType documentType;
  final double confidence;
  final ConfidenceLevel confidenceLevel;
  final List<PIIField> piiFieldsDetected;
  final ScannerRecommendation recommendation;
  final ScannerDecision? decision;
  final String? languageDetected;
  final String? dedupMatch;
  final String? personMatch;
  final List<PreprocessOp> preprocessOps;
  final int pipelineMs;

  const ScanItemResult({
    required this.id,
    required this.sessionId,
    required this.source,
    required this.documentType,
    required this.confidence,
    required this.confidenceLevel,
    required this.piiFieldsDetected,
    required this.recommendation,
    this.decision,
    this.languageDetected,
    this.dedupMatch,
    this.personMatch,
    required this.preprocessOps,
    required this.pipelineMs,
  });
}

// ─── Supported Languages ─────────────────────────────────────────────────────

const List<String> kSupportedLanguages = [
  'en', 'hi', 'mr', 'ta', 'te', 'kn', 'bn', 'gu', 'ml', 'pa',
];
