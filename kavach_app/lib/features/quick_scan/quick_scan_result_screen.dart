import 'dart:async';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/services/vault_service.dart';
import '../../core/services/auth_service.dart';
import '../../core/native/native_scanner.dart';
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
      final user = ref.read(authStateProvider).valueOrNull;
      if (user == null) {
        setState(() {
          _statusMessage = 'You must be signed in to vault this image.';
          _isProcessing = false;
        });
        return;
      }
      final tenantId = user.appMetadata['tenant_id'] as String? ?? user.id;
      _vaultService = ref.read(vaultServiceProvider(VaultServiceConfig(
        tenantId: tenantId,
        userId: user.id,
      )));
      // Opportunistic retry: if connectivity is back by the time this
      // screen opens, get any previously-queued uploads out the door.
      unawaited(_vaultService.retryQueuedUploads());

      final detection = NativeDetectionResult(
        filePath: widget.imagePath,
        piiType: 0,
        confidence: 0.0,
        fileSource: 1, // Camera
        requiresAI: true,
        piiCount: 1,
        detectedColumn: '',
        fileType: 'IMAGE_JPEG',
        detectedAt: DateTime.now().millisecondsSinceEpoch,
      );

      final result = await _vaultService.detectPII(detection);
      
      setState(() {
        _vaultResult = result;
        _isProcessing = false;
        if (result.isSuccess) {
          _statusMessage = '✅ ${result.piiType} Detected';
        } else if (result.isNotPII) {
          _statusMessage = '✅ No PII detected';
        } else {
          _statusMessage = '❌ Error detecting PII';
        }
      });
    } catch (e) {
      setState(() {
        _isProcessing = false;
        _statusMessage = 'Error scanning image';
      });
      debugPrint('Error processing image: $e');
    }
  }

  void _requestConsentAndVault() {
    if (_vaultResult == null) return;
    
    // In actual implementation, we pass the inventoryId to the detail screen
    showConsentBottomSheet(
      context,
      inventoryId: _vaultResult!.inventoryId ?? 'mock_id',
      onConsentGranted: (purpose) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Saved to Vault for $purpose')),
        );
        // After showing snackbar, pop back to dashboard
        Future.delayed(const Duration(seconds: 1), () {
          if (mounted) {
            context.go('/dashboard');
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
        // Secure wipe since it might have been PII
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
                  color: _vaultResult?.isSuccess == true ? Colors.green.withValues(alpha: 0.1) : Colors.grey.withValues(alpha: 0.1),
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
