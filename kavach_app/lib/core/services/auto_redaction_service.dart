import 'dart:io';
import 'dart:ui';
import 'package:flutter/foundation.dart';
import 'package:google_mlkit_text_recognition/google_mlkit_text_recognition.dart';
import 'package:image/image.dart' as img;
import 'package:flutter_riverpod/flutter_riverpod.dart';

class AutoRedactionService {
  final TextRecognizer _textRecognizer = TextRecognizer(script: TextRecognitionScript.latin);
  
  static final _aadhaarRegex = RegExp(r'\b\d{4}\s?\d{4}\s?\d{4}\b');
  static final _panRegex = RegExp(r'\b[A-Z]{5}\d{4}[A-Z]\b', caseSensitive: false);

  /// Analyzes an image, finds PII, and returns a new image file with black bars over the PII.
  Future<File?> redactPII(File imageFile) async {
    try {
      final inputImage = InputImage.fromFile(imageFile);
      final RecognizedText recognizedText = await _textRecognizer.processImage(inputImage);

      // Collect bounding boxes of sensitive data
      List<Rect> boxesToRedact = [];

      for (TextBlock block in recognizedText.blocks) {
        for (TextLine line in block.lines) {
          final text = line.text;
          if (_aadhaarRegex.hasMatch(text) || _panRegex.hasMatch(text)) {
            boxesToRedact.add(line.boundingBox);
          }
        }
      }

      if (boxesToRedact.isEmpty) {
        return imageFile; // No redaction needed
      }

      // Load image for manipulation
      final bytes = await imageFile.readAsBytes();
      final image = img.decodeImage(bytes);
      if (image == null) return null;

      // Draw black bars
      for (final box in boxesToRedact) {
        img.fillRect(
          image,
          x1: box.left.toInt(),
          y1: box.top.toInt(),
          x2: box.right.toInt(),
          y2: box.bottom.toInt(),
          color: img.ColorRgb8(0, 0, 0),
        );
      }

      // Save redacted image
      final redactedBytes = img.encodeJpg(image, quality: 90);
      final newPath = imageFile.path.replaceAll(RegExp(r'\.jpg|\.png'), '_redacted.jpg');
      final redactedFile = File(newPath);
      await redactedFile.writeAsBytes(redactedBytes);

      return redactedFile;
    } catch (e) {
      debugPrint('AutoRedaction Error: $e');
      return null;
    }
  }

  void dispose() {
    _textRecognizer.close();
  }
}

final autoRedactionServiceProvider = Provider<AutoRedactionService>((ref) {
  final service = AutoRedactionService();
  ref.onDispose(() => service.dispose());
  return service;
});
