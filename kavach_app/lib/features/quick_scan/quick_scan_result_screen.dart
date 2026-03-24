import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/services/vault_service.dart';
import '../../core/services/supabase_service.dart';
import '../../core/services/r2_storage_service.dart';
import '../../core/services/document_parser_service.dart';
import '../../native/native_scanner.dart';
import '../../ui/widgets/consent_bottom_sheet.dart';

class QuickScanResultScreen extends ConsumerStatefulWidget {
  final String imagePath;

  const QuickScanResultScreen({super.key, required this.imagePath});

  @override
  ConsumerState<QuickScanResultScreen> createState() => _QuickScanResultScreenState();
}

class _QuickScanResultScreenState extends ConsumerState<QuickScanResultScreen> {
  bool _isProcessing = false;
  VaultResult? _vaultResult;
  String? _statusMessage;
  
  late VaultService _vaultService;

  @override
  void initState() {
    super.initState();
    _processImage();
  }

  Future<void> _processImage() async {
    setState(() {
      _isProcessing = true;
      _statusMessage = 'Scanning image for PII...';
    });

    try {
      final supabase = SupabaseService();
      final parser = DocumentParserService();
      final r2 = R2StorageService('TODO_ACCESS', 'TODO_SECRET');
      
      _vaultService = VaultService(
        supabase: supabase,
        r2: r2,
        parser: parser,
        tenantId: 'tenant_1', // TODO: User Auth State
        userId: 'user_1',
      );

      final detection = NativeDetectionResult(
        filePath: widget.imagePath,
        piiType: 0,
        confidence: 0.0,
        fileSource: 1, // Camera
        requiresAI: true,
        piiCount: 1,
      );

      final result = await _vaultService.detectPII(detection);
      
      setState(() {
        _vaultResult = result;
        _isProcessing = false;
        if (result.isSuccess) {
          _statusMessage = '✅ ${result.piiType} Detected';
        } else if (result.isNotPII) {
          _statusMessage = 'No PII Detected. Safe to discard or keep unencrypted.';
        } else {
          _statusMessage = 'Error: ${result.error}';
        }
      });
      
    } catch (e) {
      setState(() {
        _isProcessing = false;
        _statusMessage = 'Error processing image: \$e';
      });
    }
  }

  Future<void> _requestConsentAndVault() async {
    if (_vaultResult == null || _vaultResult!.inventoryId == null) return;
    
    await showConsentBottomSheet(
      context,
      inventoryId: _vaultResult!.inventoryId!,
      onConsentGranted: (purpose) async {
        setState(() {
          _isProcessing = true;
          _statusMessage = 'Vaulting securely...';
        });
        
        await _vaultService.requestConsent(_vaultResult!.inventoryId!, manualPurpose: purpose);
        final finalResult = await _vaultService.vaultFile(_vaultResult!.inventoryId!, widget.imagePath);
        
        setState(() {
          _isProcessing = false;
          if (finalResult.isSuccess) {
            _statusMessage = 'Vaulted Successfully!';
            // Could navigate back to vault or dashboard here
            Future.delayed(const Duration(seconds: 1), () {
              if (mounted) context.go('/dashboard');
            });
          } else {
            _statusMessage = 'Vaulting failed: \${finalResult.error}';
          }
        });
      },
    );
  }

  Future<void> _discardImage() async {
    try {
      final file = File(widget.imagePath);
      if (await file.exists()) {
        // Secure wipe since it might have been PII
        final random = File('\${file.path}.rnd');
        final length = await file.length();
        // Just delete for now, in production do secure overwrite
        await file.delete();
      }
      if (mounted) {
        context.pop();
      }
    } catch (e) {
      debugPrint('Error discarding image: \$e');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Scan Result'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: _discardImage, // Discard on back
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ClipRRect(
              borderRadius: BorderRadius.circular(12),
              child: Image.file(
                File(widget.imagePath),
                height: 300,
                fit: BoxFit.cover,
              ),
            ),
            const SizedBox(height: 24),
            
            if (_isProcessing)
              const Center(child: CircularProgressIndicator())
            else
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: _vaultResult?.isSuccess == true ? Colors.green.withOpacity(0.1) : Colors.grey.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(
                    color: _vaultResult?.isSuccess == true ? Colors.green : Colors.grey,
                  ),
                ),
                child: Column(
                  children: [
                    Text(
                      _statusMessage ?? '',
                      style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                      textAlign: TextAlign.center,
                    ),
                  ],
                ),
              ),
              
            const SizedBox(height: 32),
            
            if (!_isProcessing && _vaultResult?.isSuccess == true)
              ElevatedButton.icon(
                onPressed: _requestConsentAndVault,
                icon: const Icon(Icons.lock),
                label: const Text('Secure in Vault'),
                style: ElevatedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(vertical: 16),
                ),
              ),
              
            const SizedBox(height: 16),
            
            if (!_isProcessing)
              OutlinedButton.icon(
                onPressed: _discardImage,
                icon: const Icon(Icons.delete_outline),
                label: const Text('Discard Image'),
                style: OutlinedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(vertical: 16),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
