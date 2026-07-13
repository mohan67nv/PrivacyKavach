# ADR-0038: Inbox, Client Messaging + Notifications (B5)

**Status:** Accepted  
**Date:** 2026-07-13  
**Sprint:** S2.6  
**Bounded Context:** B5 Notifications / Channel Adapters  

## Context

Users need a unified workflow center for communication, approvals, and alerts. The inbox consolidates activity, requests, approvals, AI alerts, organizations, clients, and messages into 7 tabs. Messaging is workspace-scoped and supports threads, assignment, mentions, labels, search, and bulk actions. Notifications route through 5 channels with fallback and digest preferences.

## Decision

### Unified Inbox (7 tabs)

Activity, Requests, Approvals, AI Alerts, Organizations, Clients, Messages. Each tab surfaces relevant content filtered by type.

### Workspace-scoped Messaging

Messages are workspace-scoped — no cross-workspace communication. 7 message types: direct, request_response, approval_request, system_alert, ai_recommendation, document_share, consent_request. Threading groups related messages. Assignment routes messages to responsible team members. @mentions notify referenced users. 5 default system labels (important, follow_up, waiting, delegated, completed). 8 bulk actions (mark_read/unread, archive/unarchive, label/unlabel, assign, delete).

### Approval Workflow

6 approval types: document_share, consent_request, role_change, data_export, account_deletion, bulk_operation. 5 statuses: pending → approved/rejected/expired/cancelled. Approvals require an explicit decision; expiry is time-gated.

### Multi-channel Notifications

5 channels: in_app, push, email, SMS, WhatsApp. Priority-based routing (low/normal/high/critical). Fallback channel when primary fails. Per-user per-category preferences with digest frequency (immediate/hourly/daily/weekly/off) and quiet hours.

### Schema (8 tables)

1. `message_threads` — thread grouping with participant tracking
2. `inbox_messages` — workspace-scoped messages with assignment/priority
3. `message_labels` — custom labels per workspace (5 system labels seeded)
4. `message_label_assignments` — label ↔ message many-to-many
5. `message_mentions` — @mentions per message
6. `approval_requests` — approval workflow with expiry
7. `notifications` — multi-channel entries with fallback tracking
8. `notification_preferences` — per-user routing/digest/quiet hours

### Privacy (D15)

Inbox events carry workspace_id + message_id only. Notification events carry channel + priority, never message content. Approval events carry type + status only.

## Consequences

- Single inbox replaces scattered notification surfaces
- Workspace-scoped messaging prevents cross-workspace information leakage
- Multi-channel routing with fallback ensures delivery
- Digest preferences prevent notification fatigue
