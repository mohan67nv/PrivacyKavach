import 'package:surety_app/features/auth/data/identity_models.dart';
import 'package:surety_app/features/auth/data/identity_repository.dart';

/// A controllable [IdentityRepository] fake for widget/unit tests — mirrors
/// the pattern used by `_FakePhoneAuthRepository` in `widget_test.dart`.
final class FakeIdentityRepository implements IdentityRepository {
  List<AuthSessionInfo> sessions = const [];
  List<AuthFactorInfo> factors = const [];
  ReauthStatus reauthStatus = const ReauthStatus(allowed: true);
  bool reauthOtpAccepted = true;

  final revokedSessionIds = <String>[];
  final revokedFactorIds = <String>[];
  String? revokeAllExcept;
  var registerCalls = 0;
  var startSessionCalls = 0;

  @override
  Future<String> registerIdentity() async {
    registerCalls++;
    return 'identity-1';
  }

  @override
  Future<String> startSession({String? userAgent}) async {
    startSessionCalls++;
    return 'session-1';
  }

  @override
  Future<List<AuthSessionInfo>> listSessions() async => sessions;

  @override
  Future<void> revokeSession(String sessionId) async {
    revokedSessionIds.add(sessionId);
    sessions = sessions.where((s) => s.id != sessionId).toList();
  }

  @override
  Future<int> revokeAllSessions({String? exceptSessionId}) async {
    revokeAllExcept = exceptSessionId;
    final removed = sessions.where((s) => s.id != exceptSessionId).length;
    sessions = sessions.where((s) => s.id == exceptSessionId).toList();
    return removed;
  }

  @override
  Future<List<AuthFactorInfo>> listFactors() async => factors;

  @override
  Future<void> revokeFactor(String factorId) async {
    revokedFactorIds.add(factorId);
    factors = factors.where((f) => f.id != factorId).toList();
  }

  @override
  Future<ReauthStatus> requireReauth(String sessionId, String action) async =>
      reauthStatus;

  @override
  Future<void> completeReauth(String sessionId, String factorId) async {}

  @override
  Future<bool> verifyReauthOtp(String nationalNumber, String otp) async =>
      reauthOtpAccepted;
}
