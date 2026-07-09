import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/providers/theme_provider.dart';
import '../../../core/services/authenticator_service.dart';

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

  bool _pushLoginEnabled = false;
  bool _pushLoginLoading = true;

  @override
  void initState() {
    super.initState();
    _loadPushLoginStatus();
  }

  Future<void> _loadPushLoginStatus() async {
    final enabled = await ref.read(authenticatorServiceProvider).isEnabled();
    if (mounted) {
      setState(() {
        _pushLoginEnabled = enabled;
        _pushLoginLoading = false;
      });
    }
  }

  Future<void> _togglePushLogin(bool value) async {
    setState(() => _pushLoginLoading = true);
    final service = ref.read(authenticatorServiceProvider);
    if (value) {
      await service.enable();
    } else {
      await service.disable();
    }
    if (mounted) {
      setState(() {
        _pushLoginEnabled = value;
        _pushLoginLoading = false;
      });
    }
  }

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
      backgroundColor: AppTheme.backgroundColor(context),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: const Text('Profile'),
        centerTitle: false,
      ),
      body: ListView(
        padding: const EdgeInsets.all(AppTheme.spaceLg),
        children: [
          // 1. Profile Header (Merged from ProfileScreen)
          Container(
            padding: const EdgeInsets.symmetric(vertical: 24),
            child: Row(
              children: [
                Container(
                  height: 80,
                  width: 80,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: AppTheme.accent.withValues(alpha: 0.1),
                    border: Border.all(color: AppTheme.accent, width: 2),
                    image: const DecorationImage(
                      image: NetworkImage('https://i.pravatar.cc/300'), // Placeholder
                      fit: BoxFit.cover,
                    ),
                  ),
                ),
                const SizedBox(width: 20),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Vikram Singh',
                        style: AppTheme.h2.copyWith(color: AppTheme.primaryTextColor(context)),
                      ),
                      const SizedBox(height: 4),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: AppTheme.accent.withValues(alpha: 0.1),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: const Text(
                          'Solo Business Owner',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: AppTheme.accent,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          // 2. Theme Switcher (Merged)
          const _SectionHeader(title: 'Appearance'),
          _SettingsCard(
            children: [
              Consumer(
                builder: (context, ref, _) {
                  final currentTheme = ref.watch(themeProvider);
                  return Padding(
                    padding: const EdgeInsets.symmetric(vertical: 8),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                      children: [
                        _ThemeOption(
                          icon: Icons.wb_sunny_rounded,
                          label: 'Light',
                          isSelected: currentTheme == AppThemeMode.light,
                          onTap: () => ref.read(themeProvider.notifier).setTheme(AppThemeMode.light),
                        ),
                        _ThemeOption(
                          icon: Icons.nightlight_round,
                          label: 'Dark',
                          isSelected: currentTheme == AppThemeMode.dark,
                          onTap: () => ref.read(themeProvider.notifier).setTheme(AppThemeMode.dark),
                        ),
                        _ThemeOption(
                          icon: Icons.forest_outlined,
                          label: 'Wise',
                          isSelected: currentTheme == AppThemeMode.green,
                          onTap: () => ref.read(themeProvider.notifier).setTheme(AppThemeMode.green),
                        ),
                      ],
                    ),
                  );
                },
              ),
            ],
          ),
          const SizedBox(height: 24),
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
              Divider(height: 1, color: AppTheme.borderColor(context)),
              _SwitchTile(
                icon: Icons.photo_library,
                title: 'Gallery Scan',
                subtitle: 'Include personal gallery in scanning',
                value: _galleryScanEnabled,
                onChanged: (value) => setState(() => _galleryScanEnabled = value),
              ),
              Divider(height: 1, color: AppTheme.borderColor(context)),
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
                icon: Icons.phonelink_lock,
                title: 'Push Login for Dashboard',
                subtitle: _pushLoginLoading
                    ? 'Loading...'
                    : 'Approve dashboard sign-ins from this phone instead of typing an SMS code',
                value: _pushLoginEnabled,
                onChanged: _pushLoginLoading ? (_) {} : _togglePushLogin,
              ),
              Divider(height: 1, color: AppTheme.borderColor(context)),
              _SwitchTile(
                icon: Icons.fingerprint,
                title: 'Biometric Lock',
                subtitle: 'Require fingerprint to open app',
                value: _biometricEnabled,
                onChanged: (value) => setState(() => _biometricEnabled = value),
              ),
              Divider(height: 1, color: AppTheme.borderColor(context)),
              _NavigationTile(
                icon: Icons.key,
                title: 'Encryption Key',
                subtitle: 'Manage your encryption key backup',
                onTap: () => _showEncryptionKeyDialog(),
              ),
              Divider(height: 1, color: AppTheme.borderColor(context)),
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
              Divider(height: 1, color: AppTheme.borderColor(context)),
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
              // REMOVED 'Profile' link since we are ON the Profile screen
              Divider(height: 1, color: AppTheme.borderColor(context)),
              _NavigationTile(
                icon: Icons.business,
                title: 'Business Details',
                subtitle: 'Update GSTIN, address',
                onTap: () {},
              ),
              Divider(height: 1, color: AppTheme.borderColor(context)),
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
              Divider(height: 1, color: AppTheme.borderColor(context)),
              _NavigationTile(
                icon: Icons.gavel,
                title: 'Terms of Service',
                onTap: () {},
              ),
              Divider(height: 1, color: AppTheme.borderColor(context)),
              _NavigationTile(
                icon: Icons.help,
                title: 'Help & Support',
                onTap: () {},
              ),
              Divider(height: 1, color: AppTheme.borderColor(context)),
              ListTile(
                leading: Icon(Icons.info, color: AppTheme.secondaryTextColor(context)),
                title: Text('Version', style: AppTheme.bodyMd.copyWith(color: AppTheme.primaryTextColor(context))),
                trailing: Text('1.0.0', style: AppTheme.bodyMd.copyWith(color: AppTheme.secondaryTextColor(context))),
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
                side: BorderSide(color: AppTheme.error.withValues(alpha: 0.5)),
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
        backgroundColor: AppTheme.surfaceColor(context),
        title: Text('Encryption Key', style: AppTheme.h2.copyWith(color: AppTheme.primaryTextColor(context))),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Your encryption key is stored securely on this device.',
              style: AppTheme.bodyMd.copyWith(color: AppTheme.secondaryTextColor(context)),
            ),
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: AppTheme.warning.withValues(alpha: 0.1),
                borderRadius: const BorderRadius.all(Radius.circular(8)),
              ),
              child: Row(
                children: [
                  const Icon(Icons.warning, color: AppTheme.warning, size: 20),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      'Never share your encryption key. Loss of key means loss of data.',
                      style: AppTheme.bodySm.copyWith(color: AppTheme.warning),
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
        backgroundColor: AppTheme.surfaceColor(context),
        title: Text('Log Out?', style: AppTheme.h2.copyWith(color: AppTheme.primaryTextColor(context))),
        content: Text(
          'Your vaulted data will remain secure but you will need to log in again.',
          style: AppTheme.bodyMd.copyWith(color: AppTheme.secondaryTextColor(context)),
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
        style: AppTheme.label.copyWith(color: AppTheme.secondaryTextColor(context)),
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
        color: AppTheme.surfaceColor(context),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppTheme.borderColor(context)),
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
      leading: Icon(icon, color: AppTheme.secondaryTextColor(context)),
      title: Text(title, style: AppTheme.bodyMd.copyWith(color: AppTheme.primaryTextColor(context), fontWeight: FontWeight.w500)),
      subtitle: subtitle != null ? Text(subtitle!, style: AppTheme.bodySm.copyWith(color: AppTheme.secondaryTextColor(context))) : null,
      trailing: Switch(
        value: value,
        onChanged: onChanged,
        activeThumbColor: AppTheme.accent,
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
              Icon(icon, color: AppTheme.secondaryTextColor(context)),
              const SizedBox(width: 16),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: AppTheme.bodyMd.copyWith(color: AppTheme.primaryTextColor(context), fontWeight: FontWeight.w500)),
                  Text(subtitle, style: AppTheme.bodySm.copyWith(color: AppTheme.secondaryTextColor(context))),
                ],
              ),
            ],
          ),
          Slider(
            value: value,
            min: 0.5,
            max: 0.95,
            activeColor: AppTheme.accent,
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
      leading: Icon(icon, color: AppTheme.secondaryTextColor(context)),
      title: Text(title, style: AppTheme.bodyMd.copyWith(color: AppTheme.primaryTextColor(context), fontWeight: FontWeight.w500)),
      subtitle: subtitle != null ? Text(subtitle!, style: AppTheme.bodySm.copyWith(color: AppTheme.secondaryTextColor(context))) : null,
      trailing: explicitChevron(context),
    );
  }
  
  Widget explicitChevron(BuildContext context) => Icon(Icons.chevron_right, color: AppTheme.secondaryTextColor(context));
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
      leading: Icon(icon, color: AppTheme.secondaryTextColor(context)),
      title: Text(title, style: AppTheme.bodyMd.copyWith(color: AppTheme.primaryTextColor(context), fontWeight: FontWeight.w500)),
      trailing: DropdownButton<String>(
        value: value,
        dropdownColor: AppTheme.surfaceColor(context),
        underline: const SizedBox(),
        items: options.map((opt) {
          return DropdownMenuItem(
            value: opt['code'],
            child: Text(opt['name']!, style: AppTheme.bodyMd.copyWith(color: AppTheme.primaryTextColor(context))),
          );
        }).toList(),
        onChanged: onChanged,
      ),
    );
  }
}


class _ThemeOption extends StatelessWidget {
  final IconData icon;
  final String label;
  final bool isSelected;
  final VoidCallback onTap;

  const _ThemeOption({
    required this.icon,
    required this.label,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          color: isSelected ? AppTheme.accent.withValues(alpha: 0.2) : Colors.transparent,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: isSelected ? AppTheme.accent : Colors.transparent,
          ),
        ),
        child: Row(
          children: [
            Icon(
              icon,
              size: 18,
              color: isSelected ? AppTheme.accent : AppTheme.secondaryTextColor(context),
            ),
            const SizedBox(width: 8),
            Text(
              label,
              style: TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w600,
                color: isSelected ? AppTheme.primaryTextColor(context) : AppTheme.secondaryTextColor(context),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
