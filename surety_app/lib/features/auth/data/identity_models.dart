/// Mirrors `packages/platform/identity/index.ts` (ADR-0022) so the mobile UI
/// can disable an action before the user hits a database error they cannot
/// act on. The database (`revoke_factor`, `enroll_biometric`) is always the
/// authoritative enforcement of SF-1/SF-2 — these are UI-only mirrors.
library;

enum AuthFactorKind { otpPhone, otpEmail, passkey, biometric }

AuthFactorKind _parseFactorKind(String value) => switch (value) {
  'otp_phone' => AuthFactorKind.otpPhone,
  'otp_email' => AuthFactorKind.otpEmail,
  'passkey' => AuthFactorKind.passkey,
  'biometric' => AuthFactorKind.biometric,
  _ => throw FormatException('Unknown auth factor kind: $value'),
};

class AuthFactorInfo {
  const AuthFactorInfo({
    required this.id,
    required this.kind,
    required this.enrolledAt,
    this.lastUsedAt,
  });

  factory AuthFactorInfo.fromJson(Map<String, dynamic> json) {
    final id = json['id'];
    final kind = json['kind'];
    final enrolledAt = json['enrolled_at'];
    if (id is! String || kind is! String || enrolledAt is! String) {
      throw const FormatException('Malformed auth factor row.');
    }
    return AuthFactorInfo(
      id: id,
      kind: _parseFactorKind(kind),
      enrolledAt: DateTime.parse(enrolledAt),
      lastUsedAt: json['last_used_at'] is String
          ? DateTime.parse(json['last_used_at'] as String)
          : null,
    );
  }

  final String id;
  final AuthFactorKind kind;
  final DateTime enrolledAt;
  final DateTime? lastUsedAt;
}

enum FactorRevokeBlockReason { lastFactor, wouldStrandBiometric }

/// SF-1 / SF-2, mirrored from `canRevokeFactor` in the identity contract.
FactorRevokeBlockReason? blockedReasonForRevoke(
  List<AuthFactorInfo> activeFactors,
  String factorId,
) {
  if (activeFactors.length <= 1) return FactorRevokeBlockReason.lastFactor;

  final target = activeFactors.where((f) => f.id == factorId).firstOrNull;
  if (target == null) return FactorRevokeBlockReason.lastFactor;

  if (target.kind != AuthFactorKind.biometric) {
    final fallbacksLeft = activeFactors
        .where((f) => f.kind != AuthFactorKind.biometric && f.id != factorId)
        .length;
    final biometrics = activeFactors
        .where((f) => f.kind == AuthFactorKind.biometric)
        .length;
    if (fallbacksLeft == 0 && biometrics > 0) {
      return FactorRevokeBlockReason.wouldStrandBiometric;
    }
  }
  return null;
}

class AuthSessionInfo {
  const AuthSessionInfo({
    required this.id,
    required this.status,
    required this.createdAt,
    required this.lastSeenAt,
    required this.expiresAt,
    this.userAgent,
  });

  factory AuthSessionInfo.fromJson(Map<String, dynamic> json) {
    final id = json['id'];
    final status = json['status'];
    final createdAt = json['created_at'];
    final lastSeenAt = json['last_seen_at'];
    final expiresAt = json['expires_at'];
    if (id is! String ||
        status is! String ||
        createdAt is! String ||
        lastSeenAt is! String ||
        expiresAt is! String) {
      throw const FormatException('Malformed session row.');
    }
    return AuthSessionInfo(
      id: id,
      status: status,
      createdAt: DateTime.parse(createdAt),
      lastSeenAt: DateTime.parse(lastSeenAt),
      expiresAt: DateTime.parse(expiresAt),
      userAgent: json['user_agent'] as String?,
    );
  }

  final String id;
  final String status;
  final DateTime createdAt;
  final DateTime lastSeenAt;
  final DateTime expiresAt;
  final String? userAgent;

  bool get isActive => status == 'active';
}

extension _FirstOrNull<T> on Iterable<T> {
  T? get firstOrNull => isEmpty ? null : first;
}

/// A short, dependency-free relative-time label for session/factor timestamps.
String relativeTime(DateTime dateTime) {
  final diff = DateTime.now().toUtc().difference(dateTime.toUtc());
  if (diff.inMinutes < 1) return 'just now';
  if (diff.inMinutes < 60) return '${diff.inMinutes}m ago';
  if (diff.inHours < 24) return '${diff.inHours}h ago';
  if (diff.inDays < 30) return '${diff.inDays}d ago';
  return '${dateTime.toLocal()}'.split(' ').first;
}
