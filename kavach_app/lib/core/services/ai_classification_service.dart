import 'dart:io';
import 'dart:typed_data';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_mlkit_text_recognition/google_mlkit_text_recognition.dart';
import 'package:tflite_flutter/tflite_flutter.dart';
import 'package:image/image.dart' as img;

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
/// Uses TFLite Image Classification for document type detection,
/// with fallback to Google ML Kit for fast on-device Text Recognition + Regex.
class AIClassificationService {
  final TextRecognizer _textRecognizer = TextRecognizer(script: TextRecognitionScript.latin);
  Interpreter? _interpreter;
  List<String> _labels = [];
  bool _isModelLoaded = false;

  // Basic regex for Indian PII types
  static final _aadhaarRegex = RegExp(r'\b\d{4}\s?\d{4}\s?\d{4}\b');
  static final _panRegex = RegExp(r'\b[A-Z]{5}\d{4}[A-Z]\b', caseSensitive: false);
  
  AIClassificationService() {
    _initModel();
  }

  Future<void> _initModel() async {
    try {
      _interpreter = await Interpreter.fromAsset('assets/models/pii_model.tflite');
      final labelsData = await rootBundle.loadString('assets/models/labels.txt');
      _labels = labelsData.split('\n').where((s) => s.trim().isNotEmpty).toList();
      _isModelLoaded = true;
      debugPrint('AIClassificationService: TFLite model loaded successfully.');
    } catch (e) {
      debugPrint('AIClassificationService: TFLite model failed to load (Fallback to OCR). Error: $e');
      _isModelLoaded = false;
    }
  }

  /// Classify an image file using TFLite, fallback to OCR
  Future<PIIDetectionResult> classifyImage(File imageFile) async {
    // 1. Try TFLite Model first
    if (_isModelLoaded && _interpreter != null && _labels.isNotEmpty) {
      try {
        final imageBytes = await imageFile.readAsBytes();
        final image = img.decodeImage(imageBytes);
        if (image != null) {
          final resizedImage = img.copyResize(image, width: 224, height: 224);
          
          // Prepare input tensor [1, 224, 224, 3]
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
          
          // Find max confidence
          double maxConfidence = 0;
          int maxIndex = 0;
          for (int i = 0; i < output[0].length; i++) {
            if (output[0][i] > maxConfidence) {
              maxConfidence = output[0][i];
              maxIndex = i;
            }
          }

          if (maxConfidence > 0.6) {
            return PIIDetectionResult(
              piiType: _mapLabelToType(_labels[maxIndex]),
              confidence: maxConfidence,
              extractedText: 'TFLite Classification',
            );
          }
        }
      } catch (e) {
        debugPrint('TFLite inference failed: $e');
      }
    }

    // 2. Fallback to ML Kit Text Recognition
    debugPrint('AIClassificationService: Using ML Kit Fallback');
    final inputImage = InputImage.fromFile(imageFile);
    final RecognizedText recognizedText = await _textRecognizer.processImage(inputImage);
    return classifyText(recognizedText.text);
  }

  /// Classify raw text based on PII patterns
  Future<PIIDetectionResult> classifyText(String text) async {
    final cleanText = text.replaceAll('\n', ' ');

    if (_aadhaarRegex.hasMatch(cleanText)) {
      return PIIDetectionResult(piiType: PIIType.aadhaar, confidence: 0.95, extractedText: text);
    }
    if (_panRegex.hasMatch(cleanText)) {
      return PIIDetectionResult(piiType: PIIType.pan, confidence: 0.95, extractedText: text);
    }

    return PIIDetectionResult(piiType: PIIType.none, confidence: 1.0, extractedText: text);
  }

  PIIType _mapLabelToType(String label) {
    switch (label.toLowerCase()) {
      case 'aadhaar': return PIIType.aadhaar;
      case 'pan': return PIIType.pan;
      case 'passport': return PIIType.passport;
      case 'voter_id': return PIIType.voterId;
      case 'driving_license': return PIIType.drivingLicense;
      case 'bank_statement': return PIIType.bankStatement;
      case 'medical_report': return PIIType.medicalReport;
      default: return PIIType.none;
    }
  }

  void dispose() {
    try {
      _textRecognizer.close();
      _interpreter?.close();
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
