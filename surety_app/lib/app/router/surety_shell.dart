import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import 'app_routes.dart';

class SuretyShell extends StatelessWidget {
  const SuretyShell({required this.location, required this.child, super.key});

  final String location;
  final Widget child;

  int get _selectedIndex => switch (location) {
        AppRoutes.inbox => 1,
        AppRoutes.vault => 2,
        AppRoutes.more => 3,
        _ => 0,
      };

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          tooltip: 'Open navigation',
          onPressed: () {},
          icon: const Icon(Icons.menu_rounded),
        ),
        titleSpacing: 4,
        title: const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Surety', style: TextStyle(fontWeight: FontWeight.w700)),
            Text('Your Privacy. Your Control.', style: TextStyle(fontSize: 11)),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Search',
            onPressed: () {},
            icon: const Icon(Icons.search_rounded),
          ),
          IconButton(
            tooltip: 'Notifications',
            onPressed: () {},
            icon: const Icon(Icons.notifications_none_rounded),
          ),
          IconButton(
            tooltip: 'Profile',
            onPressed: () {},
            icon: const CircleAvatar(child: Icon(Icons.person_outline_rounded)),
          ),
        ],
      ),
      body: child,
      floatingActionButtonLocation: FloatingActionButtonLocation.centerDocked,
      floatingActionButton: Semantics(
        button: true,
        label: 'Open quick actions',
        child: FloatingActionButton(
          onPressed: () => _showQuickActions(context),
          child: const Icon(Icons.add_rounded),
        ),
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _selectedIndex,
        onDestinationSelected: (index) {
          final route = switch (index) {
            1 => AppRoutes.inbox,
            2 => AppRoutes.vault,
            3 => AppRoutes.more,
            _ => AppRoutes.home,
          };
          context.go(route);
        },
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.home_outlined),
            selectedIcon: Icon(Icons.home_rounded),
            label: 'Home',
          ),
          NavigationDestination(
            icon: Icon(Icons.inbox_outlined),
            selectedIcon: Icon(Icons.inbox_rounded),
            label: 'Inbox',
          ),
          NavigationDestination(
            icon: Icon(Icons.lock_outline_rounded),
            selectedIcon: Icon(Icons.lock_rounded),
            label: 'Vault',
          ),
          NavigationDestination(
            icon: Icon(Icons.more_horiz_rounded),
            label: 'More',
          ),
        ],
      ),
    );
  }

  Future<void> _showQuickActions(BuildContext context) async {
    await showModalBottomSheet<void>(
      context: context,
      showDragHandle: true,
      builder: (context) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: const [
              _ActionTile(Icons.document_scanner_outlined, 'Scan'),
              _ActionTile(Icons.upload_file_outlined, 'Upload'),
              _ActionTile(Icons.verified_user_outlined, 'Consent'),
              _ActionTile(Icons.share_outlined, 'Share'),
              _ActionTile(Icons.assignment_add, 'Request'),
            ],
          ),
        ),
      ),
    );
  }
}

class _ActionTile extends StatelessWidget {
  const _ActionTile(this.icon, this.label);

  final IconData icon;
  final String label;

  @override
  Widget build(BuildContext context) {
    return ListTile(
      minTileHeight: 48,
      leading: Icon(icon),
      title: Text(label),
      onTap: () => Navigator.of(context).pop(),
    );
  }
}
