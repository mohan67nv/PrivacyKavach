import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/app_theme.dart';

/// Settings screen with app preferences
class SettingsScreen extends ConsumerStatefulWidget {
  const SettingsScreen({super.key});

  @override
  ConsumerState<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends ConsumerState<SettingsScreen> {
  bool _autoVaultEnabled = true;
  bool _galleryScanEnabled = false;
  bool _biometricEnabled = true;
  bool _notificationsEnabled = true;
  double _detectionThreshold = 0.80;
  String _selectedLanguage = 'hi';

  final List<Map<String, String>> _languages = [
    {'code': 'hi', 'name': 'हिंदी (Hindi)'},
    {'code': 'en', 'name': 'English'},
    {'code': 'kn', 'name': 'ಕನ್ನಡ (Kannada)'},
    {'code': 'ta', 'name': 'தமிழ் (Tamil)'},
    {'code': 'te', 'name': 'తెలుగు (Telugu)'},
    {'code': 'mr', 'name': 'मराठी (Marathi)'},
    {'code': 'gu', 'name': 'ગુજરાતી (Gujarati)'},
    {'code': 'bn', 'name': 'বাংলা (Bengali)'},
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: const Text('Settings', style: AppTheme.headlineMedium),
        centerTitle: false,
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Scanner Settings
          const _SectionHeader(title: 'Scanner'),
          _SettingsCard(
            children: [
              _SwitchTile(
                icon: Icons.bolt,
                title: 'Auto-Vault',
                subtitle: 'Automatically vault detected PII documents',
                value: _autoVaultEnabled,
                onChanged: (value) => setState(() => _autoVaultEnabled = value),
              ),
              const Divider(height: 1),
              _SwitchTile(
                icon: Icons.photo_library,
                title: 'Gallery Scan',
                subtitle: 'Include personal gallery in scanning',
                value: _galleryScanEnabled,
                onChanged: (value) => setState(() => _galleryScanEnabled = value),
              ),
              const Divider(height: 1),
              _SliderTile(
                icon: Icons.tune,
                title: 'Detection Sensitivity',
                subtitle: 'Minimum confidence: ${(_detectionThreshold * 100).toInt()}%',
                value: _detectionThreshold,
                onChanged: (value) => setState(() => _detectionThreshold = value),
              ),
            ],
          ),

          const SizedBox(height: 24),

          // Security Settings
          const _SectionHeader(title: 'Security'),
          _SettingsCard(
            children: [
              _SwitchTile(
                icon: Icons.fingerprint,
                title: 'Biometric Lock',
                subtitle: 'Require fingerprint to open app',
                value: _biometricEnabled,
                onChanged: (value) => setState(() => _biometricEnabled = value),
              ),
              const Divider(height: 1),
              _NavigationTile(
                icon: Icons.key,
                title: 'Encryption Key',
                subtitle: 'Manage your encryption key backup',
                onTap: () => _showEncryptionKeyDialog(),
              ),
              const Divider(height: 1),
              _NavigationTile(
                icon: Icons.devices,
                title: 'Active Sessions',
                subtitle: '2 devices connected',
                onTap: () {},
              ),
            ],
          ),

          const SizedBox(height: 24),

          // Notifications
          const _SectionHeader(title: 'Notifications'),
          _SettingsCard(
            children: [
              _SwitchTile(
                icon: Icons.notifications,
                title: 'Push Notifications',
                subtitle: 'Receive alerts for new detections',
                value: _notificationsEnabled,
                onChanged: (value) => setState(() => _notificationsEnabled = value),
              ),
            ],
          ),

          const SizedBox(height: 24),

          // Consent Bot
          const _SectionHeader(title: 'WhatsApp Consent Bot'),
          _SettingsCard(
            children: [
              _DropdownTile(
                icon: Icons.language,
                title: 'Default Language',
                value: _selectedLanguage,
                options: _languages,
                onChanged: (value) => setState(() => _selectedLanguage = value!),
              ),
              const Divider(height: 1),
              _NavigationTile(
                icon: Icons.message,
                title: 'Message Templates',
                subtitle: 'Customize consent messages',
                onTap: () {},
              ),
            ],
          ),

          const SizedBox(height: 24),

          // Account
          const _SectionHeader(title: 'Account'),
          _SettingsCard(
            children: [
              _NavigationTile(
                icon: Icons.person,
                title: 'Profile',
                subtitle: 'Manage your profile details',
                onTap: () {},
              ),
              const Divider(height: 1),
              _NavigationTile(
                icon: Icons.business,
                title: 'Business Details',
                subtitle: 'Update GSTIN, address',
                onTap: () {},
              ),
              const Divider(height: 1),
              _NavigationTile(
                icon: Icons.credit_card,
                title: 'Subscription',
                subtitle: 'Solo Plan • Active',
                onTap: () {},
              ),
            ],
          ),

          const SizedBox(height: 24),

          // About
          const _SectionHeader(title: 'About'),
          _SettingsCard(
            children: [
              _NavigationTile(
                icon: Icons.description,
                title: 'Privacy Policy',
                onTap: () {},
              ),
              const Divider(height: 1),
              _NavigationTile(
                icon: Icons.gavel,
                title: 'Terms of Service',
                onTap: () {},
              ),
              const Divider(height: 1),
              _NavigationTile(
                icon: Icons.help,
                title: 'Help & Support',
                onTap: () {},
              ),
              const Divider(height: 1),
              const ListTile(
                leading: Icon(Icons.info, color: AppTheme.textTertiary),
                title: Text('Version', style: AppTheme.titleMedium),
                trailing: Text('1.0.0', style: AppTheme.bodyMedium),
              ),
            ],
          ),

          const SizedBox(height: 24),

          // Logout
          SizedBox(
            width: double.infinity,
            child: OutlinedButton.icon(
              onPressed: () => _showLogoutDialog(),
              icon: const Icon(Icons.logout, color: AppTheme.error),
              label: const Text('Log Out', style: TextStyle(color: AppTheme.error)),
              style: OutlinedButton.styleFrom(
                padding: const EdgeInsets.all(16),
                side: const BorderSide(color: Color(0x80EF4444)),
              ),
            ),
          ),

          const SizedBox(height: 32),
        ],
      ),
    );
  }

  void _showEncryptionKeyDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: AppTheme.surface,
        title: const Text('Encryption Key', style: AppTheme.titleLarge),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Your encryption key is stored securely on this device.',
              style: AppTheme.bodyMedium,
            ),
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: const BoxDecoration(
                color: Color(0x1AF59E0B),
                borderRadius: BorderRadius.all(Radius.circular(8)),
              ),
              child: Row(
                children: [
                  const Icon(Icons.warning, color: AppTheme.warning, size: 20),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      'Never share your encryption key. Loss of key means loss of data.',
                      style: AppTheme.bodySmall.copyWith(color: AppTheme.warning),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Close'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              // TODO: Export key securely
            },
            child: const Text('Backup Key'),
          ),
        ],
      ),
    );
  }

  void _showLogoutDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: AppTheme.surface,
        title: const Text('Log Out?', style: AppTheme.titleLarge),
        content: const Text(
          'Your vaulted data will remain secure but you will need to log in again.',
          style: AppTheme.bodyMedium,
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              context.go('/login');
            },
            style: ElevatedButton.styleFrom(backgroundColor: AppTheme.error),
            child: const Text('Log Out'),
          ),
        ],
      ),
    );
  }
}

class _SectionHeader extends StatelessWidget {
  final String title;
  const _SectionHeader({required this.title});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8, left: 4),
      child: Text(
        title,
        style: AppTheme.labelLarge.copyWith(color: AppTheme.textSecondary),
      ),
    );
  }
}

class _SettingsCard extends StatelessWidget {
  final List<Widget> children;
  const _SettingsCard({required this.children});

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppTheme.surfaceLight,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppTheme.border),
      ),
      child: Column(children: children),
    );
  }
}

class _SwitchTile extends StatelessWidget {
  final IconData icon;
  final String title;
  final String? subtitle;
  final bool value;
  final ValueChanged<bool> onChanged;

  const _SwitchTile({
    required this.icon,
    required this.title,
    this.subtitle,
    required this.value,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return ListTile(
      leading: Icon(icon, color: AppTheme.textTertiary),
      title: Text(title, style: AppTheme.titleMedium),
      subtitle: subtitle != null ? Text(subtitle!, style: AppTheme.bodySmall) : null,
      trailing: Switch(
        value: value,
        onChanged: onChanged,
        activeThumbColor: AppTheme.primary,
      ),
    );
  }
}

class _SliderTile extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  final double value;
  final ValueChanged<double> onChanged;

  const _SliderTile({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.value,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icon, color: AppTheme.textTertiary),
              const SizedBox(width: 16),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: AppTheme.titleMedium),
                  Text(subtitle, style: AppTheme.bodySmall),
                ],
              ),
            ],
          ),
          Slider(
            value: value,
            min: 0.5,
            max: 0.95,
            activeColor: AppTheme.primary,
            onChanged: onChanged,
          ),
        ],
      ),
    );
  }
}

class _NavigationTile extends StatelessWidget {
  final IconData icon;
  final String title;
  final String? subtitle;
  final VoidCallback onTap;

  const _NavigationTile({
    required this.icon,
    required this.title,
    this.subtitle,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return ListTile(
      onTap: onTap,
      leading: Icon(icon, color: AppTheme.textTertiary),
      title: Text(title, style: AppTheme.titleMedium),
      subtitle: subtitle != null ? Text(subtitle!, style: AppTheme.bodySmall) : null,
      trailing: const Icon(Icons.chevron_right, color: AppTheme.textTertiary),
    );
  }
}

class _DropdownTile extends StatelessWidget {
  final IconData icon;
  final String title;
  final String value;
  final List<Map<String, String>> options;
  final ValueChanged<String?> onChanged;

  const _DropdownTile({
    required this.icon,
    required this.title,
    required this.value,
    required this.options,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return ListTile(
      leading: Icon(icon, color: AppTheme.textTertiary),
      title: Text(title, style: AppTheme.titleMedium),
      trailing: DropdownButton<String>(
        value: value,
        dropdownColor: AppTheme.surface,
        underline: const SizedBox(),
        items: options.map((opt) {
          return DropdownMenuItem(
            value: opt['code'],
            child: Text(opt['name']!, style: AppTheme.bodyMedium),
          );
        }).toList(),
        onChanged: onChanged,
      ),
    );
  }
}
