import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:file_picker/file_picker.dart';
import 'package:path/path.dart' as path;

import '../../core/services/vault_service.dart';
import '../../core/services/auth_service.dart';
import '../../core/native/native_scanner.dart';
import '../../ui/widgets/consent_bottom_sheet.dart';

class GuidedDiscoveryScreen extends ConsumerStatefulWidget {
  const GuidedDiscoveryScreen({super.key});

  @override
  ConsumerState<GuidedDiscoveryScreen> createState() => _GuidedDiscoveryScreenState();
}

class _GuidedDiscoveryScreenState extends ConsumerState<GuidedDiscoveryScreen> {
  bool _isScanning = false;
  List<PlatformFile> _selectedFiles = [];
  final List<VaultResult> _results = [];
  VaultService? _vaultService;

  @override
  void initState() {
    super.initState();
    final user = ref.read(authStateProvider).valueOrNull;
    if (user != null) {
      final tenantId = user.appMetadata['tenant_id'] as String? ?? user.id;
      _vaultService = ref.read(vaultServiceProvider(VaultServiceConfig(
        tenantId: tenantId,
        userId: user.id,
      )));
      // Opportunistic retry: if connectivity is back by the time this screen
      // opens, get any previously-queued uploads out the door.
      _vaultService!.retryQueuedUploads();
    }
  }

  Future<void> _pickFiles() async {
    if (_vaultService == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('You must be signed in to scan and vault files.')),
      );
      return;
    }
    try {
      final result = await FilePicker.platform.pickFiles(
        allowMultiple: true,
        type: FileType.custom,
        allowedExtensions: ['jpg', 'jpeg', 'png', 'pdf', 'csv', 'xlsx'],
      );

      if (result != null) {
        setState(() {
          _selectedFiles = result.files;
          _results.clear();
        });
        _processFiles();
      }
    } catch (e) {
      debugPrint('Error picking files: \$e');
    }
  }

  Future<void> _pickFolder() async {
    if (_vaultService == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('You must be signed in to scan and vault files.')),
      );
      return;
    }
    try {
      final String? directoryPath = await FilePicker.platform.getDirectoryPath();
      if (directoryPath == null) return;
      
      final dir = Directory(directoryPath);
      final files = await dir.list(recursive: true).where((entity) => entity is File).toList();
      
      final allowedExts = ['.jpg', '.jpeg', '.png', '.pdf', '.csv', '.xlsx'];
      final filteredFiles = files.where((f) {
        final ext = path.extension(f.path).toLowerCase();
        return allowedExts.contains(ext);
      }).toList();

      setState(() {
        _selectedFiles = filteredFiles.map((f) => PlatformFile(
          path: f.path,
          name: path.basename(f.path),
          size: 0, // Mock
        )).toList();
        _results.clear();
      });
      _processFiles();
      
    } catch (e) {
      debugPrint('Error picking folder: \$e');
    }
  }

  Future<void> _processFiles() async {
    setState(() {
      _isScanning = true;
    });

    for (final file in _selectedFiles) {
      if (file.path == null) continue;
      
      final detection = NativeDetectionResult(
        filePath: file.path!,
        piiType: 0,
        confidence: 0.0,
        fileSource: 2, // File picker/Folder
        requiresAI: true,
        piiCount: 1,
        detectedColumn: '',
        fileType: 'UNKNOWN',
        detectedAt: DateTime.now().millisecondsSinceEpoch,
      );

      final result = await _vaultService!.detectPII(detection);
      setState(() {
        _results.add(result);
      });
    }

    setState(() {
      _isScanning = false;
    });
  }

  Future<void> _handleVault(VaultResult result, PlatformFile originalFile) async {
    if (result.inventoryId == null || originalFile.path == null) return;

    await showConsentBottomSheet(
      context,
      inventoryId: result.inventoryId!,
      onConsentGranted: (purpose) async {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Vaulting file...')),
        );
        
        await _vaultService!.requestConsent(result.inventoryId!, manualPurpose: purpose);
        final finalResult = await _vaultService!.vaultFile(result.inventoryId!, originalFile.path!);
        
        if (mounted) {
          if (finalResult.isSuccess) {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(content: Text('File secured!')),
            );
          } else if (finalResult.isQueued) {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(content: Text('Saved securely. Will upload automatically once you\'re back online.')),
            );
          } else {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text('Vault failed: ${finalResult.error}')),
            );
          }
        }
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Guided Discovery'),
      ),
      body: Column(
        children: [
          Container(
            padding: const EdgeInsets.all(24),
            color: Colors.blue.withValues(alpha: 0.05),
            child: Column(
              children: [
                const Icon(Icons.manage_search, size: 64, color: Colors.blue),
                const SizedBox(height: 16),
                const Text(
                  'Find PII in your device',
                  style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                const Text(
                  'Select files or a folder to scan for sensitive data like Aadhar, PAN, or financial records.',
                  textAlign: TextAlign.center,
                  style: TextStyle(color: Colors.black54),
                ),
                const SizedBox(height: 24),
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    ElevatedButton.icon(
                      onPressed: _isScanning ? null : _pickFiles,
                      icon: const Icon(Icons.file_present),
                      label: const Text('Select Files'),
                    ),
                    const SizedBox(width: 16),
                    OutlinedButton.icon(
                      onPressed: _isScanning ? null : _pickFolder,
                      icon: const Icon(Icons.folder),
                      label: const Text('Select Folder'),
                    ),
                  ],
                ),
              ],
            ),
          ),
          if (_isScanning)
            const Padding(
              padding: EdgeInsets.all(16.0),
              child: LinearProgressIndicator(),
            ),
          Expanded(
            child: _results.isEmpty && !_isScanning
                ? const Center(child: Text('No files scanned yet'))
                : ListView.builder(
                    itemCount: _selectedFiles.length,
                    itemBuilder: (context, index) {
                      final file = _selectedFiles[index];
                      final hasResult = index < _results.length;
                      final result = hasResult ? _results[index] : null;
                      
                      return ListTile(
                        leading: const Icon(Icons.insert_drive_file),
                        title: Text(file.name),
                        subtitle: hasResult 
                            ? Text(
                                result!.isSuccess 
                                  ? '✅ \${result.piiType}' 
                                  : result.isNotPII 
                                    ? 'No PII' 
                                    : 'Error',
                                style: TextStyle(
                                  color: result.isSuccess ? Colors.green : Colors.grey,
                                ),
                              )
                            : const Text('Scanning...'),
                        trailing: hasResult && result!.isSuccess
                            ? IconButton(
                                icon: const Icon(Icons.lock, color: Colors.blue),
                                onPressed: () => _handleVault(result, file),
                              )
                            : null,
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }
}
