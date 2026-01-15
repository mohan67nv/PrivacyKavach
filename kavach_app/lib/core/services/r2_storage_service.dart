import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;
import 'package:path/path.dart' as path;

import '../constants/app_constants.dart';

/// Cloudflare R2 storage service (S3-compatible)
class R2StorageService {
  final String endpoint;
  final String accessKey;
  final String secretKey;
  final String bucket;

  R2StorageService({
    required this.endpoint,
    required this.accessKey,
    required this.secretKey,
    required this.bucket,
  });

  /// Generate S3 key for vault storage
  /// Format: {tenant_id}/{pii_type}/{year}/{month}/{hash}.enc
  String generateS3Key({
    required String tenantId,
    required String piiType,
    required String fileHash,
  }) {
    final now = DateTime.now();
    final year = now.year.toString();
    final month = now.month.toString().padLeft(2, '0');
    
    return '$tenantId/$piiType/$year/$month/$fileHash.enc';
  }

  /// Upload encrypted file to R2
  Future<String> uploadEncryptedFile({
    required String tenantId,
    required String piiType,
    required List<int> encryptedData,
    required String fileHash,
    required String nonce,
  }) async {
    final s3Key = generateS3Key(
      tenantId: tenantId,
      piiType: piiType,
      fileHash: fileHash,
    );

    final url = '$endpoint/$bucket/$s3Key';
    
    // Note: In production, this should use AWS Signature V4
    // For now, using simple PUT with presigned URL or service account
    
    try {
      final response = await http.put(
        Uri.parse(url),
        headers: {
          'Content-Type': 'application/octet-stream',
          'x-amz-meta-nonce': nonce,
          'x-amz-meta-tenant': tenantId,
        },
        body: encryptedData,
      );

      if (response.statusCode == 200 || response.statusCode == 201) {
        return s3Key;
      } else {
        throw R2Exception(
          'Upload failed: ${response.statusCode} - ${response.body}',
        );
      }
    } catch (e) {
      if (e is R2Exception) rethrow;
      throw R2Exception('Upload error: $e');
    }
  }

  /// Download encrypted file from R2
  Future<DownloadedFile> downloadEncryptedFile(String s3Key) async {
    final url = '$endpoint/$bucket/$s3Key';

    try {
      final response = await http.get(Uri.parse(url));

      if (response.statusCode == 200) {
        final nonce = response.headers['x-amz-meta-nonce'] ?? '';
        return DownloadedFile(
          data: response.bodyBytes,
          nonce: nonce,
        );
      } else {
        throw R2Exception(
          'Download failed: ${response.statusCode} - ${response.body}',
        );
      }
    } catch (e) {
      if (e is R2Exception) rethrow;
      throw R2Exception('Download error: $e');
    }
  }

  /// Delete file from R2
  Future<void> deleteFile(String s3Key) async {
    final url = '$endpoint/$bucket/$s3Key';

    try {
      final response = await http.delete(Uri.parse(url));

      if (response.statusCode != 200 && response.statusCode != 204) {
        throw R2Exception(
          'Delete failed: ${response.statusCode} - ${response.body}',
        );
      }
    } catch (e) {
      if (e is R2Exception) rethrow;
      throw R2Exception('Delete error: $e');
    }
  }

  /// Check if file exists
  Future<bool> fileExists(String s3Key) async {
    final url = '$endpoint/$bucket/$s3Key';

    try {
      final response = await http.head(Uri.parse(url));
      return response.statusCode == 200;
    } catch (e) {
      return false;
    }
  }

  /// Get presigned URL for temporary access
  Future<String> getPresignedUrl({
    required String s3Key,
    Duration expiry = const Duration(minutes: 15),
  }) async {
    // In production, this would generate a proper presigned URL
    // For now, return the direct URL (should be restricted by bucket policy)
    return '$endpoint/$bucket/$s3Key';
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
  return R2StorageService(
    endpoint: AppConstants.r2Endpoint,
    accessKey: const String.fromEnvironment('R2_ACCESS_KEY'),
    secretKey: const String.fromEnvironment('R2_SECRET_KEY'),
    bucket: AppConstants.r2Bucket,
  );
});
