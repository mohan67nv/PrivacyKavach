import 'dart:io';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_mlkit_text_recognition/google_mlkit_text_recognition.dart';

enum PIIType {
  none,
  aadhaar,
  pan,
  passport,
  voterId,
  drivingLicense,
  bankStatement,
  medicalReport,
  phoneNumber,
  emailAddress,
  addressProof,
  bulkPiiList,
}

class PIIDetectionResult {
  final PIIType piiType;
  final double confidence;
  final String extractedText;

  PIIDetectionResult({
    required this.piiType,
    required this.confidence,
    required this.extractedText,
  });
}

/// Service to detect PII from images or raw text.
/// Uses Google ML Kit for fast on-device Text Recognition, 
/// coupled with Regex matching for Indian Document Formats.
class AIClassificationService {
  final TextRecognizer _textRecognizer = TextRecognizer(script: TextRecognitionScript.latin);

  // Basic regex for Indian PII types
  // Aadhaar format: 12 digits, sometimes grouped by spaces (e.g., 1234 5678 9012)
  static final _aadhaarRegex = RegExp(r'\b\d{4}\s?\d{4}\s?\d{4}\b');
  // PAN format: 5 letters, 4 digits, 1 letter (e.g., ABCDE1234F)
  static final _panRegex = RegExp(r'\b[A-Z]{5}\d{4}[A-Z]\b', caseSensitive: false);
  
  /// Classify an image file by extracting its text and passing it to the matcher
  Future<PIIDetectionResult> classifyImage(File imageFile) async {
    final inputImage = InputImage.fromFile(imageFile);
    final RecognizedText recognizedText = await _textRecognizer.processImage(inputImage);
    final text = recognizedText.text;

    return classifyText(text);
  }

  /// Classify raw text based on PII patterns
  Future<PIIDetectionResult> classifyText(String text) async {
    // Strip newlines to help regex across wrapped text
    final cleanText = text.replaceAll('\n', ' ');

    // Check Aadhaar
    if (_aadhaarRegex.hasMatch(cleanText)) {
      return PIIDetectionResult(
        piiType: PIIType.aadhaar,
        confidence: 0.95, // High confidence for explicit pattern match
        extractedText: text,
      );
    }

    // Check PAN
    if (_panRegex.hasMatch(cleanText)) {
      return PIIDetectionResult(
        piiType: PIIType.pan,
        confidence: 0.95,
        extractedText: text,
      );
    }

    // Fallback: None
    return PIIDetectionResult(
      piiType: PIIType.none,
      confidence: 1.0,
      extractedText: text,
    );
  }

  void dispose() {
    try {
      _textRecognizer.close();
    } catch (e) {
      // Ignore during testing where platform channels aren't available
    }
  }
}

final aiClassificationServiceProvider = Provider<AIClassificationService>((ref) {
  final service = AIClassificationService();
  ref.onDispose(() => service.dispose());
  return service;
});
