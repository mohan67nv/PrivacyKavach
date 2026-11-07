import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/backend/supabase_providers.dart';
import '../../../core/platform/platform_failure.dart';
import '../../../core/theme/surety_tokens.dart';
import '../../../core/widgets/surety_components.dart';
import '../../../core/workspace/workspace_context.dart';
import '../data/workspace_models.dart';
import '../data/workspace_repository.dart';

/// S1.2 member management: roster + role changes + suspend/reactivate/remove,
/// gated end-to-end by `list_workspace_members` (owner/admin only). Role and
/// group *template* CRUD (creating new custom roles/groups) are not built in
/// this tranche — see `KNOWN_GAPS.md`.
class MembersScreen extends ConsumerStatefulWidget {
  const MembersScreen({super.key});

  @override
  ConsumerState<MembersScreen> createState() => _MembersScreenState();
}

class _MembersScreenState extends ConsumerState<MembersScreen> {
  Future<List<WorkspaceMember>>? _membersFuture;
  List<WorkspaceRole> _roles = const [];
  String? _loadedWorkspaceId;
  bool _loadedOnce = false;

  String? get _workspaceId =>
      ref.read(activeWorkspaceProvider).value?.workspaceId;

  void _reload() {
    final repository = ref.read(workspaceRepositoryProvider);
    final workspaceId = _workspaceId;
    _loadedWorkspaceId = workspaceId;
    _loadedOnce = true;
    if (repository == null || workspaceId == null) {
      setState(() {
        _membersFuture = Future.value(const []);
      });
      return;
    }
    // FutureBuilder attaches its own listener on the NEXT build, one frame
    // after this Future is created — if the repository rejects synchronously
    // (before its first await), that gap is enough for the zone to flag it
    // as an unhandled error before FutureBuilder ever sees it. `.ignore()`
    // tells the zone this future's error is deliberately handled elsewhere
    // (by FutureBuilder) without altering what FutureBuilder observes.
    final future = repository.listMembers(workspaceId);
    future.ignore();
    setState(() {
      _membersFuture = future;
    });
    repository
        .listRoles(workspaceId)
        .then((roles) {
          if (mounted) setState(() => _roles = roles);
        })
        .ignore();
  }

  String? get _myUserId => ref.read(supabaseClientProvider)?.auth.currentUser?.id;

  Future<void> _openActions(
    WorkspaceMember member,
    List<WorkspaceMember> allMembers,
  ) async {
    final workspaceId = _workspaceId;
    if (workspaceId == null) return;
    final myRole = _myEffectiveRole(allMembers);
    final ownerCount = allMembers
        .where((m) => highestRole(m.roleNames) == 'owner')
        .length;
    final targetIsSoleOwner =
        highestRole(member.roleNames) == 'owner' && isLastOwner(ownerCount);

    await showSuretySheet<void>(
      context: context,
      builder: (sheetContext) => _MemberActionsSheet(
        member: member,
        roles: _roles,
        myRole: myRole,
        targetIsSoleOwner: targetIsSoleOwner,
        onChangeRole: (role) => _changeRole(workspaceId, member, role),
        onSuspend: () => _suspend(workspaceId, member),
        onReactivate: () => _reactivate(workspaceId, member),
        onRemove: () => _remove(workspaceId, member),
      ),
    );
  }

  String? _myEffectiveRole(List<WorkspaceMember> members) {
    final id = _myUserId;
    if (id == null) return null;
    final mine = members.where((m) => m.userId == id).toList();
    if (mine.isEmpty) return null;
    return highestRole(mine.first.roleNames);
  }

  Future<void> _run(Future<void> Function() action) async {
    final repository = ref.read(workspaceRepositoryProvider);
    if (repository == null) return;
    try {
      await action();
      if (mounted) Navigator.of(context).maybePop();
      _reload();
    } on PlatformFailure catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text(error.safeMessage)));
      }
    }
  }

  Future<void> _changeRole(
    String workspaceId,
    WorkspaceMember member,
    WorkspaceRole role,
  ) => _run(() async {
    final repository = ref.read(workspaceRepositoryProvider)!;
    for (final current in member.roleNames.where(kRoleHierarchy.contains)) {
      final currentRole = _roles.where((r) => r.name == current).firstOrNull;
      if (currentRole != null && currentRole.id != role.id) {
        await repository.revokeRole(workspaceId, member.userId, currentRole.id);
      }
    }
    await repository.assignRole(workspaceId, member.userId, role.id);
  });

  Future<void> _suspend(String workspaceId, WorkspaceMember member) => _run(
    () => ref
        .read(workspaceRepositoryProvider)!
        .suspendMember(workspaceId, member.userId),
  );

  Future<void> _reactivate(String workspaceId, WorkspaceMember member) => _run(
    () => ref
        .read(workspaceRepositoryProvider)!
        .reactivateMember(workspaceId, member.userId),
  );

  Future<void> _remove(String workspaceId, WorkspaceMember member) => _run(
    () => ref
        .read(workspaceRepositoryProvider)!
        .removeMember(workspaceId, member.userId),
  );

  @override
  Widget build(BuildContext context) {
    // The active workspace resolves asynchronously (secure/shared-prefs
    // read); reload once it settles, and again if it changes.
    final resolvedWorkspaceId =
        ref.watch(activeWorkspaceProvider).value?.workspaceId;
    if (!_loadedOnce || resolvedWorkspaceId != _loadedWorkspaceId) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) _reload();
      });
    }
    return Scaffold(
      appBar: AppBar(title: const Text('Members')),
      body: FutureBuilder<List<WorkspaceMember>>(
        future: _membersFuture,
        builder: (context, snapshot) {
          if (snapshot.connectionState != ConnectionState.done) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            final error = snapshot.error;
            final denied = error is PlatformFailure &&
                error.kind == PlatformFailureKind.unauthorized;
            return SuretyStateView(
              kind: denied ? SuretyStateKind.denied : SuretyStateKind.error,
              title: denied ? 'Admins only' : 'Could not load members',
              message: error is PlatformFailure
                  ? error.safeMessage
                  : 'Please try again.',
              actionLabel: denied ? null : 'Retry',
              onAction: denied ? null : _reload,
            );
          }
          final members = snapshot.data ?? const [];
          if (members.isEmpty) {
            return const SuretyStateView(
              kind: SuretyStateKind.empty,
              title: 'No members yet',
              message: 'Invite people to this workspace to see them here.',
            );
          }
          return ListView(
            padding: const EdgeInsets.all(SuretySpacing.md),
            children: [
              for (final member in members)
                Padding(
                  padding: const EdgeInsets.only(bottom: SuretySpacing.sm),
                  child: _MemberTile(
                    member: member,
                    onTap: () => _openActions(member, members),
                  ),
                ),
            ],
          );
        },
      ),
    );
  }
}

class _MemberTile extends StatelessWidget {
  const _MemberTile({required this.member, required this.onTap});

  final WorkspaceMember member;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(SuretyRadii.card),
      child: SuretyCard(
        child: Row(
          children: [
            CircleAvatar(child: Text(member.nameLabel.substring(0, 1))),
            const SizedBox(width: SuretySpacing.sm),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    member.nameLabel,
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: SuretySpacing.xxs),
                  Text(member.roleLabel),
                  if (member.status != 'active') ...[
                    const SizedBox(height: SuretySpacing.xxs),
                    SuretyChip(label: member.status),
                  ],
                ],
              ),
            ),
            const Icon(Icons.chevron_right_rounded),
          ],
        ),
      ),
    );
  }
}

class _MemberActionsSheet extends StatelessWidget {
  const _MemberActionsSheet({
    required this.member,
    required this.roles,
    required this.myRole,
    required this.targetIsSoleOwner,
    required this.onChangeRole,
    required this.onSuspend,
    required this.onReactivate,
    required this.onRemove,
  });

  final WorkspaceMember member;
  final List<WorkspaceRole> roles;
  final String? myRole;
  final bool targetIsSoleOwner;
  final ValueChanged<WorkspaceRole> onChangeRole;
  final VoidCallback onSuspend;
  final VoidCallback onReactivate;
  final VoidCallback onRemove;

  @override
  Widget build(BuildContext context) {
    final systemRoles = roles.where((r) => r.isSystem).toList()
      ..sort((a, b) => roleLevel(a.name).compareTo(roleLevel(b.name)));
    final currentRole = highestRole(member.roleNames);
    final actorRole = myRole;
    final canManage = actorRole != null && isAdminRole(actorRole);

    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(
          SuretySpacing.lg,
          SuretySpacing.sm,
          SuretySpacing.lg,
          SuretySpacing.xl,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(member.nameLabel, style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: SuretySpacing.md),
            Text('Role', style: Theme.of(context).textTheme.labelLarge),
            for (final role in systemRoles)
              ListTile(
                leading: Icon(
                  role.name == currentRole
                      ? Icons.radio_button_checked_rounded
                      : Icons.radio_button_unchecked_rounded,
                ),
                title: Text(role.name),
                // canManage already established actorRole != null.
                enabled: canManage && canAssignRole(actorRole, role.name),
                onTap: role.name == currentRole
                    ? null
                    : () => onChangeRole(role),
              ),
            const Divider(),
            ListTile(
              leading: Icon(
                member.status == 'suspended'
                    ? Icons.play_circle_outline_rounded
                    : Icons.pause_circle_outline_rounded,
              ),
              title: Text(
                member.status == 'suspended'
                    ? 'Reactivate member'
                    : 'Suspend member',
              ),
              enabled: canManage && !targetIsSoleOwner,
              onTap: member.status == 'suspended' ? onReactivate : onSuspend,
            ),
            ListTile(
              leading: const Icon(Icons.person_remove_outlined),
              title: const Text('Remove from workspace'),
              enabled: canManage && !targetIsSoleOwner,
              onTap: () => _confirmRemove(context),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _confirmRemove(BuildContext context) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Remove this member?'),
        content: Text(
          '${member.nameLabel} will lose access to this workspace immediately.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(false),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () => Navigator.of(context).pop(true),
            child: const Text('Remove'),
          ),
        ],
      ),
    );
    if (confirmed == true) onRemove();
  }
}

extension _FirstOrNull<T> on Iterable<T> {
  T? get firstOrNull => isEmpty ? null : first;
}
