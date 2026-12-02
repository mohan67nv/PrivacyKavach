/// Mirrors `packages/platform/invitations/index.ts` (ADR-0025).
library;

class InvitationChannelInfo {
  const InvitationChannelInfo({
    required this.id,
    required this.name,
    required this.requiresContact,
    required this.contactKind,
    required this.maxResends,
  });

  final String id;
  final String name;
  final bool requiresContact;
  final String? contactKind;
  final int maxResends;
}

const List<InvitationChannelInfo> kInvitationChannels = [
  InvitationChannelInfo(
    id: 'email',
    name: 'Email',
    requiresContact: true,
    contactKind: 'email',
    maxResends: 3,
  ),
  InvitationChannelInfo(
    id: 'sms',
    name: 'SMS',
    requiresContact: true,
    contactKind: 'phone',
    maxResends: 2,
  ),
  InvitationChannelInfo(
    id: 'whatsapp',
    name: 'WhatsApp',
    requiresContact: true,
    contactKind: 'phone',
    maxResends: 2,
  ),
  InvitationChannelInfo(
    id: 'qr',
    name: 'QR code',
    requiresContact: false,
    contactKind: null,
    maxResends: 0,
  ),
  InvitationChannelInfo(
    id: 'link',
    name: 'Shareable link',
    requiresContact: false,
    contactKind: null,
    maxResends: 0,
  ),
  InvitationChannelInfo(
    id: 'csv',
    name: 'CSV bulk import',
    requiresContact: true,
    contactKind: 'email',
    maxResends: 1,
  ),
];

/// sent → viewed → accepted | cancelled | expired | revoked
bool canAcceptInvitation(String status) => status == 'sent' || status == 'viewed';

bool canCancelInvitation(String status) => status == 'sent' || status == 'viewed';

bool canResendInvitation(String status) => status == 'sent';

bool isResendAllowed(int resendCount, int maxResends) => resendCount < maxResends;

class WorkspaceInvitation {
  const WorkspaceInvitation({
    required this.invitationId,
    required this.channel,
    required this.status,
    required this.roleName,
    required this.resendCount,
    required this.maxResends,
    required this.expiresAt,
    required this.createdAt,
  });

  factory WorkspaceInvitation.fromJson(Map<String, dynamic> json) {
    final invitationId = json['invitation_id'];
    final channel = json['channel'];
    final status = json['status'];
    final roleName = json['role_name'];
    final resendCount = json['resend_count'];
    final maxResends = json['max_resends'];
    final expiresAt = json['expires_at'];
    final createdAt = json['created_at'];
    if (invitationId is! String ||
        channel is! String ||
        status is! String ||
        roleName is! String ||
        resendCount is! int ||
        maxResends is! int ||
        expiresAt is! String ||
        createdAt is! String) {
      throw const FormatException('Malformed invitation row.');
    }
    return WorkspaceInvitation(
      invitationId: invitationId,
      channel: channel,
      status: status,
      roleName: roleName,
      resendCount: resendCount,
      maxResends: maxResends,
      expiresAt: DateTime.parse(expiresAt),
      createdAt: DateTime.parse(createdAt),
    );
  }

  final String invitationId;
  final String channel;
  final String status;
  final String roleName;
  final int resendCount;
  final int maxResends;
  final DateTime expiresAt;
  final DateTime createdAt;

  bool get isExpired => expiresAt.isBefore(DateTime.now());
}

class CreatedInvitation {
  const CreatedInvitation({
    required this.invitationId,
    required this.token,
    required this.expiresAt,
  });

  factory CreatedInvitation.fromJson(Map<String, dynamic> json) {
    final invitationId = json['invitation_id'];
    final token = json['token'];
    final expiresAt = json['expires_at'];
    if (invitationId is! String || token is! String || expiresAt is! String) {
      throw const FormatException('Malformed create-invitation response.');
    }
    return CreatedInvitation(
      invitationId: invitationId,
      token: token,
      expiresAt: DateTime.parse(expiresAt),
    );
  }

  final String invitationId;
  final String token;
  final DateTime expiresAt;
}

class InvitationPreview {
  const InvitationPreview({
    required this.workspaceName,
    required this.channel,
    required this.status,
    required this.expiresAt,
  });

  factory InvitationPreview.fromJson(Map<String, dynamic> json) {
    final workspaceName = json['workspace_name'];
    final channel = json['channel'];
    final status = json['status'];
    final expiresAt = json['expires_at'];
    if (workspaceName is! String ||
        channel is! String ||
        status is! String ||
        expiresAt is! String) {
      throw const FormatException('Malformed invitation preview.');
    }
    return InvitationPreview(
      workspaceName: workspaceName,
      channel: channel,
      status: status,
      expiresAt: DateTime.parse(expiresAt),
    );
  }

  final String workspaceName;
  final String channel;
  final String status;
  final DateTime expiresAt;
}

class AcceptedInvitation {
  const AcceptedInvitation({
    required this.workspaceId,
    required this.personalVaultId,
    required this.alreadyMember,
  });

  factory AcceptedInvitation.fromJson(Map<String, dynamic> json) {
    final workspaceId = json['workspace_id'];
    if (workspaceId is! String) {
      throw const FormatException('Malformed accept-invitation response.');
    }
    return AcceptedInvitation(
      workspaceId: workspaceId,
      personalVaultId: json['personal_vault_id'] as String?,
      alreadyMember: json['already_member'] == true,
    );
  }

  final String workspaceId;
  final String? personalVaultId;
  final bool alreadyMember;
}
