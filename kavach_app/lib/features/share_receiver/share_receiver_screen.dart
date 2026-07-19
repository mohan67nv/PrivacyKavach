import 'dart:async';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:receive_sharing_intent/receive_sharing_intent.dart';
import 'package:path/path.dart' as path;

import '../../core/services/vault_service.dart';
import '../../core/services/auth_service.dart';
import '../../core/native/native_scanner.dart';
import '../../ui/widgets/consent_bottom_sheet.dart';

class ShareReceiverScreen extends ConsumerStatefulWidget {
  final List<SharedMediaFile> sharedFiles;

  const ShareReceiverScreen({super.key, required this.sharedFiles});

  @override
  ConsumerState<ShareReceiverScreen> createState() => _ShareReceiverScreenState();
}

class _ShareReceiverScreenState extends ConsumerState<ShareReceiverScreen> {
  bool _isProcessing = false;
  String? _statusMessage;
  
  late VaultService _vaultService;

  @override
  void initState() {
    super.initState();
    _processSharedFiles();
  }

  Future<void> _processSharedFiles() async {
    setState(() {
      _isProcessing = true;
      _statusMessage = 'Scanning for PII...';
    });

    try {
      final user = ref.read(authStateProvider).valueOrNull;
      if (user == null) {
        setState(() {
          _statusMessage = 'You must be signed in to share files to the vault.';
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

      // Process the first file for simplicity in this sprint
      if (widget.sharedFiles.isEmpty) {
        setState(() {
          _statusMessage = 'No files shared.';
          _isProcessing = false;
        });
        return;
      }

      final file = widget.sharedFiles.first;
      final detection = NativeDetectionResult(
        filePath: file.path,
        piiType: 0, // Unknown initially
        confidence: 0.0,
        fileSource: 3, // WhatsApp Documents/External
        requiresAI: true,
        piiCount: 1,
        detectedColumn: '',
        fileType: 'UNKNOWN',
        detectedAt: DateTime.now().millisecondsSinceEpoch,
      );

      final result = await _vaultService.detectPII(detection);
      
      setState(() {

        _isProcessing = false;
        if (result.isSuccess) {
          _statusMessage = '✅ ${result.piiType} Detected (${(result.confidence! * 100).toStringAsFixed(1)}%)';
        } else if (result.isNotPII) {
          _statusMessage = 'No PII Detected. Safe to ignore.';
        } else if (result.isDuplicate) {
          _statusMessage = 'Duplicate file detected.';
        } else {
          _statusMessage = 'Error: ${result.error}';
        }
      });
      
      if (result.isSuccess && mounted) {
        _requestConsentAndVault(result.inventoryId!, file.path);
      }
      
    } catch (e) {
      setState(() {
        _isProcessing = false;
        _statusMessage = 'Error processing file: $e';
      });
    }
  }

  Future<void> _requestConsentAndVault(String inventoryId, String filePath) async {
    await showConsentBottomSheet(
      context,
      inventoryId: inventoryId,
      onConsentGranted: (purpose) async {
        setState(() {
          _isProcessing = true;
          _statusMessage = 'Vaulting securely for $purpose...';
        });
        
        await _vaultService.requestConsent(inventoryId, manualPurpose: purpose);
        final finalResult = await _vaultService.vaultFile(inventoryId, filePath);
        
        setState(() {
          _isProcessing = false;
          if (finalResult.isSuccess) {
            _statusMessage = 'Vaulted Successfully!';
          } else if (finalResult.isQueued) {
            _statusMessage = 'Saved securely. Will upload automatically once you\'re back online.';
          } else {
            _statusMessage = 'Vaulting failed: ${finalResult.error}';
          }
        });
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final file = widget.sharedFiles.isNotEmpty ? widget.sharedFiles.first : null;
    final isImage = file != null && 
        (file.path.toLowerCase().endsWith('.jpg') || 
         file.path.toLowerCase().endsWith('.jpeg') || 
         file.path.toLowerCase().endsWith('.png'));

    return Scaffold(
      appBar: AppBar(
        title: const Text('Forward to Kavach'),
      ),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.share, size: 48, color: Colors.blueAccent),
              const SizedBox(height: 24),
              if (file != null) ...[
                if (isImage)
                  ClipRRect(
                    borderRadius: BorderRadius.circular(12),
                    child: Image.file(
                      File(file.path),
                      height: 200,
                      fit: BoxFit.cover,
                    ),
                  )
                else
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: Colors.grey[200],
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Icons.insert_drive_file),
                        const SizedBox(width: 8),
                        Flexible(child: Text(path.basename(file.path))),
                      ],
                    ),
                  ),
              ],
              const SizedBox(height: 32),
              if (_isProcessing)
                const CircularProgressIndicator()
              else
                Text(
                  _statusMessage ?? '',
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w500),
                ),
              const SizedBox(height: 24),
              if (!_isProcessing)
                ElevatedButton(
                  onPressed: () {
                    // Close the share screen and return to the host app (e.g. WhatsApp)
                    // If we were opened as a new task, we might want to exit.
                    Navigator.of(context).pop();
                  },
                  child: const Text('Close'),
                )
            ],
          ),
        ),
      ),
    );
  }
}
