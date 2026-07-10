import 'dart:typed_data';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:syncfusion_flutter_pdfviewer/pdfviewer.dart';

import '../../../core/services/auth_service.dart';
import '../../../core/services/r2_storage_service.dart';
import '../../../core/services/encryption_service.dart';
import '../providers/vault_provider.dart';

enum _ViewerLoadState { loading, error, ready }

/// Downloads a vaulted file's ciphertext from R2, decrypts it to memory
/// (never to disk -- matches EncryptionService.decryptToMemory's own
/// contract), and renders it in-app. This is the real implementation of
/// the previously-stubbed Secure Viewer -- the crypto plumbing
/// (R2StorageService.downloadEncryptedFile + EncryptionService
/// .decryptToMemory) already existed and was fully built, just never
/// wired to a screen.
class SecureViewerScreen extends ConsumerStatefulWidget {
  final String documentId;
  const SecureViewerScreen({super.key, required this.documentId});

  @override
  ConsumerState<SecureViewerScreen> createState() => _SecureViewerScreenState();
}

class _SecureViewerScreenState extends ConsumerState<SecureViewerScreen> {
  _ViewerLoadState _state = _ViewerLoadState.loading;
  String? _errorMessage;
  Uint8List? _decryptedBytes;
  String _filename = '';

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _load());
  }

  Future<void> _load() async {
    try {
      final user = ref.read(authStateProvider).valueOrNull;
      if (user == null) {
        setState(() {
          _state = _ViewerLoadState.error;
          _errorMessage = 'You must be signed in to view this document.';
        });
        return;
      }
      final tenantId = user.appMetadata['tenant_id'] as String? ?? user.id;

      final doc = await ref.read(vaultDocumentByIdProvider(widget.documentId).future);
      if (doc == null) {
        setState(() {
          _state = _ViewerLoadState.error;
          _errorMessage = 'Document not found, or you don\'t have access to it.';
        });
        return;
      }

      final s3Key = doc['s3_key'] as String?;
      final nonceBase64 = doc['encryption_iv'] as String?;
      _filename = doc['original_filename'] as String? ?? 'document';

      if (s3Key == null || s3Key.isEmpty || s3Key == 'pending') {
        setState(() {
          _state = _ViewerLoadState.error;
          _errorMessage = 'This document hasn\'t finished uploading to the vault yet.';
        });
        return;
      }
      if (nonceBase64 == null || nonceBase64.isEmpty || nonceBase64 == 'pending') {
        setState(() {
          _state = _ViewerLoadState.error;
          _errorMessage = 'Missing encryption metadata for this document -- it may not be safe to decrypt.';
        });
        return;
      }

      final r2 = ref.read(r2StorageServiceProvider);
      final downloaded = await r2.downloadEncryptedFile(s3Key);

      final encryption = ref.read(encryptionServiceProvider);
      final plaintext = await encryption.decryptToMemory(
        ciphertextWithMac: downloaded.data,
        nonce: base64Decode(nonceBase64),
        tenantId: tenantId,
      );

      if (!mounted) return;
      setState(() {
        _decryptedBytes = plaintext;
        _state = _ViewerLoadState.ready;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _state = _ViewerLoadState.error;
        _errorMessage = 'Failed to load document: $e';
      });
    }
  }

  @override
  void dispose() {
    // Decrypted plaintext must never linger in memory longer than needed.
    if (_decryptedBytes != null) {
      EncryptionService.secureWipe(_decryptedBytes!);
    }
    super.dispose();
  }

  bool get _isPdf => _filename.toLowerCase().endsWith('.pdf');
  bool get _isImage {
    final lower = _filename.toLowerCase();
    return lower.endsWith('.jpg') || lower.endsWith('.jpeg') ||
        lower.endsWith('.png') || lower.endsWith('.heic');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(_filename.isEmpty ? 'Secure Viewer' : _filename)),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    switch (_state) {
      case _ViewerLoadState.loading:
        return const Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              CircularProgressIndicator(),
              SizedBox(height: 16),
              Text('Decrypting document...'),
            ],
          ),
        );
      case _ViewerLoadState.error:
        return Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.lock_outline, size: 48, color: Colors.redAccent),
                const SizedBox(height: 16),
                Text(
                  _errorMessage ?? 'Unable to load this document.',
                  textAlign: TextAlign.center,
                ),
              ],
            ),
          ),
        );
      case _ViewerLoadState.ready:
        final bytes = _decryptedBytes!;
        if (_isPdf) {
          return SfPdfViewer.memory(bytes);
        }
        if (_isImage) {
          return InteractiveViewer(
            minScale: 0.5,
            maxScale: 4,
            child: Center(child: Image.memory(bytes)),
          );
        }
        // Unsupported preview type (e.g. .xlsx/.csv) -- the file was
        // still decrypted successfully, just no in-app renderer exists
        // for it yet. Say so plainly rather than showing a blank screen.
        return Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.insert_drive_file_outlined, size: 48),
                const SizedBox(height: 16),
                Text(
                  'This document was decrypted successfully (${bytes.length} bytes), '
                  'but there\'s no in-app preview for this file type yet.',
                  textAlign: TextAlign.center,
                ),
              ],
            ),
          ),
        );
    }
  }
}
