# ADR-0037: Mission Control + Activity Center (B3)

**Status:** Accepted  
**Date:** 2026-07-13  
**Sprint:** S2.5  
**Bounded Context:** B3 Dashboard / Widget Engine  

## Context

S1.7 built the widget engine and a 15-widget first-party catalog. S2.5 assembles that into a live dashboard with hero/My Day/role widgets, trend drill-down, a searchable Activity Center, and role-sensitive org status that updates without refresh.

## Decision

### D12 Default — Five canonical widgets

The default dashboard shows five widgets out of the box: Hero Summary (privacy posture at a glance), My Day (today's actions), Recent Activity (event timeline), Quick Actions (fast access), Role Status (org membership/health). Recent Activity and Quick Actions already exist from S1.7; this sprint adds hero_summary, my_day, and role_status to the widget_registry.

### Hero Summary

Aggregates privacy score, grade, trend, document counts, active consents, and pending actions into a single glance widget. Event-driven refresh.

### My Day

8 action types: consent_expiring, document_review, approval_pending, scan_recommended, retention_due, risk_alert, invitation_pending, report_ready. Priority: urgent/normal/low. Personal and workspace-scoped.

### Role Status + Org Health

Shows membership count, recent role changes, pending invitations, and org health status (healthy/attention/warning/critical). Team.read capability required.

### Trend Drill-Down

6 metrics (privacy_score, document_count, consent_coverage, risk_level, scan_volume, storage_usage) × 5 periods (7d/30d/90d/180d/1y). Cached in trend_data_points for fast rendering.

### Activity Center

Full workspace activity feed with 8 categories, 4 severities, full-text search, per-user read/dismiss tracking, and async export (csv/json/pdf).

### Dashboard Modes

Three modes: standard (full layout), compact (condensed), focus (minimal distractions). Per-user, per-workspace.

### Schema (8 tables)

1. `dashboard_configs` — per-user mode + pinned/hidden widgets
2. `activity_entries` — workspace activity feed
3. `activity_read_status` — per-user read tracking
4. `trend_data_points` — cached trend data
5. `org_status_snapshots` — org health snapshots
6. `my_day_actions` — per-user daily actions
7. `activity_exports` — async export jobs
8. `dashboard_widget_state` — per-user widget runtime state

### Privacy (D15)

Dashboard events carry workspace_id + widget_id only. Activity entries carry category + severity, never document content or PII. Trend data carries metric names and numeric values only.

## Consequences

- Five-widget default gives immediate value without configuration
- Activity Center provides audit-level visibility with search/filter/export
- Trend drill-down makes privacy posture changes visible over time
- Org status live-update eliminates stale dashboard syndrome
