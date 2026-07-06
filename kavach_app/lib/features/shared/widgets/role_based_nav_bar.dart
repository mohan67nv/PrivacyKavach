import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/providers/auth_provider.dart';
import '../../../core/theme/app_theme.dart';

/// Role-based bottom navigation bar
class RoleBasedNavBar extends ConsumerWidget {
  final int currentIndex;
  final ValueChanged<int> onTap;

  const RoleBasedNavBar({
    super.key,
    required this.currentIndex,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final role = ref.watch(currentUserRoleProvider);
    final items = _getNavItems(role);

    return Container(
      decoration: const BoxDecoration(
        color: AppTheme.surface,
        border: Border(
          top: BorderSide(color: AppTheme.border, width: 1),
        ),
      ),
      child: SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: List.generate(items.length, (index) {
              final item = items[index];
              final isSelected = currentIndex == index;

              return _NavItem(
                icon: item.icon,
                label: item.label,
                isSelected: isSelected,
                badge: item.badge,
                onTap: () => onTap(index),
              );
            }),
          ),
        ),
      ),
    );
  }

  List<_NavItemData> _getNavItems(UserRole? role) {
    // Base items for all roles
    final items = <_NavItemData>[
      _NavItemData(icon: Icons.dashboard, label: 'Home'),
      _NavItemData(icon: Icons.lock, label: 'Vault'),
    ];

    // Add role-specific items
    switch (role) {
      case UserRole.soloOwner:
        items.addAll([
          _NavItemData(icon: Icons.notifications, label: 'Alerts', badge: 3),
          _NavItemData(icon: Icons.settings, label: 'Settings'),
        ]);
        break;

      case UserRole.enterpriseOwner:
        items.addAll([
          _NavItemData(icon: Icons.people, label: 'Team'),
          _NavItemData(icon: Icons.notifications, label: 'Alerts', badge: 3),
          _NavItemData(icon: Icons.settings, label: 'Settings'),
        ]);
        break;

      case UserRole.enterpriseStaff:
        // Staff has limited navigation
        items.addAll([
          _NavItemData(icon: Icons.radar, label: 'Scan'),
          _NavItemData(icon: Icons.person, label: 'Profile'),
        ]);
        break;

      case UserRole.caPartner:
        // CA uses web dashboard, mobile is minimal
        items.addAll([
          _NavItemData(icon: Icons.notifications, label: 'Alerts'),
          _NavItemData(icon: Icons.person, label: 'Profile'),
        ]);
        break;

      default:
        items.addAll([
          _NavItemData(icon: Icons.notifications, label: 'Alerts'),
          _NavItemData(icon: Icons.settings, label: 'Settings'),
        ]);
    }

    return items;
  }
}

class _NavItemData {
  final IconData icon;
  final String label;
  final int? badge;

  _NavItemData({
    required this.icon,
    required this.label,
    this.badge,
  });
}

class _NavItem extends StatelessWidget {
  final IconData icon;
  final String label;
  final bool isSelected;
  final int? badge;
  final VoidCallback onTap;

  const _NavItem({
    required this.icon,
    required this.label,
    required this.isSelected,
    this.badge,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          color: isSelected ? AppTheme.primary.withValues(alpha: 0.1) : null,
          borderRadius: BorderRadius.circular(12),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Stack(
              clipBehavior: Clip.none,
              children: [
                Icon(
                  icon,
                  color: isSelected ? AppTheme.primary : AppTheme.textTertiary,
                  size: 24,
                ),
                if (badge != null && badge! > 0)
                  Positioned(
                    right: -6,
                    top: -4,
                    child: Container(
                      padding: const EdgeInsets.all(4),
                      decoration: const BoxDecoration(
                        color: AppTheme.error,
                        shape: BoxShape.circle,
                      ),
                      child: Text(
                        badge! > 9 ? '9+' : badge.toString(),
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 4),
            Text(
              label,
              style: TextStyle(
                color: isSelected ? AppTheme.primary : AppTheme.textTertiary,
                fontSize: 12,
                fontWeight: isSelected ? FontWeight.w600 : FontWeight.normal,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
