import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart' as path;
import 'package:path_provider/path_provider.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/queued_upload.dart';
import 'package:flutter/foundation.dart';

final uploadQueueServiceProvider = Provider<UploadQueueService>((ref) {
  return UploadQueueService();
});

class UploadQueueService {
  Database? _db;

  Future<Database> get database async {
    if (_db != null) return _db!;
    _db = await _initDB();
    return _db!;
  }

  Future<Database> _initDB() async {
    final docsDir = await getApplicationDocumentsDirectory();
    final dbPath = path.join(docsDir.path, 'upload_queue.db');

    return await openDatabase(
      dbPath,
      version: 2,
      onCreate: (db, version) async {
        await db.execute('''
          CREATE TABLE queued_uploads(
            id TEXT PRIMARY KEY,
            localEncryptedPath TEXT NOT NULL,
            tenantId TEXT NOT NULL,
            documentType TEXT NOT NULL,
            fileHash TEXT NOT NULL,
            nonce TEXT NOT NULL,
            retryCount INTEGER NOT NULL,
            queuedAt TEXT NOT NULL,
            status TEXT NOT NULL
          )
        ''');
      },
      onUpgrade: (db, oldVersion, newVersion) async {
        if (oldVersion < 2) {
          // This table was never actually populated before this version
          // (enqueue() was never called anywhere in the shipped app), so a
          // default empty string is a safe backfill for any pre-existing rows.
          await db.execute("ALTER TABLE queued_uploads ADD COLUMN nonce TEXT NOT NULL DEFAULT ''");
        }
      },
    );
  }

  Future<void> enqueue(QueuedUpload upload) async {
    final db = await database;
    await db.insert(
      'queued_uploads',
      {
        'id': upload.id,
        'localEncryptedPath': upload.localEncryptedPath,
        'tenantId': upload.tenantId,
        'documentType': upload.documentType,
        'fileHash': upload.fileHash,
        'nonce': upload.nonce,
        'retryCount': upload.retryCount,
        'queuedAt': upload.queuedAt.toIso8601String(),
        'status': upload.status.name,
      },
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
    debugPrint('UploadQueueService: Enqueued upload ${upload.id}');
  }

  Future<List<QueuedUpload>> getPendingUploads() async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query(
      'queued_uploads',
      where: 'status = ? OR status = ?',
      whereArgs: [UploadStatus.pending.name, UploadStatus.failed.name],
      orderBy: 'queuedAt ASC',
    );

    return List.generate(maps.length, (i) {
      return QueuedUpload(
        id: maps[i]['id'] as String,
        localEncryptedPath: maps[i]['localEncryptedPath'] as String,
        tenantId: maps[i]['tenantId'] as String,
        documentType: maps[i]['documentType'] as String,
        fileHash: maps[i]['fileHash'] as String,
        nonce: maps[i]['nonce'] as String,
        retryCount: maps[i]['retryCount'] as int,
        queuedAt: DateTime.parse(maps[i]['queuedAt'] as String),
        status: UploadStatus.values.firstWhere(
            (e) => e.name == maps[i]['status'] as String,
            orElse: () => UploadStatus.pending),
      );
    });
  }

  Future<void> updateStatus(String id, UploadStatus status, {int? retryCount}) async {
    final db = await database;
    final Map<String, dynamic> updateData = {'status': status.name};
    if (retryCount != null) {
      updateData['retryCount'] = retryCount;
    }
    
    await db.update(
      'queued_uploads',
      updateData,
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  Future<void> remove(String id) async {
    final db = await database;
    await db.delete(
      'queued_uploads',
      where: 'id = ?',
      whereArgs: [id],
    );
  }
}
