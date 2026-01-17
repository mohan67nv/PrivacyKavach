import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:permission_handler/permission_handler.dart';

import '../../../core/theme/app_theme.dart';

/// Folder permission screen for granting storage access
class FolderPermissionScreen extends ConsumerStatefulWidget {
  const FolderPermissionScreen({super.key});

  @override
  ConsumerState<FolderPermissionScreen> createState() => _FolderPermissionScreenState();
}

class _FolderPermissionScreenState extends ConsumerState<FolderPermissionScreen> {
  bool _storageGranted = false;
  bool _notificationGranted = false;
  bool _galleryEnabled = false;

  @override
  void initState() {
    super.initState();
    _checkPermissions();
  }

  Future<void> _checkPermissions() async {
    final storage = await Permission.storage.status;
    final notification = await Permission.notification.status;
    
    setState(() {
      _storageGranted = storage.isGranted;
      _notificationGranted = notification.isGranted;
    });
  }

  Future<void> _requestStoragePermission() async {
    final status = await Permission.storage.request();
    if (status.isPermanentlyDenied) {
      await openAppSettings();
    }
    setState(() => _storageGranted = status.isGranted);
  }

  Future<void> _requestNotificationPermission() async {
    final status = await Permission.notification.request();
    setState(() => _notificationGranted = status.isGranted);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: AppTheme.textPrimary),
          onPressed: () => context.pop(),
        ),
      ),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Allow Permissions',
                style: AppTheme.headlineLarge,
              ),
              const SizedBox(height: 8),
              const Text(
                'These permissions enable automatic PII detection',
                style: AppTheme.bodyLarge,
              ),
              
              const SizedBox(height: 32),
              
              // Storage permission
              _PermissionCard(
                icon: Icons.folder,
                title: 'Storage Access',
                description: 'Required to scan WhatsApp, Downloads, Camera folders',
                isGranted: _storageGranted,
                isRequired: true,
                onTap: _requestStoragePermission,
              ),
              
              const SizedBox(height: 16),
              
              // Notification permission
              _PermissionCard(
                icon: Icons.notifications,
                title: 'Notifications',
                description: 'Get alerts when PII documents are detected',
                isGranted: _notificationGranted,
                isRequired: false,
                onTap: _requestNotificationPermission,
              ),
              
              const SizedBox(height: 24),
              
              // Gallery scan toggle
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: AppTheme.surfaceLight,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: AppTheme.border),
                ),
                child: Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: const BoxDecoration(
                        color: Color(0x1AF59E0B),
                        borderRadius: BorderRadius.all(Radius.circular(12)),
                      ),
                      child: const Icon(Icons.photo_library, color: AppTheme.warning),
                    ),
                    const SizedBox(width: 16),
                    const Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Personal Gallery', style: AppTheme.titleMedium),
                          SizedBox(height: 4),
                          Text(
                            'Optional: Scan personal photos for PII',
                            style: AppTheme.bodySmall,
                          ),
                        ],
                      ),
                    ),
                    Switch(
                      value: _galleryEnabled,
                      onChanged: (value) {
                        setState(() => _galleryEnabled = value);
                      },
                      activeThumbColor: AppTheme.primary,
                    ),
                  ],
                ),
              ),
              
              const SizedBox(height: 16),
              
              // What we scan
              Container(
                padding: const EdgeInsets.all(16),
                decoration: const BoxDecoration(
                  color: Color(0x0D6366F1),
                  borderRadius: BorderRadius.all(Radius.circular(12)),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'What we scan:',
                      style: AppTheme.labelLarge.copyWith(color: AppTheme.primary),
                    ),
                    const SizedBox(height: 8),
                    const _ScanFolder(icon: '📱', name: 'WhatsApp Images & Documents'),
                    const _ScanFolder(icon: '📷', name: 'Camera Photos'),
                    const _ScanFolder(icon: '📥', name: 'Downloads'),
                    const _ScanFolder(icon: '📸', name: 'Screenshots'),
                    if (_galleryEnabled)
                      const _ScanFolder(icon: '🖼️', name: 'Personal Gallery'),
                  ],
                ),
              ),
              
              const Spacer(),
              
              // Continue button
              SizedBox(
                width: double.infinity,
                height: 56,
                child: ElevatedButton(
                  onPressed: _storageGranted
                      ? () => context.push('/onboarding/payment')
                      : null,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppTheme.primary,
                    disabledBackgroundColor: AppTheme.surfaceLight,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16),
                    ),
                  ),
                  child: Text(
                    'Continue',
                    style: AppTheme.labelLarge.copyWith(
                      color: _storageGranted ? Colors.white : AppTheme.textTertiary,
                      fontSize: 16,
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _PermissionCard extends StatelessWidget {
  final IconData icon;
  final String title;
  final String description;
  final bool isGranted;
  final bool isRequired;
  final VoidCallback onTap;

  const _PermissionCard({
    required this.icon,
    required this.title,
    required this.description,
    required this.isGranted,
    required this.isRequired,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: isGranted ? null : onTap,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: isGranted
              ? const Color(0x1A10B981)
              : AppTheme.surfaceLight,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: isGranted ? AppTheme.success : AppTheme.border,
          ),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: isGranted
                    ? const Color(0x3310B981)
                    : const Color(0x1A6366F1),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(
                icon,
                color: isGranted ? AppTheme.success : AppTheme.primary,
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Text(title, style: AppTheme.titleMedium),
                      if (isRequired) ...[
                        const SizedBox(width: 8),
                        Text(
                          'Required',
                          style: AppTheme.bodySmall.copyWith(
                            color: AppTheme.error,
                          ),
                        ),
                      ],
                    ],
                  ),
                  const SizedBox(height: 4),
                  Text(description, style: AppTheme.bodySmall),
                ],
              ),
            ),
            Icon(
              isGranted ? Icons.check_circle : Icons.arrow_forward_ios,
              color: isGranted ? AppTheme.success : AppTheme.textTertiary,
              size: isGranted ? 28 : 16,
            ),
          ],
        ),
      ),
    );
  }
}

class _ScanFolder extends StatelessWidget {
  final String icon;
  final String name;

  const _ScanFolder({required this.icon, required this.name});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        children: [
          Text(icon, style: const TextStyle(fontSize: 16)),
          const SizedBox(width: 8),
          Text(name, style: AppTheme.bodyMedium),
        ],
      ),
    );
  }
}
