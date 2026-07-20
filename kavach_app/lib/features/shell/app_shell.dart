import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:connectivity_plus/connectivity_plus.dart';
import '../dashboard/providers/dashboard_controller.dart';
import '../dashboard/screens/dashboard_router.dart';
import '../dashboard/screens/home_screen.dart';
import '../vault/screens/vault_overview_screen.dart';
import '../settings/screens/settings_screen.dart';
import 'package:receive_sharing_intent/receive_sharing_intent.dart';
import '../nudge/nudge_notification_handler.dart';
import 'dart:async';
import '../../core/theme/app_theme.dart';
import '../../core/services/document_scanner_service.dart';
import '../../core/services/authenticator_service.dart';
import '../../core/services/background_upload_retry.dart';

/// Main app shell with PhonePe-style bottom navigation
class AppShell extends ConsumerStatefulWidget {
  const AppShell({super.key});

  @override
  ConsumerState<AppShell> createState() => _AppShellState();
}

class _AppShellState extends ConsumerState<AppShell> {
  // Removed local _currentIndex
  late StreamSubscription _intentDataStreamSubscription;
  StreamSubscription<ConnectivityResult>? _connectivitySubscription;
  bool _wasOffline = false;

  @override
  void initState() {
    super.initState();
    _initSharingIntent();
    _initConnectivityRetry();

    WidgetsBinding.instance.addPostFrameCallback((_) {
      NudgeNotificationHandler.checkInitialRoute(context);
      ref.read(authenticatorServiceProvider).initialize();
    });
  }

  /// "App open" half of the offline queue's retry story (the periodic
  /// WorkManager task in main.dart is the "app closed" half). Previously
  /// connectivity_plus was a declared-but-unused dependency and nothing
  /// in the app ever reacted to connectivity being restored -- a queued
  /// upload only retried if a screen happened to call
  /// VaultService.retryQueuedUploads() itself on its own initState (e.g.
  /// reopening guided discovery), not from a real connectivity signal.
  void _initConnectivityRetry() {
    _connectivitySubscription = Connectivity().onConnectivityChanged.listen((result) {
      final isOffline = result == ConnectivityResult.none;
      if (_wasOffline && !isOffline) {
        debugPrint('AppShell: connectivity restored, retrying queued uploads');
        retryAllQueuedUploads();
      }
      _wasOffline = isOffline;
    });
  }

  void _initSharingIntent() {
    // For sharing images coming from outside the app while the app is in the memory
    _intentDataStreamSubscription = ReceiveSharingIntent.instance.getMediaStream().listen((List<SharedMediaFile> value) {
      if (value.isNotEmpty && mounted) {
        context.push('/share_receiver', extra: value);
      }
    }, onError: (err) {
      debugPrint("getMediaStream error: \$err");
    });

    // For sharing images coming from outside the app while the app is closed
    ReceiveSharingIntent.instance.getInitialMedia().then((List<SharedMediaFile> value) {
      if (value.isNotEmpty && mounted) {
        context.push('/share_receiver', extra: value);
        ReceiveSharingIntent.instance.reset();
      }
    });
  }

  @override
  void dispose() {
    _intentDataStreamSubscription.cancel();
    _connectivitySubscription?.cancel();
    super.dispose();
  }

  final List<Widget> _pages = [
    const HomeScreen(),      // 0: Home (Privacy Status)
    const VaultOverviewScreen(),     // 1: Vault
    const SizedBox(),        // 2: Scanner (Placeholder)
    const DashboardRouter(), // 3: Dashboard (Business/Web Mirror)
    const SettingsScreen(),  // 4: Profile (Merged)
  ];

  @override
  Widget build(BuildContext context) {
    // Watch shared index state
    final currentIndex = ref.watch(dashboardTabProvider);

    // Ensure the shell uses the AppTheme
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor(context),
      body: IndexedStack(
        index: currentIndex,
        children: _pages,
      ),
      bottomNavigationBar: _PhonePeBottomNav(
        currentIndex: currentIndex,
        onTap: _handleNavTap,
      ),
    );
  }

  void _handleNavTap(int index) async {
    if (index == 2) {
      // Scanner Button Tapped
      final scanner = ref.read(documentScannerProvider);
      final result = await scanner.scanDocument();
      
      if (result != null && result.pdf != null) {
         if (mounted) {
            context.push('/scanner/result', extra: result.pdf!.uri);
         }
      } else if (result != null && result.images != null && result.images!.isNotEmpty) {
         if (mounted) {
            context.push('/scanner/result', extra: result.images!.first);
         }
      }
      return;
    }

    // Update shared state
    ref.read(dashboardTabProvider.notifier).state = index;
  }
}

/// PhonePe Inspired Bottom Navigation
/// Layout: Home | Vault | [Scanner] | Dashboard | Account
class _PhonePeBottomNav extends StatelessWidget {
  final int currentIndex;
  final Function(int) onTap;

  const _PhonePeBottomNav({
    required this.currentIndex,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppTheme.surfaceColor(context),
        border: Border(top: BorderSide(color: AppTheme.borderColor(context))),
        boxShadow: AppTheme.shadowMd,
      ),
      child: SafeArea(
        child: SizedBox(
          height: 60,
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              _NavItem(
                icon: Icons.home_rounded,
                label: 'Home',
                isActive: currentIndex == 0,
                onTap: () => onTap(0),
              ),
              _NavItem(
                icon: Icons.lock_outline_rounded,
                label: 'Vault',
                isActive: currentIndex == 1,
                onTap: () => onTap(1),
              ),
              // Center Scanner Button (PhonePe Style)
              _ScannerButton(onTap: () => onTap(2)),
              
              _NavItem(
                icon: Icons.dashboard_outlined,
                label: 'Dashboard',
                isActive: currentIndex == 3,
                onTap: () => onTap(3),
              ),
              _NavItem(
                icon: Icons.person_outline_rounded,
                label: 'Profile',
                isActive: currentIndex == 4,
                onTap: () => onTap(4),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _NavItem extends StatelessWidget {
  final IconData icon;
  final String label;
  final bool isActive;
  final VoidCallback onTap;

  const _NavItem({
    required this.icon,
    required this.label,
    required this.isActive,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: InkWell(
        onTap: onTap,
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              icon,
              color: isActive ? AppTheme.accent : AppTheme.secondaryTextColor(context),
              size: 24,
            ),
            const SizedBox(height: 4),
            Text(
              label,
              style: TextStyle(
                fontSize: 10,
                fontWeight: isActive ? FontWeight.w600 : FontWeight.w500,
                color: isActive ? AppTheme.accent : AppTheme.secondaryTextColor(context),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ScannerButton extends StatelessWidget {
  final VoidCallback onTap;

  const _ScannerButton({required this.onTap});

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: 50,
        height: 50,
        margin: const EdgeInsets.only(bottom: 4),
        decoration: BoxDecoration(
          color: AppTheme.accent,
          shape: BoxShape.circle,
          boxShadow: [
            BoxShadow(
              color: AppTheme.accent.withValues(alpha: 0.4),
              blurRadius: 10,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: const Icon(
          Icons.qr_code_scanner_rounded,
          color: Colors.white,
          size: 28,
        ),
      ),
    );
  }
}
