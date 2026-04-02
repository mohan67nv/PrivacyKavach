import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_mlkit_document_scanner/google_mlkit_document_scanner.dart';
import 'package:flutter/foundation.dart';

class DocumentScannerService {
  Future<DocumentScanningResult?> scanDocument({
    int pageLimit = 20,
    DocumentFormat format = DocumentFormat.pdf,
    ScannerMode mode = ScannerMode.full,
  }) async {
    try {
      final DocumentScannerOptions options = DocumentScannerOptions(
        documentFormats: {format},
        mode: mode,
        pageLimit: pageLimit,
        isGalleryImport: true,
      );

      final documentScanner = DocumentScanner(options: options);
      
      // Starts the native Android ML Kit Document Scanner UI
      final result = await documentScanner.scanDocument();
      
      documentScanner.close();
      return result;
    } catch (e) {
      debugPrint('Error starting native scanner: $e');
      return null;
    }
  }
}

final documentScannerProvider = Provider<DocumentScannerService>((ref) {
  return DocumentScannerService();
});
