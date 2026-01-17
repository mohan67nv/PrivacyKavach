import 'dart:async';
import 'dart:convert';
import 'package:flutter/services.dart';
import 'package:flutter/foundation.dart';

/// Detection result from native C++ scanner
class NativeDetectionResult {
  final String filePath;
  final String fileType;
  final int fileSource;
  final int piiType;
  final double confidence;
  final int piiCount;
  final String detectedColumn;
  final bool requiresAI;
  final int detectedAt;

  NativeDetectionResult({
    required this.filePath,
    required this.fileType,
    required this.fileSource,
    required this.piiType,
    required this.confidence,
    required this.piiCount,
    required this.detectedColumn,
    required this.requiresAI,
    required this.detectedAt,
  });

  factory NativeDetectionResult.fromJson(Map<String, dynamic> json) {
    return NativeDetectionResult(
      filePath: json['file_path'] ?? '',
      fileType: json['file_type'] ?? 'UNKNOWN',
      fileSource: json['file_source'] ?? 0,
      piiType: json['pii_type'] ?? 0,
      confidence: (json['confidence'] ?? 0.0).toDouble(),
      piiCount: json['pii_count'] ?? 0,
      detectedColumn: json['detected_column'] ?? '',
      requiresAI: json['requires_ai'] ?? false,
      detectedAt: json['detected_at'] ?? 0,
    );
  }

  bool get isImage => fileType.startsWith('IMAGE_');
  bool get isPDF => fileType == 'PDF';
  bool get isExcel => fileType.startsWith('EXCEL_');
  bool get isPII => piiType > 0;

  String get piiTypeName {
    const names = [
      'None',
      'Aadhaar',
      'PAN',
      'Passport',
      'Voter ID',
      'Driving License',
      'Bank Statement',
      'Medical Report',
      'Phone Number',
      'Email',
      'Address',
      'Bulk PII List'
    ];
    return names[piiType.clamp(0, names.length - 1)];
  }

  String get fileSourceName {
    const names = [
      'Unknown',
      'WhatsApp',
      'WhatsApp Business',
      'WhatsApp Documents',
      'Camera',
      'Screenshots',
      'Downloads',
      'Gallery'
    ];
    return names[fileSource.clamp(0, names.length - 1)];
  }

  @override
  String toString() {
    return 'NativeDetectionResult(path: $filePath, type: $fileType, source: $fileSourceName, pii: $piiTypeName)';
  }
}

/// Scanner statistics
class ScannerStats {
  final int filesScanned;
  final int piiDetected;
  final bool isRunning;

  ScannerStats({
    required this.filesScanned,
    required this.piiDetected,
    this.isRunning = false,
  });
}

/// Native scanner bridge to C++ layer
class NativeScanner {
  static const MethodChannel _channel = MethodChannel('com.kavach.app/scanner');
  static const EventChannel _eventChannel =
      EventChannel('com.kavach.app/scanner_events');

  static StreamController<NativeDetectionResult>? _detectionController;
  static StreamSubscription? _eventSubscription;
  static bool _isInitialized = false;

  /// Initialize scanner with tenant context
  static Future<void> initialize({
    required String tenantId,
    required String industry,
    required double threshold,
  }) async {
    if (_isInitialized) {
      await stop();
    }

    await _channel.invokeMethod('initialize', {
      'tenant_id': tenantId,
      'industry': industry,
      'threshold': threshold,
    });

    // Setup event stream
    _detectionController?.close();
    _detectionController = StreamController<NativeDetectionResult>.broadcast();

    _eventSubscription?.cancel();
    _eventSubscription = _eventChannel.receiveBroadcastStream().listen(
          _handleNativeEvent,
          onError: (error) => debugPrint('NativeScanner: Event error - $error'),
        );

    _isInitialized = true;
  }

  /// Start folder monitoring
  static Future<bool> start() async {
    try {
      final result = await _channel.invokeMethod<bool>('start');
      return result ?? false;
    } catch (e) {
      debugPrint('NativeScanner: Start error - $e');
      return false;
    }
  }

  /// Stop monitoring
  static Future<void> stop() async {
    try {
      await _channel.invokeMethod('stop');
    } catch (e) {
      debugPrint('NativeScanner: Stop error - $e');
    }
  }

  /// Enable/disable personal gallery scanning
  static Future<void> setGalleryScanEnabled(bool enabled) async {
    try {
      await _channel.invokeMethod('setGalleryScanEnabled', {'enabled': enabled});
    } catch (e) {
      debugPrint('NativeScanner: setGalleryScanEnabled error - $e');
    }
  }

  /// Get scanner statistics
  static Future<ScannerStats> getStats() async {
    try {
      final result = await _channel.invokeMethod<List>('getStats');
      final isRunning = await _channel.invokeMethod<bool>('isRunning') ?? false;
      return ScannerStats(
        filesScanned: result?[0] ?? 0,
        piiDetected: result?[1] ?? 0,
        isRunning: isRunning,
      );
    } catch (e) {
      debugPrint('NativeScanner: getStats error - $e');
      return ScannerStats(filesScanned: 0, piiDetected: 0);
    }
  }

  /// Check if scanner is running
  static Future<bool> isRunning() async {
    try {
      final result = await _channel.invokeMethod<bool>('isRunning');
      return result ?? false;
    } catch (e) {
      return false;
    }
  }

  /// Stream of detection events
  static Stream<NativeDetectionResult> get detections {
    return _detectionController?.stream ?? const Stream.empty();
  }

  static void _handleNativeEvent(dynamic event) {
    try {
      final json = jsonDecode(event as String) as Map<String, dynamic>;
      final result = NativeDetectionResult.fromJson(json);
      _detectionController?.add(result);
    } catch (e) {
      debugPrint('NativeScanner: Failed to parse event - $e');
    }
  }

  /// Cleanup
  static void dispose() {
    _eventSubscription?.cancel();
    _detectionController?.close();
    _isInitialized = false;
  }
}
