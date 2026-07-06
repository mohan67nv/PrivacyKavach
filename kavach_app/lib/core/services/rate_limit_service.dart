import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

class RateLimitService {
  static Database? _database;
  static const String tableName = 'rate_limits';

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDB();
    return _database!;
  }

  Future<Database> _initDB() async {
    final dbPath = await getDatabasesPath();
    final path = join(dbPath, 'rate_limit.db');

    return await openDatabase(
      path,
      version: 1,
      onCreate: (db, version) async {
        await db.execute('''
          CREATE TABLE $tableName (
            id TEXT PRIMARY KEY,
            timestamp INTEGER
          )
        ''');
      },
    );
  }

  /// Checks if the action is allowed and records it. 
  /// Throws an exception if rate limit is exceeded.
  Future<void> enforceLimit(String actionId, {int maxRequests = 5, Duration window = const Duration(minutes: 1)}) async {
    final db = await database;
    final now = DateTime.now().millisecondsSinceEpoch;
    final windowStart = now - window.inMilliseconds;

    // Clean up old records
    await db.delete(
      tableName,
      where: 'timestamp < ? AND id LIKE ?',
      whereArgs: [windowStart, '$actionId%'],
    );

    // Count recent records
    final count = Sqflite.firstIntValue(await db.rawQuery(
      'SELECT COUNT(*) FROM $tableName WHERE id LIKE ? AND timestamp >= ?',
      ['$actionId%', windowStart]
    )) ?? 0;

    if (count >= maxRequests) {
      throw Exception('Rate limit exceeded. Try again later.');
    }

    // Insert new record
    await db.insert(
      tableName,
      {
        'id': '${actionId}_$now',
        'timestamp': now,
      },
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }
}

final rateLimitServiceProvider = Provider<RateLimitService>((ref) {
  return RateLimitService();
});
