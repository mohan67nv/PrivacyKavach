import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:permission_handler/permission_handler.dart';

/// Centralized service for requesting and managing Android permissions
class PermissionService {
  /// Request storage permissions
  /// Handles both Android 12- (READ_EXTERNAL_STORAGE) and Android 13+ (READ_MEDIA_IMAGES/VIDEO)
  Future<bool> requestStoragePermissions() async {
    final statuses = await [
      Permission.storage,
      Permission.photos,
      Permission.videos,
    ].request();

    // Return true if either the legacy storage permission is granted,
    // or the new granular media permissions are granted.
    return statuses[Permission.storage] == PermissionStatus.granted ||
        (statuses[Permission.photos] == PermissionStatus.granted &&
            statuses[Permission.videos] == PermissionStatus.granted);
  }

  /// Request notification permissions (required for Android 13+)
  Future<bool> requestNotificationPermission() async {
    final status = await Permission.notification.request();
    return status.isGranted;
  }

  /// Request or verify biometric capabilities
  /// Note: USE_BIOMETRIC is a normal permission granted at install time,
  /// but we use this method as a placeholder for any runtime biometric checks
  Future<bool> requestBiometricPermission() async {
    return true;
  }

  /// Check if all critical permissions have been granted
  Future<bool> checkAllRequired() async {
    final storageStatus = await Permission.storage.status;
    final photosStatus = await Permission.photos.status;
    final videosStatus = await Permission.videos.status;
    final notificationStatus = await Permission.notification.status;

    final hasStorage = storageStatus.isGranted ||
        (photosStatus.isGranted && videosStatus.isGranted);
    final hasNotification = notificationStatus.isGranted;

    return hasStorage && hasNotification;
  }
}

/// Provider for the PermissionService
final permissionServiceProvider = Provider<PermissionService>((ref) {
  return PermissionService();
});
