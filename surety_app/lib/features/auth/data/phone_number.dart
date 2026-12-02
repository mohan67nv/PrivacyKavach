import '../../../core/platform/platform_failure.dart';

/// Normalizes an Indian mobile number to its bare 10-digit national form,
/// accepting `+91`/`91`-prefixed or plain input. Shared by the sign-in and
/// reauthentication OTP flows so both accept/reject the same inputs.
String normalizeIndianMobile(String input) {
  final digits = input.replaceAll(RegExp(r'\D'), '');
  final national = digits.startsWith('91') && digits.length == 12
      ? digits.substring(2)
      : digits;
  if (!RegExp(r'^\d{10}$').hasMatch(national)) {
    throw const PlatformFailure(
      PlatformFailureKind.invalidInput,
      'Enter a valid 10-digit mobile number.',
    );
  }
  return national;
}
