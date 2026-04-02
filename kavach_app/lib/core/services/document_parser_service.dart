import 'dart:io';
import 'package:excel/excel.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:syncfusion_flutter_pdf/pdf.dart';
import 'package:kavach_app/core/services/ai_classification_service.dart';

class DocumentParserService {
  final AIClassificationService _classifier;

  DocumentParserService(this._classifier);

  Future<PIIDetectionResult> processFile(File file) async {
    final extension = file.path.split('.').last.toLowerCase();

    if (extension == 'pdf') {
      return _processPdf(file);
    } else if (extension == 'xlsx' || extension == 'xls') {
      return _processExcel(file);
    } else if (extension == 'jpg' || extension == 'jpeg' || extension == 'png') {
      return _classifier.classifyImage(file);
    }

    // Default: unsupported type
    return PIIDetectionResult(
      piiType: PIIType.none,
      confidence: 1.0,
      extractedText: '',
    );
  }

  Future<PIIDetectionResult> _processPdf(File file) async {
    try {
      final bytes = await file.readAsBytes();
      final PdfDocument document = PdfDocument(inputBytes: bytes);
      
      final PdfTextExtractor extractor = PdfTextExtractor(document);
      final String text = extractor.extractText();
      document.dispose();

      return _classifier.classifyText(text);
    } catch (e) {
      return PIIDetectionResult(
        piiType: PIIType.none,
        confidence: 0.0,
        extractedText: 'Error extracting PDF: $e',
      );
    }
  }

  Future<PIIDetectionResult> _processExcel(File file) async {
    try {
      final bytes = await file.readAsBytes();
      var excel = Excel.decodeBytes(bytes);
      
      StringBuffer extractedText = StringBuffer();

      for (var table in excel.tables.keys) {
        final sheet = excel.tables[table];
        if (sheet != null) {
          for (var row in sheet.rows) {
            for (var cell in row) {
              if (cell?.value != null) {
                extractedText.write('${cell!.value.toString()} ');
              }
            }
            extractedText.writeln();
          }
        }
      }

      return _classifier.classifyText(extractedText.toString());
    } catch (e) {
      return PIIDetectionResult(
        piiType: PIIType.none,
        confidence: 0.0,
        extractedText: 'Error extracting Excel: $e',
      );
    }
  }
}

final documentParserServiceProvider = Provider<DocumentParserService>((ref) {
  final classifier = ref.watch(aiClassificationServiceProvider);
  return DocumentParserService(classifier);
});
