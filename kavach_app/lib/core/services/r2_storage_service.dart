import 'dart:async';
import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;
import 'package:supabase_flutter/supabase_flutter.dart';

/// Cloudflare R2 storage service using Supabase Edge Functions for secure presigned URLs
class R2StorageService {
  final SupabaseClient _supabaseClient;

  R2StorageService(this._supabaseClient);

  /// Upload encrypted file to R2
  Future<String> uploadEncryptedFile({
    required String tenantId,
    required String piiType,
    required List<int> encryptedData,
    required String fileHash,
    required String nonce,
  }) async {
    try {
      // 1. Get Presigned URL from Edge Function
      final filename = '$piiType/${DateTime.now().year}/${DateTime.now().month.toString().padLeft(2, '0')}/$fileHash.enc';
      
      final response = await _supabaseClient.functions.invoke(
        'generate-upload-url',
        body: {
          'filename': filename,
          'contentType': 'application/octet-stream',
        },
      );

      final uploadUrl = response.data['uploadUrl'] as String;
      final s3Key = response.data['s3Key'] as String;

      // 2. PUT the data directly to the presigned URL
      final putResponse = await http.put(
        Uri.parse(uploadUrl),
        headers: {
          'Content-Type': 'application/octet-stream',
          'x-amz-meta-nonce': nonce,
          'x-amz-meta-tenant': tenantId,
        },
        body: encryptedData,
      );

      if (putResponse.statusCode == 200 || putResponse.statusCode == 201) {
        return s3Key;
      } else {
        throw R2Exception(
          'Upload failed: ${putResponse.statusCode} - ${putResponse.body}',
        );
      }
    } catch (e) {
      if (e is R2Exception) rethrow;
      throw R2Exception('Upload error: $e');
    }
  }

  /// Download encrypted file from R2
  Future<DownloadedFile> downloadEncryptedFile(String s3Key) async {
    try {
      // 1. Get Presigned GET URL from Edge Function
      final response = await _supabaseClient.functions.invoke(
        'generate-download-url',
        body: {
          's3Key': s3Key,
        },
      );

      final downloadUrl = response.data['downloadUrl'] as String;

      // 2. GET the data from the presigned URL
      final getResponse = await http.get(Uri.parse(downloadUrl));

      if (getResponse.statusCode == 200) {
        final nonce = getResponse.headers['x-amz-meta-nonce'] ?? '';
        return DownloadedFile(
          data: getResponse.bodyBytes,
          nonce: nonce,
        );
      } else {
        throw R2Exception(
          'Download failed: ${getResponse.statusCode} - ${getResponse.body}',
        );
      }
    } catch (e) {
      if (e is R2Exception) rethrow;
      throw R2Exception('Download error: $e');
    }
  }

  /// Delete file from R2
  /// In a production scenario, you would want a secure Edge Function for deletion too.
  /// For now, we stub this out or rely on the Edge function.
  Future<void> deleteFile(String s3Key) async {
    throw UnimplementedError('File deletion should be implemented via secure Edge Function.');
  }

  /// Check if file exists
  /// Usually handled by tracking inventory in the database instead of hitting R2 directly.
  Future<bool> fileExists(String s3Key) async {
    throw UnimplementedError('File existence check should be queried via Supabase inventory table.');
  }
}

/// Downloaded file result
class DownloadedFile {
  final Uint8List data;
  final String nonce;

  DownloadedFile({
    required this.data,
    required this.nonce,
  });
}

/// R2 exception
class R2Exception implements Exception {
  final String message;
  R2Exception(this.message);

  @override
  String toString() => 'R2Exception: $message';
}

/// R2 storage service provider
final r2StorageServiceProvider = Provider<R2StorageService>((ref) {
  return R2StorageService(Supabase.instance.client);
});
