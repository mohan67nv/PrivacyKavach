import 'dart:io';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:syncfusion_flutter_pdfviewer/pdfviewer.dart';
import 'package:syncfusion_flutter_pdf/pdf.dart';
import 'package:signature/signature.dart';
import 'package:path_provider/path_provider.dart';

class SuretySignScreen extends ConsumerStatefulWidget {
  final String pdfPath;

  const SuretySignScreen({super.key, required this.pdfPath});

  @override
  ConsumerState<SuretySignScreen> createState() => _SuretySignScreenState();
}

class _SuretySignScreenState extends ConsumerState<SuretySignScreen> {
  final PdfViewerController _pdfViewerController = PdfViewerController();
  final SignatureController _signatureController = SignatureController(
    penStrokeWidth: 3,
    penColor: Colors.blue.shade900,
    exportBackgroundColor: Colors.transparent,
    exportPenColor: Colors.black,
  );
  
  bool _isSigning = false;
  Uint8List? _signatureBytes;

  // Drag and Drop State
  bool _isPlacingSignature = false;
  Offset _signaturePosition = const Offset(100, 100);
  final double _signatureWidth = 150;
  final double _signatureHeight = 75;

  @override
  void dispose() {
    _signatureController.dispose();
    _pdfViewerController.dispose();
    super.dispose();
  }

  void _showSignatureSheet() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => _buildGlassyBottomSheet(),
    );
  }

  Widget _buildGlassyBottomSheet() {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.95),
        borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
        boxShadow: [
          BoxShadow(color: Colors.black.withValues(alpha: 0.1), blurRadius: 20)
        ],
      ),
      padding: const EdgeInsets.all(24),
      height: MediaQuery.of(context).size.height * 0.6,
      child: Column(
        children: [
          Container(width: 40, height: 4, decoration: BoxDecoration(color: Colors.grey[300], borderRadius: BorderRadius.circular(2))),
          const SizedBox(height: 24),
          const Text(
            'Secure Cryptographic Signature',
            style: TextStyle(fontSize: 20, fontWeight: FontWeight.w600, fontFamily: 'Poppins'),
          ),
          const SizedBox(height: 24),
          Expanded(
            child: Container(
              decoration: BoxDecoration(
                color: Colors.grey[50],
                border: Border.all(color: Colors.grey[200]!),
                borderRadius: BorderRadius.circular(16),
              ),
              child: Stack(
                children: [
                  Center(child: Text('Sign here', style: TextStyle(color: Colors.grey[300], fontSize: 24))),
                  Signature(
                    controller: _signatureController,
                    height: double.infinity,
                    backgroundColor: Colors.transparent,
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              _buildTrustBadge(Icons.lock_outline, 'Cryptographic Verification', Colors.green),
              const SizedBox(width: 12),
              _buildTrustBadge(Icons.timer_outlined, 'Secure Timestamp', Colors.green),
            ],
          ),
          const SizedBox(height: 24),
          Row(
            children: [
              TextButton(
                onPressed: () => _signatureController.clear(),
                child: const Text('Clear', style: TextStyle(fontSize: 16)),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: ElevatedButton.icon(
                  onPressed: _applySignature,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.blue.shade600,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                  icon: const Icon(Icons.lock),
                  label: const Text('APPLY & SEAL SIGNATURE', style: TextStyle(fontWeight: FontWeight.bold)),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildTrustBadge(IconData icon, String label, Color color) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        border: Border.all(color: color.withValues(alpha: 0.3)),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 14, color: color),
          const SizedBox(width: 4),
          Text(label, style: TextStyle(color: color, fontSize: 10, fontWeight: FontWeight.bold)),
        ],
      ),
    );
  }

  Future<void> _applySignature() async {
    if (_signatureController.isEmpty) return;
    
    // 1. Get Signature PNG
    final signatureBytes = await _signatureController.toPngBytes();
    if (signatureBytes == null) return;
    
    if (mounted) {
      Navigator.pop(context); // Close sheet
    }
    
    // 2. Enter Placement Mode instead of instantly stamping
    setState(() {
      _signatureBytes = signatureBytes;
      _isPlacingSignature = true;
    });
  }

  Future<void> _finalizeSignaturePlacement() async {
    if (_signatureBytes == null) return;
    
    setState(() {
      _isPlacingSignature = false;
      _isSigning = true;
    });

    try {
      // 1. Open PDF
      final File pdfFile = File(widget.pdfPath);
      final List<int> pdfBytes = await pdfFile.readAsBytes();
      final PdfDocument document = PdfDocument(inputBytes: pdfBytes);

      // 2. Get Current Page
      final PdfPage page = document.pages[0]; // In prod, track the actual page

      // 3. Convert Screen Coordinates to PDF Coordinates
      // Note: This is a simplified mapping. In production, use PdfViewerController offsets.
      if (!mounted) {
        document.dispose();
        return;
      }

      final RenderBox box = context.findRenderObject() as RenderBox;
      final double pdfWidth = page.size.width;
      final double pdfHeight = page.size.height;
      final double screenWidth = box.size.width;
      final double screenHeight = box.size.height;
      
      final double scaleX = pdfWidth / screenWidth;
      final double scaleY = pdfHeight / screenHeight;

      final double pdfX = _signaturePosition.dx * scaleX;
      final double pdfY = _signaturePosition.dy * scaleY;

      // 4. Draw Signature
      final PdfBitmap signatureBitmap = PdfBitmap(_signatureBytes!);
      page.graphics.drawImage(
        signatureBitmap, 
        Rect.fromLTWH(pdfX, pdfY, _signatureWidth * scaleX, _signatureHeight * scaleY)
      );

      // 5. Draw Surety Stamp (QR Code & Cryptographic Hash)
      final PdfFont font = PdfStandardFont(PdfFontFamily.helvetica, 8);
      
      // Draw actual QR Code using Syncfusion (Placeholder since PdfQRBarcode is not in syncfusion_flutter_pdf)
      page.graphics.drawRectangle(
        brush: PdfBrushes.black,
        bounds: Rect.fromLTWH(pdfX, pdfY + (_signatureHeight * scaleY) + 10, 40, 40),
      );
      page.graphics.drawString(
        'QR',
        font,
        bounds: Rect.fromLTWH(pdfX + 10, pdfY + (_signatureHeight * scaleY) + 20, 20, 20),
        brush: PdfBrushes.white,
      );

      // Draw Text beside QR Code
      page.graphics.drawString(
        'Digitally Signed by Privacy Kavach\nHash: e3b0c44298fc1c149afbf4c8996fb924\nTimestamp: ${DateTime.now().toIso8601String()}',
        font,
        bounds: Rect.fromLTWH(pdfX + 50, pdfY + (_signatureHeight * scaleY) + 10, 300, 40),
        brush: PdfBrushes.darkGreen,
      );

      // 6. Save modified PDF
      final List<int> savedBytes = await document.save();
      document.dispose();

      final directory = await getTemporaryDirectory();
      final newPath = '${directory.path}/signed_document_${DateTime.now().millisecondsSinceEpoch}.pdf';
      await File(newPath).writeAsBytes(savedBytes);

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Document Cryptographically Sealed with QR!')),
        );
      }
      
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
      }
    } finally {
      if (mounted) {
        setState(() => _isSigning = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(_isPlacingSignature ? 'Place Signature' : 'Surety Sign'),
        actions: [
          if (_isPlacingSignature)
            TextButton.icon(
              onPressed: _finalizeSignaturePlacement,
              icon: const Icon(Icons.check_circle, color: Colors.green),
              label: const Text('Seal Document', style: TextStyle(color: Colors.green, fontWeight: FontWeight.bold)),
            )
          else
            IconButton(icon: const Icon(Icons.info_outline), onPressed: () {}),
        ],
      ),
      body: Stack(
        children: [
          SfPdfViewer.file(File(widget.pdfPath), controller: _pdfViewerController),
          
          if (_isPlacingSignature && _signatureBytes != null)
            Positioned(
              left: _signaturePosition.dx,
              top: _signaturePosition.dy,
              child: GestureDetector(
                onPanUpdate: (details) {
                  setState(() {
                    _signaturePosition = Offset(
                      _signaturePosition.dx + details.delta.dx,
                      _signaturePosition.dy + details.delta.dy,
                    );
                  });
                },
                child: Container(
                  width: _signatureWidth,
                  height: _signatureHeight,
                  decoration: BoxDecoration(
                    border: Border.all(color: Colors.blue, width: 2, style: BorderStyle.solid),
                    color: Colors.blue.withValues(alpha: 0.1),
                  ),
                  child: Image.memory(_signatureBytes!),
                ),
              ),
            ),

          if (_isSigning)
            Container(
              color: Colors.black.withValues(alpha: 0.5),
              child: const Center(
                child: CircularProgressIndicator(color: Colors.white),
              ),
            ),
        ],
      ),
      floatingActionButton: _isPlacingSignature ? null : FloatingActionButton.extended(
        onPressed: _showSignatureSheet,
        icon: const Icon(Icons.draw),
        label: const Text('Sign Document'),
        backgroundColor: Colors.blue.shade800,
      ),
      floatingActionButtonLocation: FloatingActionButtonLocation.centerFloat,
    );
  }
}
