import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/core/services/upload_queue_service.dart';
import 'package:kavach_app/core/models/queued_upload.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';
import 'package:uuid/uuid.dart';
import 'package:flutter/services.dart';

void main() {
  late UploadQueueService queueService;

  setUpAll(() {
    TestWidgetsFlutterBinding.ensureInitialized();
    sqfliteFfiInit();
    databaseFactory = databaseFactoryFfi;
    
    // Mock path_provider
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger.setMockMethodCallHandler(
      const MethodChannel('plugins.flutter.io/path_provider'),
      (MethodCall methodCall) async {
        if (methodCall.method == 'getApplicationDocumentsDirectory') {
          return '.';
        }
        return null;
      },
    );
  });

  setUp(() async {
    queueService = UploadQueueService();
  });

  test('Should enqueue and retrieve pending uploads', () async {
    final upload = QueuedUpload(
      id: const Uuid().v4(),
      localEncryptedPath: '/test/path.enc',
      tenantId: 'test-tenant',
      documentType: 'aadhaar',
      fileHash: 'testhash123',
      nonce: 'test-nonce-123',
      queuedAt: DateTime.now(),
    );

    await queueService.enqueue(upload);

    final pending = await queueService.getPendingUploads();
    expect(pending.length, greaterThanOrEqualTo(1));
    expect(pending.any((e) => e.id == upload.id), isTrue);
  });

  test('Should update status of queued upload', () async {
    final id = const Uuid().v4();
    final upload = QueuedUpload(
      id: id,
      localEncryptedPath: '/test/path.enc',
      tenantId: 'test-tenant',
      documentType: 'aadhaar',
      fileHash: 'testhash123',
      nonce: 'test-nonce-123',
      queuedAt: DateTime.now(),
    );

    await queueService.enqueue(upload);
    await queueService.updateStatus(id, UploadStatus.failed, retryCount: 1);

    final pending = await queueService.getPendingUploads();
    final updated = pending.firstWhere((e) => e.id == id);
    
    expect(updated.status, UploadStatus.failed);
    expect(updated.retryCount, 1);
  });
}
