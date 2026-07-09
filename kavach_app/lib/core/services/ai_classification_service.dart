import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_mlkit_text_recognition/google_mlkit_text_recognition.dart';
import 'package:tflite_flutter/tflite_flutter.dart';
import 'package:image/image.dart' as img;

/// Mirrors the 16 values of the `pii_document_type` Postgres enum
/// (supabase/migrations/001_initial_schema.sql). Keep in sync with
/// [PIITypeDbValue.dbValue] below -- that's the single source of truth for
/// the Dart-enum-identifier -> DB-enum-string mapping.
enum PIIType {
  none,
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
}

/// `pii_document_type` is snake_case; several PIIType identifiers are
/// necessarily camelCase (Dart enum naming). Using `PIIType.voterId.name`
/// directly (as vault_service.dart previously did for the AI-classification
/// path) produces "voterId", which the DB enum rejects -- only single-word
/// values like "aadhaar"/"pan"/"none" happened to survive that bug
/// unnoticed. This extension is the one place that mapping is defined.
extension PIITypeDbValue on PIIType {
  String get dbValue {
    switch (this) {
      case PIIType.none:
        // Not a real pii_document_type value (the enum has no "no PII"
        // member -- 'other' means "is PII, uncategorized", a different
        // thing). vault_service.dart checks for this exact string to skip
        // the DB insert entirely for non-PII files, so this value is
        // designed to never actually reach the database.
        return 'none';
      case PIIType.aadhaar:
        return 'aadhaar';
      case PIIType.pan:
        return 'pan';
      case PIIType.passport:
        return 'passport';
      case PIIType.voterId:
        return 'voter_id';
      case PIIType.drivingLicense:
        return 'driving_license';
      case PIIType.bankStatement:
        return 'bank_statement';
      case PIIType.medicalReport:
        return 'medical_report';
      case PIIType.insuranceCard:
        return 'insurance_card';
      case PIIType.studentId:
        return 'student_id';
      case PIIType.biodata:
        return 'biodata';
      case PIIType.addressProof:
        return 'address_proof';
      case PIIType.incomeProof:
        return 'income_proof';
      case PIIType.phoneNumber:
        return 'phone_number';
      case PIIType.emailAddress:
        return 'email_address';
      case PIIType.bulkPiiList:
        return 'bulk_pii_list';
    }
  }
}

/// Which detection mechanism actually produced a [PIIDetectionResult].
/// Lets callers/telemetry distinguish "the on-device model said so" from
/// "no model was available, this is a regex/keyword guess" instead of
/// treating every result as equally authoritative.
enum ClassificationSource { model, regex, keyword, none }

/// Whether the on-device TFLite classifier is actually usable right now.
/// Surfaced explicitly (rather than only a debug-log line, as before) so
/// callers can distinguish "no model shipped yet" from "model shipped but
/// this specific inference failed," per Sprint 5's requirement to fail
/// gracefully and legibly rather than just silently falling back.
enum ModelStatus { notAvailable, loaded, loadFailed, inferenceFailed }

class PIIDetectionResult {
  final PIIType piiType;
  final double confidence;
  final String extractedText;
  final ClassificationSource source;
  final ModelStatus modelStatus;

  PIIDetectionResult({
    required this.piiType,
    required this.confidence,
    required this.extractedText,
    this.source = ClassificationSource.none,
    this.modelStatus = ModelStatus.notAvailable,
  });
}

/// A single model-produced classification, before it's wrapped into a
/// [PIIDetectionResult] with source/status metadata.
class ModelClassification {
  final PIIType piiType;
  final double confidence;
  ModelClassification(this.piiType, this.confidence);
}

/// Pluggable on-device PII document classifier. [TFLitePiiClassifierModel]
/// is the only implementation today (and has no real model file behind it
/// yet -- see KNOWN_GAPS.md), but [AIClassificationService] depends on this
/// interface, not the TFLite class directly, so swapping in a real trained
/// model (or a different runtime entirely) later never has to touch the
/// regex/keyword fallback logic below.
abstract class PiiClassifierModel {
  Future<void> load();
  bool get isLoaded;
  ModelStatus get status;
  Future<ModelClassification?> classify(File imageFile);
  Future<void> dispose();
}

class TFLitePiiClassifierModel implements PiiClassifierModel {
  Interpreter? _interpreter;
  List<String> _labels = [];
  ModelStatus _status = ModelStatus.notAvailable;

  static const double _confidenceThreshold = 0.6; // see KNOWN_GAPS.md: provisional, uncalibrated

  @override
  bool get isLoaded => _status == ModelStatus.loaded;

  @override
  ModelStatus get status => _status;

  @override
  Future<void> load() async {
    try {
      _interpreter = await Interpreter.fromAsset('assets/models/pii_model.tflite');
      final labelsData = await rootBundle.loadString('assets/models/labels.txt');
      _labels = labelsData.split('\n').where((s) => s.trim().isNotEmpty).toList();
      _status = ModelStatus.loaded;
      debugPrint('AIClassificationService: TFLite model loaded successfully.');
    } catch (e) {
      // Expected today -- no pii_model.tflite is bundled yet (needs a real
      // trained model + labeled dataset, see KNOWN_GAPS.md). Not an error
      // state for the app: every caller falls back to OCR+regex/keyword.
      debugPrint('AIClassificationService: TFLite model not available, using OCR fallback. ($e)');
      _status = ModelStatus.notAvailable;
    }
  }

  @override
  Future<ModelClassification?> classify(File imageFile) async {
    if (!isLoaded || _interpreter == null || _labels.isEmpty) return null;

    try {
      final imageBytes = await imageFile.readAsBytes();
      final image = img.decodeImage(imageBytes);
      if (image == null) return null;

      final resizedImage = img.copyResize(image, width: 224, height: 224);

      // Input tensor [1, 224, 224, 3]
      var input = List.generate(1, (i) => List.generate(224, (y) => List.generate(224, (x) => List.filled(3, 0.0))));
      for (int y = 0; y < 224; y++) {
        for (int x = 0; x < 224; x++) {
          final pixel = resizedImage.getPixel(x, y);
          input[0][y][x][0] = pixel.r / 255.0;
          input[0][y][x][1] = pixel.g / 255.0;
          input[0][y][x][2] = pixel.b / 255.0;
        }
      }

      // Output tensor [1, NUM_CLASSES]
      var output = List.generate(1, (i) => List.filled(_labels.length, 0.0));
      _interpreter!.run(input, output);

      double maxConfidence = 0;
      int maxIndex = 0;
      for (int i = 0; i < output[0].length; i++) {
        if (output[0][i] > maxConfidence) {
          maxConfidence = output[0][i];
          maxIndex = i;
        }
      }

      if (maxConfidence > _confidenceThreshold) {
        return ModelClassification(_mapLabelToType(_labels[maxIndex]), maxConfidence);
      }
      return null;
    } catch (e) {
      debugPrint('TFLite inference failed: $e');
      _status = ModelStatus.inferenceFailed;
      return null;
    }
  }

  static PIIType _mapLabelToType(String label) {
    switch (label.toLowerCase()) {
      case 'aadhaar':
        return PIIType.aadhaar;
      case 'pan':
        return PIIType.pan;
      case 'passport':
        return PIIType.passport;
      case 'voter_id':
        return PIIType.voterId;
      case 'driving_license':
        return PIIType.drivingLicense;
      case 'bank_statement':
        return PIIType.bankStatement;
      case 'medical_report':
        return PIIType.medicalReport;
      case 'insurance_card':
        return PIIType.insuranceCard;
      case 'student_id':
        return PIIType.studentId;
      case 'biodata':
        return PIIType.biodata;
      case 'address_proof':
        return PIIType.addressProof;
      case 'income_proof':
        return PIIType.incomeProof;
      case 'phone_number':
        return PIIType.phoneNumber;
      case 'email_address':
        return PIIType.emailAddress;
      case 'bulk_pii_list':
        return PIIType.bulkPiiList;
      case 'other':
      default:
        return PIIType.none;
    }
  }

  @override
  Future<void> dispose() async {
    try {
      _interpreter?.close();
    } catch (_) {
      // Ignore
    }
  }
}

/// Service to detect PII from images or raw text.
///
/// Tries the pluggable [PiiClassifierModel] first (a real trained model,
/// once one is shipped -- see KNOWN_GAPS.md); when it's unavailable or not
/// confident, falls back to two rule-based tiers over OCR/extracted text:
///   1. Structured regex for types with a real, validatable ID format
///      (Aadhaar, PAN, passport, voter ID, phone, email; driving license as
///      a best-effort/provisional pattern -- format varies significantly by
///      Indian state).
///   2. Keyword scoring for document types with no fixed ID format at all
///      (bank statement, medical report, address proof, insurance card,
///      student ID, biodata, income proof) -- genuinely lower-confidence
///      than a format match, and scored/labeled as such rather than given
///      the same flat confidence as a validated pattern.
class AIClassificationService {
  final TextRecognizer _textRecognizer = TextRecognizer(script: TextRecognitionScript.latin);
  final PiiClassifierModel _model;

  AIClassificationService({PiiClassifierModel? model}) : _model = model ?? TFLitePiiClassifierModel() {
    _model.load();
  }

  ModelStatus get modelStatus => _model.status;

  // ---- Structured, format-validated patterns (high confidence tier) ----
  static final _aadhaarRegex = RegExp(r'\b\d{4}\s?\d{4}\s?\d{4}\b');
  static final _panRegex = RegExp(r'\b[A-Z]{5}\d{4}[A-Z]\b', caseSensitive: false);
  // 1 letter + 7 digits -- standard Indian passport number shape. Provisional:
  // this is a loose enough pattern that it can false-positive on unrelated
  // alphanumeric codes; there's no checksum to validate against like PAN's
  // structure implies.
  static final _passportRegex = RegExp(r'\b[A-Z][0-9]{7}\b', caseSensitive: false);
  // 3 letters + 7 digits -- Indian EPIC (voter ID) number shape.
  static final _voterIdRegex = RegExp(r'\b[A-Z]{3}[0-9]{7}\b', caseSensitive: false);
  // Indian mobile numbers: optional +91, then 6-9 followed by 9 digits.
  // Same pattern as supabase/functions/redact-pii/index.ts's RegExPIIDetector
  // -- kept identical deliberately so client and server agree on what
  // "looks like a phone number" means.
  static final _phoneRegex = RegExp(r'\b(\+91[\-\s]?)?[6789]\d{9}\b');
  static final _emailRegex = RegExp(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b');
  // SS-RR-YYYY-NNNNNNN-shaped -- provisional/best-effort only. Indian
  // driving license formats vary meaningfully by issuing state and era;
  // this catches the common shape but is deliberately backed up by keyword
  // scoring below rather than trusted alone.
  static final _drivingLicenseRegex = RegExp(r'\b[A-Z]{2}[\-\s]?\d{1,2}[\-\s]?\d{4}[\-\s]?\d{7}\b', caseSensitive: false);

  // ---- Keyword scoring (lower confidence tier -- no fixed ID format) ----
  static final Map<PIIType, List<String>> _keywordSignals = {
    PIIType.bankStatement: ['ifsc', 'account number', 'a/c no', 'statement of account', 'bank statement', 'micr code'],
    PIIType.medicalReport: ['diagnosis', 'patient name', 'prescription', 'physician', 'medical report', 'hospital'],
    PIIType.addressProof: ['address proof', 'permanent address', 'residential address'],
    PIIType.insuranceCard: ['policy number', 'sum insured', 'insurance policy', 'insurer'],
    PIIType.studentId: ['student id', 'roll number', 'enrollment number', 'college id', 'university id'],
    PIIType.biodata: ['biodata', 'matrimonial', 'horoscope', 'gothra'],
    PIIType.incomeProof: ['form 16', 'salary slip', 'gross salary', 'net pay', 'income certificate'],
    PIIType.drivingLicense: ['driving licence', 'driving license', 'transport authority', 'rto', 'motor vehicles'],
  };

  /// Classify an image file: pluggable model first, OCR+regex/keyword fallback.
  Future<PIIDetectionResult> classifyImage(File imageFile) async {
    final modelResult = await _model.classify(imageFile);
    if (modelResult != null) {
      return PIIDetectionResult(
        piiType: modelResult.piiType,
        confidence: modelResult.confidence,
        extractedText: 'Model classification',
        source: ClassificationSource.model,
        modelStatus: ModelStatus.loaded,
      );
    }

    debugPrint('AIClassificationService: Using OCR fallback (model status: ${_model.status.name}).');
    final inputImage = InputImage.fromFile(imageFile);
    final RecognizedText recognizedText = await _textRecognizer.processImage(inputImage);
    return classifyText(recognizedText.text);
  }

  /// Classify raw/extracted text using structured regex first, then
  /// keyword scoring, in both cases counting repeated matches so a file
  /// containing many distinct PII instances (a spreadsheet export, a
  /// scanned list) is recognized as bulk PII rather than misclassified as
  /// a single document of whichever type happened to match first.
  Future<PIIDetectionResult> classifyText(String text) async {
    final cleanText = text.replaceAll('\n', ' ');
    final status = _model.status;

    // Bulk-list detection: several distinct structured-PII matches in one
    // file is a real, direct signal ("this is a list"), not a heuristic
    // guess -- checked before single-type classification.
    const bulkThreshold = 5;
    final aadhaarMatches = _aadhaarRegex.allMatches(cleanText).length;
    final phoneMatches = _phoneRegex.allMatches(cleanText).length;
    final emailMatches = _emailRegex.allMatches(cleanText).length;
    if (aadhaarMatches >= bulkThreshold || phoneMatches >= bulkThreshold || emailMatches >= bulkThreshold) {
      return PIIDetectionResult(
        piiType: PIIType.bulkPiiList,
        confidence: 0.9,
        extractedText: text,
        source: ClassificationSource.regex,
        modelStatus: status,
      );
    }

    // Structured, format-validated matches -- highest confidence tier.
    final structuredMatches = <PIIType, RegExp>{
      PIIType.aadhaar: _aadhaarRegex,
      PIIType.pan: _panRegex,
      PIIType.emailAddress: _emailRegex,
      PIIType.phoneNumber: _phoneRegex,
      PIIType.passport: _passportRegex,
      PIIType.voterId: _voterIdRegex,
    };
    for (final entry in structuredMatches.entries) {
      if (entry.value.hasMatch(cleanText)) {
        return PIIDetectionResult(
          piiType: entry.key,
          confidence: _structuredConfidence(entry.key),
          extractedText: text,
          source: ClassificationSource.regex,
          modelStatus: status,
        );
      }
    }

    // Driving license: regex + keyword corroboration, since the format
    // alone isn't reliable enough to trust in isolation.
    final lowerText = cleanText.toLowerCase();
    final dlKeywordHits = _keywordSignals[PIIType.drivingLicense]!.where(lowerText.contains).length;
    if (_drivingLicenseRegex.hasMatch(cleanText) && dlKeywordHits > 0) {
      return PIIDetectionResult(
        piiType: PIIType.drivingLicense,
        confidence: 0.85,
        extractedText: text,
        source: ClassificationSource.regex,
        modelStatus: status,
      );
    }

    // Keyword scoring for document types with no fixed ID format at all.
    // Confidence scales with corroborating hit count but is capped well
    // below the structured tier -- this is a genuinely weaker signal and
    // is scored as such rather than given a flat, overstated confidence.
    PIIType? bestType;
    int bestHits = 0;
    for (final entry in _keywordSignals.entries) {
      if (entry.key == PIIType.drivingLicense) continue; // handled above
      final hits = entry.value.where(lowerText.contains).length;
      if (hits > bestHits) {
        bestHits = hits;
        bestType = entry.key;
      }
    }
    if (bestType != null && bestHits > 0) {
      final confidence = (0.55 + 0.1 * bestHits.clamp(0, 3)).clamp(0.0, 0.85);
      return PIIDetectionResult(
        piiType: bestType,
        confidence: confidence,
        extractedText: text,
        source: ClassificationSource.keyword,
        modelStatus: status,
      );
    }

    return PIIDetectionResult(
      piiType: PIIType.none,
      confidence: 1.0,
      extractedText: text,
      source: ClassificationSource.none,
      modelStatus: status,
    );
  }

  /// Confidence for a structured-format match. Not a single flat constant
  /// (the previous 0.95-for-everything was itself an unbacked guess) --
  /// Aadhaar/PAN have checksum-like structure that makes a match genuinely
  /// distinctive; phone/email formats are unambiguous; passport/voter ID
  /// patterns are looser (no check digit), so scored slightly lower.
  /// Still provisional pending real calibration against a labeled dataset
  /// -- see KNOWN_GAPS.md.
  double _structuredConfidence(PIIType type) {
    switch (type) {
      case PIIType.aadhaar:
      case PIIType.pan:
        return 0.95;
      case PIIType.phoneNumber:
      case PIIType.emailAddress:
        return 0.9;
      case PIIType.passport:
      case PIIType.voterId:
        return 0.8;
      default:
        return 0.75;
    }
  }

  Future<void> dispose() async {
    try {
      await _textRecognizer.close();
      await _model.dispose();
    } catch (e) {
      // Ignore
    }
  }
}

final aiClassificationServiceProvider = Provider<AIClassificationService>((ref) {
  final service = AIClassificationService();
  ref.onDispose(() => service.dispose());
  return service;
});
