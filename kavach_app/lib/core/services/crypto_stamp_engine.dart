import 'dart:io';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:crypto/crypto.dart';
import 'dart:convert';
import 'package:syncfusion_flutter_pdf/pdf.dart';
import 'package:qr_flutter/qr_flutter.dart';
import 'dart:ui' as ui;

class CryptoStampEngine {
  /// Computes SHA-256 hash of a file
  Future<String> computeFileHash(File file) async {
    final bytes = await file.readAsBytes();
    final digest = sha256.convert(bytes);
    return digest.toString();
  }

  /// Appends an Audit Certificate Page to the end of a PDF Document
  Future<File> appendCertificatePage({
    required File originalPdf,
    required String vaultId,
    required ui.Image signatureImage,
    required Map<String, dynamic> biometrics,
    required String purpose,
  }) async {
    // Read the original PDF
    final bytes = await originalPdf.readAsBytes();
    final PdfDocument document = PdfDocument(inputBytes: bytes);
    
    // Hash the original content before adding the certificate
    final originalHash = sha256.convert(bytes).toString();

    // Create the new Audit Certificate Page
    final PdfPage certPage = document.pages.add();
    final PdfGraphics graphics = certPage.graphics;
    
    // 1. Draw Header
    final PdfFont titleFont = PdfStandardFont(PdfFontFamily.helvetica, 24, style: PdfFontStyle.bold);
    graphics.drawString('PrivacyKavach Audit Certificate', titleFont,
        bounds: Rect.fromLTWH(0, 50, certPage.getClientSize().width, 30));

    // 2. Draw Metadata
    final PdfFont bodyFont = PdfStandardFont(PdfFontFamily.helvetica, 12);
    final String metadataText = '''
Vault ID: $vaultId
Purpose: $purpose
Original SHA-256 Hash: $originalHash
Timestamp: ${DateTime.now().toIso8601String()}
Biometric Profile (Simulated Speed/Pressure Hash): ${sha256.convert(utf8.encode(biometrics.toString())).toString().substring(0, 16)}
    ''';
    
    graphics.drawString(metadataText, bodyFont,
        bounds: Rect.fromLTWH(0, 100, certPage.getClientSize().width, 100));

    // 3. Draw Vector Signature
    final ByteData? signatureBytes = await signatureImage.toByteData(format: ui.ImageByteFormat.png);
    if (signatureBytes != null) {
      graphics.drawString('Digital Signature:', PdfStandardFont(PdfFontFamily.helvetica, 14, style: PdfFontStyle.bold),
          bounds: Rect.fromLTWH(0, 220, certPage.getClientSize().width, 20));
      
      final PdfBitmap pdfSignature = PdfBitmap(signatureBytes.buffer.asUint8List());
      graphics.drawImage(pdfSignature, const Rect.fromLTWH(0, 250, 200, 100));
    }

    // 4. Generate and Draw Cryptographic QR Code
    final qrData = 'kavach://verify/$vaultId?hash=$originalHash';
    final qrImage = await _generateQrCodeImage(qrData);
    
    if (qrImage != null) {
       graphics.drawString('Cryptographic Verification QR:', PdfStandardFont(PdfFontFamily.helvetica, 14, style: PdfFontStyle.bold),
          bounds: Rect.fromLTWH(0, 400, certPage.getClientSize().width, 20));
       final PdfBitmap pdfQr = PdfBitmap(qrImage);
       graphics.drawImage(pdfQr, const Rect.fromLTWH(0, 430, 150, 150));
    }

    // Save and Write
    final List<int> signedBytes = await document.save();
    document.dispose();

    // In a real app we'd save to a temp path then move it
    final newPath = originalPdf.path.replaceAll('.pdf', '_signed.pdf');
    final signedFile = File(newPath);
    await signedFile.writeAsBytes(signedBytes);

    return signedFile;
  }

  Future<Uint8List?> _generateQrCodeImage(String data) async {
    final qrValidationResult = QrValidator.validate(
      data: data,
      version: QrVersions.auto,
      errorCorrectionLevel: QrErrorCorrectLevel.L,
    );
    if (qrValidationResult.status == QrValidationStatus.valid) {
      final qrCode = qrValidationResult.qrCode;
      final painter = QrPainter.withQr(
        qr: qrCode!,
        dataModuleStyle: const QrDataModuleStyle(color: Color(0xFF000000), dataModuleShape: QrDataModuleShape.square),
        eyeStyle: const QrEyeStyle(color: Color(0xFF000000), eyeShape: QrEyeShape.square),
        gapless: true,
      );
      final picData = await painter.toImageData(2048, format: ui.ImageByteFormat.png);
      return picData?.buffer.asUint8List();
    }
    return null;
  }
}

final cryptoStampEngineProvider = Provider<CryptoStampEngine>((ref) {
  return CryptoStampEngine();
});
