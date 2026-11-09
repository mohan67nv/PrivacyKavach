// =============================================================================
// Platform · Invitations (ADR-0025) — B2 invitation flows + B5 channel adapter.
//
// FROZEN BOUNDARY (PFA §B2): B2 Organization Lifecycle owns Invitations.
// INVARIANT INV-3: membership existence is NEVER revealed across workspaces.
// The invitation links by VERIFIED CONTACT HASH (S1.1), preserving isolation.
//
// D6: ONE identity, MANY workspaces.
// =============================================================================

export type InvitationStatus =
  | "sent"
  | "viewed"
  | "accepted"
  | "cancelled"
  | "expired"
  | "revoked";

export type ChannelId =
  | "email"
  | "sms"
  | "whatsapp"
  | "qr"
  | "link"
  | "csv";

export type ContactKind = "email" | "phone";

export interface InvitationChannel {
  id: ChannelId;
  name: string;
  requiresContact: boolean;
  contactKind: ContactKind | null;
  maxResends: number;
}

export const INVITATION_CHANNELS: readonly InvitationChannel[] = [
  { id: "email", name: "Email", requiresContact: true, contactKind: "email", maxResends: 3 },
  { id: "sms", name: "SMS", requiresContact: true, contactKind: "phone", maxResends: 2 },
  { id: "whatsapp", name: "WhatsApp", requiresContact: true, contactKind: "phone", maxResends: 2 },
  { id: "qr", name: "QR Code", requiresContact: false, contactKind: null, maxResends: 0 },
  { id: "link", name: "Shareable Link", requiresContact: false, contactKind: null, maxResends: 0 },
  { id: "csv", name: "CSV Bulk Import", requiresContact: true, contactKind: "email", maxResends: 1 },
] as const;

/**
 * STATE MACHINE: sent → viewed → accepted | cancelled | expired | revoked
 * Only 'sent' and 'viewed' are terminal-eligible for accept.
 */
export const INVITATION_STATE_MACHINE: Record<InvitationStatus, InvitationStatus[]> = {
  sent: ["viewed", "accepted", "cancelled", "expired"],
  viewed: ["accepted", "cancelled", "expired"],
  accepted: ["revoked"],
  cancelled: [],
  expired: [],
  revoked: [],
};

export function canAccept(status: InvitationStatus): boolean {
  return status === "sent" || status === "viewed";
}

export function canCancel(status: InvitationStatus): boolean {
  return status === "sent" || status === "viewed";
}

export function canResend(status: InvitationStatus): boolean {
  return status === "sent";
}

export function isResendAllowed(
  channel: ChannelId,
  currentResendCount: number
): boolean {
  const ch = INVITATION_CHANNELS.find((c) => c.id === channel);
  if (!ch) return false;
  return currentResendCount < ch.maxResends;
}

export function requiresContact(channel: ChannelId): boolean {
  const ch = INVITATION_CHANNELS.find((c) => c.id === channel);
  return ch?.requiresContact ?? false;
}

export const DEFAULT_EXPIRY_DAYS = 7;

export const INVITATION_RPC = {
  create: "create_invitation",
  accept: "accept_invitation",
  view: "view_invitation",
  resend: "resend_invitation",
  cancel: "cancel_invitation",
  expireStale: "expire_stale_invitations",
  // FR-2 addendum (20260866000000): the roster-read RPC S1.3 shipped
  // without. Owner/admin only — same rule as administration's listMembers.
  list: "list_workspace_invitations",
} as const;
