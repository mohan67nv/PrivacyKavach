enum PlatformFailureKind {
  unauthenticated,
  unauthorized,
  unavailable,
  invalidResponse,
  invalidInput,
  unknown,
}

final class PlatformFailure implements Exception {
  const PlatformFailure(this.kind, this.safeMessage, {this.cause});

  final PlatformFailureKind kind;
  final String safeMessage;
  final Object? cause;

  @override
  String toString() => 'PlatformFailure($kind): $safeMessage';
}
