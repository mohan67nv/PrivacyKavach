import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/models/user_type.dart';
import '../../../core/theme/app_theme.dart'; // Added import for AppTheme


/// Dashboard router that shows different UI based on user type
class DashboardRouter extends StatefulWidget {
  final UserType userType;
  final String? userName;

  const DashboardRouter({
    super.key,
    this.userType = UserType.solo,
    this.userName,
  });

  @override
  State<DashboardRouter> createState() => _DashboardRouterState();
}

class _DashboardRouterState extends State<DashboardRouter> {
  late UserType _currentUserType;
  // Default to Dark Mode (Homepage Style) as requested
  bool _isDarkMode = true;

  @override
  void initState() {
    super.initState();
    _currentUserType = widget.userType;
    print("DashboardRouter initialized. DarkMode default: $_isDarkMode");
  }

  void _switchRole(UserType newType) {
    setState(() => _currentUserType = newType);
  }

  void _toggleTheme() {
    setState(() => _isDarkMode = !_isDarkMode);
  }

  @override
  Widget build(BuildContext context) {
    // Select theme data based on toggle
    final targetTheme = _isDarkMode ? AppTheme.darkTheme : AppTheme.lightTheme;

    return Theme(
      data: targetTheme,
      child: Scaffold(
        backgroundColor: targetTheme.scaffoldBackgroundColor,
        extendBodyBehindAppBar: true,
        appBar: AppBar(
          backgroundColor: Colors.transparent,
          elevation: 0,
          centerTitle: false,
          leadingWidth: 0,
          titleSpacing: 20,
          title: _RoleSelector(
            currentType: _currentUserType,
            onChanged: _switchRole,
            isDark: _isDarkMode,
          ),
          actions: [
            // Theme Toggler
            IconButton(
              icon: Icon(
                _isDarkMode ? Icons.light_mode_rounded : Icons.dark_mode_rounded,
                color: targetTheme.colorScheme.onSurface,
              ),
              onPressed: _toggleTheme,
              tooltip: _isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode',
            ),
            IconButton(
              icon: Icon(Icons.notifications_none_rounded, color: targetTheme.colorScheme.onSurface),
              onPressed: () {},
            ),
            const SizedBox(width: 8),
          ],
        ),
        body: Stack(
          children: [
            // Background Pattern (Web Portal Match)
            const Positioned.fill(
              child: _GridBackground(),
            ),
            
            // Main Scrollable Content
            SafeArea(
              child: switch (_currentUserType) {
                UserType.ca => const CADashboard(),
                UserType.staff => const StaffDashboard(),
                UserType.businessOwner => const OwnerDashboard(),
                UserType.solo => const SoloDashboard(),
              },
            ),
          ],
        ),
      ),
    );
  }
}

class _RoleSelector extends StatelessWidget {
  final UserType currentType;
  final Function(UserType) onChanged;
  final bool isDark;

  const _RoleSelector({
    required this.currentType, 
    required this.onChanged,
    required this.isDark,
  });

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: colors.surface.withOpacity(0.8),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: isDark ? const Color(0xFF2E2E2E) : const Color(0xFFE2E8F0)),
        boxShadow: [
           BoxShadow(
            color: Colors.black.withOpacity(0.04),
            blurRadius: 4,
            offset: const Offset(0, 1),
           ),
        ],
      ),
      child: DropdownButtonHideUnderline(
        child: DropdownButton<UserType>(
          value: currentType,
          isDense: true,
          dropdownColor: colors.surface,
          icon: Icon(
            Icons.keyboard_arrow_down_rounded, 
            size: 16, 
            color: colors.onSurface.withOpacity(0.7)
          ),
          style: TextStyle(
            fontSize: 13,
            fontWeight: FontWeight.w600,
            color: colors.onSurface,
            fontFamily: 'Inter',
          ),
          items: [
            DropdownMenuItem(
              value: UserType.solo, 
              child: Text('Solo Owner (Demo)', style: TextStyle(color: colors.onSurface))
            ),
            DropdownMenuItem(
              value: UserType.businessOwner, 
              child: Text('Business Owner (Demo)', style: TextStyle(color: colors.onSurface))
            ),
            DropdownMenuItem(
              value: UserType.ca, 
              child: Text('Chartered Accountant (Demo)', style: TextStyle(color: colors.onSurface))
            ),
            DropdownMenuItem(
              value: UserType.staff, 
              child: Text('Staff Member (Demo)', style: TextStyle(color: colors.onSurface))
            ),
          ],
          onChanged: (val) {
            if (val != null) onChanged(val);
          },
        ),
      ),
    );
  }
}

// Custom Grid Background Painter
class _GridBackground extends StatelessWidget {
  const _GridBackground();

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    
    return CustomPaint(
      painter: _GridPainter(isDark: isDark),
      child: Container(),
    );
  }
}

class _GridPainter extends CustomPainter {
  final bool isDark;
  
  _GridPainter({required this.isDark});

  @override
  void paint(Canvas canvas, Size size) {
    // Dark Mode: Grid color #2e2e2e (alpha), Light Mode: #e5e7eb
    final gridColor = isDark 
        ? const Color(0xFF2E2E2E).withOpacity(0.5) 
        : const Color(0xFFE5E7EB).withOpacity(0.6);

    final Paint paint = Paint()
      ..color = gridColor
      ..strokeWidth = 1.0;

    const double gridSize = 24.0;

    // Draw Vertical Lines
    for (double x = 0; x < size.width; x += gridSize) {
      canvas.drawLine(Offset(x, 0), Offset(x, size.height), paint);
    }

    // Draw Horizontal Lines
    for (double y = 0; y < size.height; y += gridSize) {
      canvas.drawLine(Offset(0, y), Offset(size.width, y), paint);
    }
    
    // Slight Green Radial Glow at Top Center (Mask Effect Mock)
    // Removed as per instruction to match web portal and simplify theming
  }

  @override
  bool shouldRepaint(covariant _GridPainter oldDelegate) => oldDelegate.isDark != isDark;
}

/// Premium Solo Dashboard with dynamic theming
class SoloDashboard extends StatelessWidget {
  const SoloDashboard({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = theme.colorScheme;
    final isDark = theme.brightness == Brightness.dark;
    
    // Border color helper
    final borderColor = isDark ? const Color(0xFF2E2E2E) : const Color(0xFFE2E8F0);

    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header Text
          Text(
            'Solo Owner Dashboard',
            style: TextStyle(
              fontSize: 24,
              fontWeight: FontWeight.w700,
              color: colors.onSurface,
              letterSpacing: -0.5,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            'DPDP Compliance Overview',
            style: TextStyle(
              fontSize: 14,
              color: colors.onSurface.withOpacity(0.6),
            ),
          ),
          
          const SizedBox(height: 24),
          
          // Compliance Score Card (Web Style)
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: colors.surface,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: borderColor),
              boxShadow: isDark ? [] : [
                BoxShadow(
                  color: Colors.black.withOpacity(0.04),
                  blurRadius: 10,
                  offset: const Offset(0, 4),
                ),
              ],
            ),
            child: Column(
              children: [
                // Encrypted Pill
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: isDark ? const Color(0xFF064E3B) : const Color(0xFFECFDF5), // Dark green / Light green
                    borderRadius: BorderRadius.circular(12),
                    border: isDark ? Border.all(color: const Color(0xFF059669)) : null,
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(Icons.lock_rounded, size: 12, color: theme.primaryColor),
                      const SizedBox(width: 4),
                      Text(
                        'Encrypted',
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.w600,
                          color: theme.primaryColor,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 16),
                
                // Circular Progress
                SizedBox(
                  width: 100,
                  height: 100,
                  child: Stack(
                    children: [
                      Center(
                        child: SizedBox(
                          width: 100,
                          height: 100,
                          child: CircularProgressIndicator(
                            value: 1.0,
                            strokeWidth: 8,
                            color: isDark ? const Color(0xFF262626) : const Color(0xFFF1F5F9), // Track color
                          ),
                        ),
                      ),
                      Center(
                        child: SizedBox(
                          width: 100,
                          height: 100,
                          child: CircularProgressIndicator(
                            value: 0.91,
                            strokeWidth: 8,
                            valueColor: AlwaysStoppedAnimation<Color>(theme.primaryColor),
                            strokeCap: StrokeCap.round,
                          ),
                        ),
                      ),
                      Center(
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                             Text(
                              '91%',
                              style: TextStyle(
                                fontSize: 24,
                                fontWeight: FontWeight.bold,
                                color: colors.onSurface,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 16),
                Text(
                  'Compliance Score',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                    color: colors.onSurface,
                  ),
                ),
                Text(
                  'DPDP 2026 Ready',
                  style: TextStyle(
                    fontSize: 12,
                    color: colors.onSurface.withOpacity(0.6),
                  ),
                ),
              ],
            ),
          ),
          
          const SizedBox(height: 24),
          
          // Stats Grid (Matching Web Portal Content: Total Scanned, Vaulted, Consents, Compliance)
          Wrap(
            spacing: 16,
            runSpacing: 16,
            children: [
              _WebStatCard(
                icon: Icons.memory_rounded, // CPU/AI Scanner
                value: '12,847',
                label: 'Total Scanned',
                iconColor: const Color(0xFF8B5CF6), // Violet
              ),
              _WebStatCard(
                icon: Icons.lock_rounded, // Vault
                value: '3,421',
                label: 'Docs Vaulted',
                iconColor: const Color(0xFF3B82F6), // Blue
              ),
              _WebStatCard(
                icon: Icons.verified_user_rounded, // Consents
                value: '8,932',
                label: 'Consents',
                iconColor: const Color(0xFF10B981), // Emerald
              ),
              _WebStatCard(
                icon: Icons.shield_rounded, // Compliance
                value: '94%',
                label: 'Compliance',
                iconColor: const Color(0xFFF59E0B), // Amber/Warning
              ),
            ],
          ),
          
          const SizedBox(height: 32),
          
          // Recent Activity Section
          Container(
             decoration: BoxDecoration(
              color: colors.surface,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: borderColor),
             ),
             child: Column(
               children: [
                 Padding(
                   padding: const EdgeInsets.all(16),
                   child: Row(
                     mainAxisAlignment: MainAxisAlignment.spaceBetween,
                     children: [
                       Text(
                         'Recent Activity',
                         style: TextStyle(
                           fontSize: 16,
                           fontWeight: FontWeight.w600,
                           color: colors.onSurface,
                         ),
                       ),
                       TextButton(
                         onPressed: () {},
                         child: const Text('View All', style: TextStyle(fontSize: 12)),
                       ),
                     ],
                   ),
                 ),
                 Divider(height: 1, color: borderColor),
                 const _ActivityItem(
                   icon: Icons.check_circle_rounded,
                   title: 'Consent received from +91 98xxx...',
                   time: '2 mins ago',
                   iconColor: Color(0xFF10B981),
                 ),
                 Divider(height: 1, color: borderColor),
                  const _ActivityItem(
                   icon: Icons.lock_outline_rounded,
                   title: 'Bank statement auto-vaulted',
                   time: '1 hour ago',
                   iconColor: Color(0xFF3B82F6),
                 ),
                 Divider(height: 1, color: borderColor),
                  const _ActivityItem(
                   icon: Icons.delete_outline_rounded,
                   title: 'Erasure request submitted',
                   time: '3 hours ago',
                   iconColor: Color(0xFFEF4444),
                 ),
               ],
             ),
          ),
          
          const SizedBox(height: 80), // Bottom padding for nav bar
        ],
      ),
    );
  }
}

class _PremiumStatCard extends StatelessWidget {
  final IconData icon;
  final String value;
  final String label;
  final Gradient gradient;
  final Color iconBgColor;
  final bool isWarning;

  const _PremiumStatCard({
    required this.icon,
    required this.value,
    required this.label,
    required this.gradient,
    required this.iconBgColor,
    this.isWarning = false,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF1E293B).withOpacity(0.06),
            blurRadius: 16,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: iconBgColor,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: ShaderMask(
                  shaderCallback: (bounds) => gradient.createShader(bounds),
                  child: Icon(icon, size: 22, color: Colors.white),
                ),
              ),
              if (isWarning) ...[
                const Spacer(),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: const Color(0xFFFEF3C7),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: const Text(
                    'Action needed',
                    style: TextStyle(
                      fontSize: 10,
                      fontWeight: FontWeight.w600,
                      color: Color(0xFFD97706),
                    ),
                  ),
                ),
              ],
            ],
          ),
          const SizedBox(height: 16),
          ShaderMask(
            shaderCallback: (bounds) => gradient.createShader(bounds),
            child: Text(
              value,
              style: const TextStyle(
                fontSize: 32,
                fontWeight: FontWeight.w800,
                color: Colors.white,
                height: 1,
                letterSpacing: -1,
              ),
            ),
          ),
          const SizedBox(height: 4),
          Text(
            label,
            style: const TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w500,
              color: Color(0xFF64748B),
            ),
          ),
        ],
      ),
    );
  }
}

/// Premium Action Card
class _PremiumActionCard extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  final Gradient gradient;
  final VoidCallback onTap;

  const _PremiumActionCard({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.gradient,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(16),
            boxShadow: [
              BoxShadow(
                color: const Color(0xFF1E293B).withOpacity(0.04),
                blurRadius: 12,
                offset: const Offset(0, 2),
              ),
            ],
            border: Border.all(
              color: const Color(0xFFE2E8F0),
            ),
          ),
          child: Row(
            children: [
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  gradient: gradient,
                  borderRadius: BorderRadius.circular(14),
                  boxShadow: [
                    BoxShadow(
                      color: gradient.colors.first.withOpacity(0.3),
                      blurRadius: 8,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Icon(icon, color: Colors.white, size: 24),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                        color: Color(0xFF1E293B),
                        letterSpacing: -0.3,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      subtitle,
                      style: const TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w500,
                        color: Color(0xFF64748B),
                      ),
                    ),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: const Color(0xFFF1F5F9),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: const Icon(
                  Icons.arrow_forward_rounded,
                  color: Color(0xFF64748B),
                  size: 18,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Activity Item
class _ActivityItem extends StatelessWidget {
  final IconData icon;
  final Color iconColor;
  final String title;
  final String time;

  const _ActivityItem({
    required this.icon,
    required this.iconColor,
    required this.title,
    required this.time,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: const Color(0xFFF1F5F9)),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: iconColor.withOpacity(0.1),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(icon, color: iconColor, size: 18),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              title,
              style: const TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w500,
                color: Color(0xFF334155),
              ),
            ),
          ),
          Text(
            time,
            style: const TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w500,
              color: Color(0xFF94A3B8),
            ),
          ),
        ],
      ),
    );
  }
}

// ======================================================
// OTHER DASHBOARDS (CA, STAFF, OWNER)
// ======================================================

class CADashboard extends StatelessWidget {
  const CADashboard({super.key});

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      child: Column(
        children: [
          const _CAHeader(),
          Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Stats
                const Row(
                  children: [
                    Expanded(child: _PremiumStatCard(
                      icon: Icons.business_rounded,
                      value: '12',
                      label: 'Active Clients',
                      gradient: LinearGradient(
                        colors: [Color(0xFF6366F1), Color(0xFF8B5CF6)],
                      ),
                      iconBgColor: Color(0xFFEEF2FF),
                    )),
                    SizedBox(width: 16),
                    Expanded(child: _PremiumStatCard(
                      icon: Icons.folder_copy_rounded,
                      value: '456',
                      label: 'Total Documents',
                      gradient: LinearGradient(
                        colors: [Color(0xFF10B981), Color(0xFF34D399)],
                      ),
                      iconBgColor: Color(0xFFECFDF5),
                    )),
                  ],
                ),
                const SizedBox(height: 16),
                const Row(
                  children: [
                    Expanded(child: _PremiumStatCard(
                      icon: Icons.verified_rounded,
                      value: '89%',
                      label: 'Avg Compliance',
                      gradient: LinearGradient(
                        colors: [Color(0xFF3B82F6), Color(0xFF60A5FA)],
                      ),
                      iconBgColor: Color(0xFFEFF6FF),
                    )),
                    SizedBox(width: 16),
                    Expanded(child: _PremiumStatCard(
                      icon: Icons.pending_actions_rounded,
                      value: '8',
                      label: 'Pending',
                      gradient: LinearGradient(
                        colors: [Color(0xFFF59E0B), Color(0xFFFBBF24)],
                      ),
                      iconBgColor: Color(0xFFFFFBEB),
                      isWarning: true,
                    )),
                  ],
                ),
                
                const SizedBox(height: 32),
                const Text(
                  'Quick Actions',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.w700,
                    color: Color(0xFF1E293B),
                  ),
                ),
                const SizedBox(height: 16),
                _PremiumActionCard(
                  icon: Icons.dashboard_customize_rounded,
                  title: 'Access Web Dashboard',
                  subtitle: 'Advanced reports & settings',
                  gradient: const LinearGradient(
                    colors: [Color(0xFF0EA5E9), Color(0xFF38BDF8)],
                  ),
                  onTap: () async {
                     final Uri url = Uri.parse('http://10.0.2.2:3001/dashboard');
                     await launchUrl(url, mode: LaunchMode.externalApplication);
                  },
                ),
                const SizedBox(height: 12),
                _PremiumActionCard(
                  icon: Icons.add_business_rounded,
                  title: 'Add New Client',
                  subtitle: 'Invite a business to Kavach',
                  gradient: const LinearGradient(
                    colors: [Color(0xFF6366F1), Color(0xFF8B5CF6)],
                  ),
                  onTap: () {},
                ),
                const SizedBox(height: 12),
                _PremiumActionCard(
                  icon: Icons.document_scanner_rounded,
                  title: 'Scan Document',
                  subtitle: 'Vault PII for a client',
                  gradient: const LinearGradient(
                    colors: [Color(0xFF10B981), Color(0xFF34D399)],
                  ),
                  onTap: () {},
                ),
                const SizedBox(height: 12),
                _PremiumActionCard(
                  icon: Icons.security_rounded,
                  title: '2FA Approvals',
                  subtitle: 'Approve sensitive actions',
                  gradient: const LinearGradient(
                    colors: [Color(0xFFEF4444), Color(0xFFF87171)],
                  ),
                  onTap: () {},
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _CAHeader extends StatelessWidget {
  const _CAHeader();

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.fromLTRB(20, 60, 20, 24),
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFF6366F1), Color(0xFF8B5CF6)],
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: Colors.white.withOpacity(0.2),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(Icons.shield_rounded, color: Colors.white, size: 24),
              ),
              const Spacer(),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                decoration: BoxDecoration(
                  color: Colors.white.withOpacity(0.2),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: const Text(
                  'CA Partner',
                  style: TextStyle(color: Colors.white, fontWeight: FontWeight.w600),
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),
          const Text(
            'Good afternoon, Anil',
            style: TextStyle(
              fontSize: 28,
              fontWeight: FontWeight.w800,
              color: Colors.white,
              letterSpacing: -0.5,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            'Manage DPDP compliance for your clients',
            style: TextStyle(
              fontSize: 15,
              color: Colors.white.withOpacity(0.8),
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
      ),
    );
  }
}

class StaffDashboard extends StatelessWidget {
  const StaffDashboard({super.key});

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      child: Column(
        children: [
          Container(
            width: double.infinity,
            padding: const EdgeInsets.fromLTRB(20, 60, 20, 24),
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                colors: [Color(0xFF3B82F6), Color(0xFF60A5FA)],
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      decoration: BoxDecoration(
                        color: Colors.white.withOpacity(0.2),
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: const Text(
                        'Staff Account',
                        style: TextStyle(color: Colors.white, fontWeight: FontWeight.w600),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 20),
                const Text(
                  'Staff Dashboard',
                  style: TextStyle(
                    fontSize: 28,
                    fontWeight: FontWeight.w800,
                    color: Colors.white,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  'Limited access to assigned clients',
                  style: TextStyle(
                    fontSize: 15,
                    color: Colors.white.withOpacity(0.8),
                  ),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              children: [
                const Row(
                  children: [
                    Expanded(child: _PremiumStatCard(
                      icon: Icons.people_rounded,
                      value: '5',
                      label: 'Assigned Clients',
                      gradient: LinearGradient(
                        colors: [Color(0xFF3B82F6), Color(0xFF60A5FA)],
                      ),
                      iconBgColor: Color(0xFFEFF6FF),
                    )),
                    SizedBox(width: 16),
                    Expanded(child: _PremiumStatCard(
                      icon: Icons.upload_file_rounded,
                      value: '23',
                      label: 'My Uploads',
                      gradient: LinearGradient(
                        colors: [Color(0xFF10B981), Color(0xFF34D399)],
                      ),
                      iconBgColor: Color(0xFFECFDF5),
                    )),
                  ],
                ),
                const SizedBox(height: 24),
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: const BoxDecoration(
                    color: Color(0xFFEFF6FF),
                    borderRadius: BorderRadius.all(Radius.circular(14)),
                    border: Border.fromBorderSide(BorderSide(color: Color(0xFFBFDBFE))),
                  ),
                  child: const Row(
                    children: [
                      Icon(Icons.info_outline_rounded, color: Color(0xFF3B82F6)),
                      SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          'You have access to assigned clients only. Contact your CA admin for more access.',
                          style: TextStyle(
                            fontSize: 14,
                            color: Color(0xFF1E40AF),
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class OwnerDashboard extends StatelessWidget {
  const OwnerDashboard({super.key});

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      child: Column(
        children: [
          Container(
            width: double.infinity,
            padding: const EdgeInsets.fromLTRB(20, 60, 20, 24),
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                colors: [Color(0xFF10B981), Color(0xFF34D399)],
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'My Business',
                  style: TextStyle(
                    fontSize: 28,
                    fontWeight: FontWeight.w800,
                    color: Colors.white,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  'Monitor your DPDP compliance',
                  style: TextStyle(
                    fontSize: 15,
                    color: Colors.white.withOpacity(0.8),
                  ),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Row(
                  children: [
                    Expanded(child: _PremiumStatCard(
                      icon: Icons.folder_copy_rounded,
                      value: '78',
                      label: 'Documents in Vault',
                      gradient: LinearGradient(
                        colors: [Color(0xFF10B981), Color(0xFF34D399)],
                      ),
                      iconBgColor: Color(0xFFECFDF5),
                    )),
                    SizedBox(width: 16),
                    Expanded(child: _PremiumStatCard(
                      icon: Icons.verified_rounded,
                      value: '91%',
                      label: 'Compliance Score',
                      gradient: LinearGradient(
                        colors: [Color(0xFF6366F1), Color(0xFF8B5CF6)],
                      ),
                      iconBgColor: Color(0xFFEEF2FF),
                    )),
                  ],
                ),
                const SizedBox(height: 24),

                // Quick Actions
                const Text(
                  'Quick Actions',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.w700,
                    color: Color(0xFF1E293B),
                  ),
                ),
                const SizedBox(height: 16),
                _PremiumActionCard(
                  icon: Icons.dashboard_customize_rounded,
                  title: 'Access Web Dashboard',
                  subtitle: 'Departments, Staff & Billing',
                  gradient: const LinearGradient(
                    colors: [Color(0xFF0EA5E9), Color(0xFF38BDF8)],
                  ),
                  onTap: () async {
                     final Uri url = Uri.parse('http://10.0.2.2:3001/dashboard');
                     await launchUrl(url, mode: LaunchMode.externalApplication);
                  },
                ),
                const SizedBox(height: 24),
                
                // CA Access Logs Card
                Container(
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(16),
                    boxShadow: [
                      BoxShadow(
                        color: const Color(0xFF1E293B).withOpacity(0.06),
                        blurRadius: 16,
                        offset: const Offset(0, 4),
                      ),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(
                              color: const Color(0xFFFEF3C7),
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: const Icon(
                              Icons.visibility_rounded,
                              color: Color(0xFFD97706),
                              size: 20,
                            ),
                          ),
                          const SizedBox(width: 12),
                          const Text(
                            'CA Access Logs',
                            style: TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w700,
                              color: Color(0xFF1E293B),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      const Text(
                        'See when your CA accessed your data',
                        style: TextStyle(
                          fontSize: 14,
                          color: Color(0xFF64748B),
                        ),
                      ),
                      const SizedBox(height: 16),
                      const _ActivityItem(
                        icon: Icons.visibility_rounded,
                        iconColor: Color(0xFF64748B),
                        title: 'Anil Sharma viewed PAN card',
                        time: '2 hours ago',
                      ),
                      const _ActivityItem(
                        icon: Icons.download_rounded,
                        iconColor: Color(0xFFF59E0B),
                        title: 'Downloaded GST returns',
                        time: '1 day ago',
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

}

class _WebStatCard extends StatelessWidget {
  final IconData icon;
  final String value;
  final String label;
  final Color iconColor;
  final bool isError;

  const _WebStatCard({
    required this.icon,
    required this.value,
    required this.label,
    required this.iconColor,
    this.isError = false,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: (MediaQuery.of(context).size.width - 56) / 2, // 2 column grid
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFFE2E8F0)),
        boxShadow: const [
          BoxShadow(
            color: Color(0x0A000000),
            blurRadius: 4,
            offset: Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: iconColor.withOpacity(0.1),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Icon(icon, color: iconColor, size: 20),
          ),
          const SizedBox(height: 12),
          Text(
            value,
            style: const TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: Color(0xFF1E293B),
            ),
          ),
          Text(
            label,
            style: const TextStyle(
              fontSize: 12,
              color: Color(0xFF64748B),
            ),
          ),
        ],
      ),
    );
  }
}
