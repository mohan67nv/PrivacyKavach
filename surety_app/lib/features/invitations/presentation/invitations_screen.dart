import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/platform/platform_failure.dart';
import '../../../core/theme/surety_tokens.dart';
import '../../../core/widgets/surety_components.dart';
import '../../../core/workspace/workspace_context.dart';
import '../../workspace/data/workspace_models.dart';
import '../../workspace/data/workspace_repository.dart';
import '../data/invitation_models.dart';
import '../data/invitation_repository.dart';

/// S1.3 invitation management (ADR-0025): list, create, resend, cancel — all
/// owner/admin only, gated end-to-end by `list_workspace_invitations`
/// (FR-2 addendum). Actual SMS/email/WhatsApp delivery is an async B5 job
/// this client does not drive; every channel instead surfaces a copyable
/// link/token for the admin to share directly.
class InvitationsScreen extends ConsumerStatefulWidget {
  const InvitationsScreen({super.key});

  @override
  ConsumerState<InvitationsScreen> createState() => _InvitationsScreenState();
}

class _InvitationsScreenState extends ConsumerState<InvitationsScreen> {
  Future<List<WorkspaceInvitation>>? _future;
  String? _loadedWorkspaceId;
  bool _loadedOnce = false;

  String? get _workspaceId =>
      ref.read(activeWorkspaceProvider).value?.workspaceId;

  void _reload() {
    final repository = ref.read(invitationRepositoryProvider);
    final workspaceId = _workspaceId;
    _loadedWorkspaceId = workspaceId;
    _loadedOnce = true;
    if (repository == null || workspaceId == null) {
      setState(() {
        _future = Future.value(const []);
      });
      return;
    }
    final future = repository.listInvitations(workspaceId);
    future.ignore();
    setState(() {
      _future = future;
    });
  }

  Future<void> _resend(String workspaceId, WorkspaceInvitation invitation) =>
      _run(
        () => ref
            .read(invitationRepositoryProvider)!
            .resendInvitation(workspaceId, invitation.invitationId),
      );

  Future<void> _cancel(String workspaceId, WorkspaceInvitation invitation) =>
      _run(
        () => ref
            .read(invitationRepositoryProvider)!
            .cancelInvitation(workspaceId, invitation.invitationId),
      );

  Future<void> _run(Future<void> Function() action) async {
    try {
      await action();
      _reload();
    } on PlatformFailure catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text(error.safeMessage)));
      }
    }
  }

  Future<void> _createInvitation(String workspaceId) async {
    final repository = ref.read(invitationRepositoryProvider);
    final workspaceRepository = ref.read(workspaceRepositoryProvider);
    if (repository == null || workspaceRepository == null) return;
    final roles = await workspaceRepository.listRoles(workspaceId);
    if (!mounted) return;
    final created = await showSuretySheet<CreatedInvitation?>(
      context: context,
      builder: (_) => _CreateInvitationSheet(
        roles: roles,
        onCreate: (channel, contactValue, contactKind, roleId) => repository
            .createInvitation(
              workspaceId: workspaceId,
              channel: channel,
              contactValue: contactValue,
              contactKind: contactKind,
              roleId: roleId,
            ),
      ),
    );
    if (created != null) _reload();
  }

  @override
  Widget build(BuildContext context) {
    final resolvedWorkspaceId =
        ref.watch(activeWorkspaceProvider).value?.workspaceId;
    if (!_loadedOnce || resolvedWorkspaceId != _loadedWorkspaceId) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) _reload();
      });
    }

    return Scaffold(
      appBar: AppBar(title: const Text('Invitations')),
      floatingActionButton: resolvedWorkspaceId == null
          ? null
          : FloatingActionButton(
              onPressed: () => _createInvitation(resolvedWorkspaceId),
              child: const Icon(Icons.person_add_alt_rounded),
            ),
      body: FutureBuilder<List<WorkspaceInvitation>>(
        future: _future,
        builder: (context, snapshot) {
          if (snapshot.connectionState != ConnectionState.done) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            final error = snapshot.error;
            final denied =
                error is PlatformFailure &&
                error.kind == PlatformFailureKind.unauthorized;
            return SuretyStateView(
              kind: denied ? SuretyStateKind.denied : SuretyStateKind.error,
              title: denied ? 'Admins only' : 'Could not load invitations',
              message: error is PlatformFailure
                  ? error.safeMessage
                  : 'Please try again.',
              actionLabel: denied ? null : 'Retry',
              onAction: denied ? null : _reload,
            );
          }
          final invitations = snapshot.data ?? const [];
          if (invitations.isEmpty) {
            return const SuretyStateView(
              kind: SuretyStateKind.empty,
              title: 'No invitations yet',
              message: 'Invite someone to this workspace with the + button.',
            );
          }
          return ListView(
            padding: const EdgeInsets.all(SuretySpacing.md),
            children: [
              for (final invitation in invitations)
                Padding(
                  padding: const EdgeInsets.only(bottom: SuretySpacing.sm),
                  child: _InvitationTile(
                    invitation: invitation,
                    onResend: canResendInvitation(invitation.status) &&
                            isResendAllowed(
                              invitation.resendCount,
                              invitation.maxResends,
                            )
                        ? () => _resend(resolvedWorkspaceId!, invitation)
                        : null,
                    onCancel: canCancelInvitation(invitation.status)
                        ? () => _cancel(resolvedWorkspaceId!, invitation)
                        : null,
                  ),
                ),
            ],
          );
        },
      ),
    );
  }
}

class _InvitationTile extends StatelessWidget {
  const _InvitationTile({
    required this.invitation,
    required this.onResend,
    required this.onCancel,
  });

  final WorkspaceInvitation invitation;
  final VoidCallback? onResend;
  final VoidCallback? onCancel;

  @override
  Widget build(BuildContext context) {
    final channelName = kInvitationChannels
        .where((c) => c.id == invitation.channel)
        .firstOrNull
        ?.name ??
        invitation.channel;
    return SuretyCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  '$channelName · ${invitation.roleName}',
                  style: Theme.of(context).textTheme.titleMedium,
                ),
              ),
              SuretyChip(label: invitation.status),
            ],
          ),
          const SizedBox(height: SuretySpacing.xxs),
          Text(
            invitation.isExpired && canAcceptInvitation(invitation.status)
                ? 'Expired'
                : 'Expires ${invitation.expiresAt.toLocal()}'.split('.').first,
          ),
          if (onResend != null || onCancel != null) ...[
            const SizedBox(height: SuretySpacing.sm),
            Row(
              children: [
                if (onResend != null)
                  TextButton(onPressed: onResend, child: const Text('Resend')),
                if (onCancel != null)
                  TextButton(onPressed: onCancel, child: const Text('Cancel')),
              ],
            ),
          ],
        ],
      ),
    );
  }
}

class _CreateInvitationSheet extends StatefulWidget {
  const _CreateInvitationSheet({required this.roles, required this.onCreate});

  final List<WorkspaceRole> roles;
  final Future<CreatedInvitation> Function(
    String channel,
    String? contactValue,
    String? contactKind,
    String? roleId,
  )
  onCreate;

  @override
  State<_CreateInvitationSheet> createState() => _CreateInvitationSheetState();
}

class _CreateInvitationSheetState extends State<_CreateInvitationSheet> {
  String _channel = kInvitationChannels.first.id;
  String? _roleId;
  final _contact = TextEditingController();
  var _loading = false;
  String? _error;
  CreatedInvitation? _created;

  @override
  void dispose() {
    _contact.dispose();
    super.dispose();
  }

  InvitationChannelInfo get _channelInfo =>
      kInvitationChannels.firstWhere((c) => c.id == _channel);

  Future<void> _submit() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final result = await widget.onCreate(
        _channel,
        _channelInfo.requiresContact ? _contact.text.trim() : null,
        _channelInfo.contactKind,
        _roleId,
      );
      if (mounted) setState(() => _created = result);
    } on PlatformFailure catch (error) {
      if (mounted) setState(() => _error = error.safeMessage);
    } on Object {
      if (mounted) {
        setState(() => _error = 'The invitation could not be created.');
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final created = _created;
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
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: created != null
              ? [
                  Text(
                    'Invitation ready',
                    style: Theme.of(context).textTheme.titleLarge,
                  ),
                  const SizedBox(height: SuretySpacing.sm),
                  const Text(
                    'Share this code with the invitee. It expires soon.',
                  ),
                  const SizedBox(height: SuretySpacing.sm),
                  SelectableText(
                    created.token,
                    style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                      fontFeatures: const [FontFeature.tabularFigures()],
                    ),
                  ),
                  const SizedBox(height: SuretySpacing.md),
                  SuretyButton(
                    label: 'Copy code',
                    icon: Icons.copy_rounded,
                    onPressed: () {
                      Clipboard.setData(ClipboardData(text: created.token));
                      Navigator.of(context).pop(created);
                    },
                  ),
                ]
              : [
                  Text(
                    'Invite to workspace',
                    style: Theme.of(context).textTheme.titleLarge,
                  ),
                  const SizedBox(height: SuretySpacing.md),
                  DropdownButtonFormField<String>(
                    initialValue: _channel,
                    decoration: const InputDecoration(labelText: 'Channel'),
                    items: [
                      for (final channel in kInvitationChannels)
                        DropdownMenuItem(
                          value: channel.id,
                          child: Text(channel.name),
                        ),
                    ],
                    onChanged: (value) =>
                        setState(() => _channel = value ?? _channel),
                  ),
                  if (_channelInfo.requiresContact) ...[
                    const SizedBox(height: SuretySpacing.sm),
                    TextField(
                      controller: _contact,
                      decoration: InputDecoration(
                        labelText: _channelInfo.contactKind == 'email'
                            ? 'Email address'
                            : 'Phone number',
                      ),
                    ),
                  ],
                  if (widget.roles.isNotEmpty) ...[
                    const SizedBox(height: SuretySpacing.sm),
                    DropdownButtonFormField<String>(
                      initialValue: _roleId,
                      decoration: const InputDecoration(
                        labelText: 'Role (defaults to member)',
                      ),
                      items: [
                        for (final role in widget.roles)
                          DropdownMenuItem(
                            value: role.id,
                            child: Text(role.name),
                          ),
                      ],
                      onChanged: (value) => setState(() => _roleId = value),
                    ),
                  ],
                  if (_error case final message?) ...[
                    const SizedBox(height: SuretySpacing.xs),
                    Text(
                      message,
                      style: TextStyle(
                        color: Theme.of(context).colorScheme.error,
                      ),
                    ),
                  ],
                  const SizedBox(height: SuretySpacing.md),
                  SuretyButton(
                    label: 'Create invitation',
                    loading: _loading,
                    onPressed: _submit,
                  ),
                ],
        ),
      ),
    );
  }
}

extension _FirstOrNull<T> on Iterable<T> {
  T? get firstOrNull => isEmpty ? null : first;
}
