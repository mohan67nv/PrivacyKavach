'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
    Bell,
    CheckCircle,
    AlertTriangle,
    Clock,
    Shield,
    FileText,
    Users,
    Building2
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { createClient } from '@/lib/supabase/client'

interface Alert {
    id: string
    type: 'security' | 'consent' | 'compliance' | 'anomaly'
    severity: 'critical' | 'high' | 'medium' | 'low'
    title: string
    description: string
    time: string
    resolved: boolean
    source: {
        type: 'client' | 'staff' | 'system'
        name: string
        businessName?: string
    }
    actionRequired?: boolean
    actionHref?: string | null
}

function relativeTime(iso: string): string {
    const diffMs = Date.now() - new Date(iso).getTime()
    const mins = Math.floor(diffMs / 60000)
    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins} min ago`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`
    const days = Math.floor(hours / 24)
    if (days === 1) return 'Yesterday'
    return `${days} days ago`
}

const METRIC_TITLES: Record<string, string> = {
    consent_expiry: 'Rising trend: expired consents',
    retention_overdue: 'Rising trend: retention-overdue records',
    sla_breach: 'Rising trend: overdue rights/grievance requests',
}

export default function AlertsPage() {
    const { colors } = useTheme()
    const router = useRouter()
    const supabase = createClient()
    const [filter, setFilter] = useState('all')
    const [alerts, setAlerts] = useState<Alert[]>([])
    const [loading, setLoading] = useState(true)

    // Only compliance_risk_alerts (Sprint 6) is wired to real data today.
    // This page's Alert type anticipates security/consent/anomaly sources
    // too, but nothing currently populates those -- rather than mix real
    // and fake rows, this only ever shows real ones. See KNOWN_GAPS.md.
    const loadAlerts = async () => {
        setLoading(true)
        const { data } = await supabase
            .from('compliance_risk_alerts')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(50)

        const mapped: Alert[] = (data ?? []).map((row) => {
            const overshootRatio = row.current_value > 0
                ? (row.projected_value - row.current_value) / row.current_value
                : row.projected_value
            const severity: Alert['severity'] = overshootRatio >= 1 ? 'high' : row.status === 'active' ? 'medium' : 'low'

            return {
                id: row.id,
                type: 'compliance',
                severity,
                title: METRIC_TITLES[row.metric] ?? 'Rising compliance risk',
                description: row.message,
                time: relativeTime(row.created_at),
                resolved: row.status !== 'active',
                source: { type: 'system', name: 'Predictive Risk Engine' },
                actionRequired: row.status === 'active',
                actionHref: row.action_href,
            }
        })
        setAlerts(mapped)
        setLoading(false)
    }

    useEffect(() => {
        loadAlerts()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const handleTakeAction = (alert: Alert) => {
        if (alert.actionHref) router.push(alert.actionHref)
    }

    const handleDismiss = async (alertId: string) => {
        setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, resolved: true, actionRequired: false } : a)))
        const { data: userData } = await supabase.auth.getUser()
        await supabase.from('compliance_risk_alerts').update({
            status: 'acknowledged',
            acknowledged_at: new Date().toISOString(),
            acknowledged_by: userData?.user?.id ?? null,
        }).eq('id', alertId)
    }

    const getSeverityStyle = (severity: string) => {
        switch (severity) {
            case 'critical': return { color: colors.error, bg: `${colors.error}15` }
            case 'high': return { color: '#f97316', bg: 'rgba(249,115,22,0.15)' }
            case 'medium': return { color: colors.warning, bg: `${colors.warning}15` }
            case 'low': return { color: colors.success, bg: `${colors.success}15` }
            default: return { color: colors.textMuted, bg: colors.surfaceAlt }
        }
    }

    const getTypeIcon = (type: string) => {
        const icons: Record<string, React.ReactNode> = {
            security: <Shield className="h-4 w-4" />,
            consent: <FileText className="h-4 w-4" />,
            compliance: <CheckCircle className="h-4 w-4" />,
            anomaly: <AlertTriangle className="h-4 w-4" />,
        }
        return icons[type] || <Bell className="h-4 w-4" />
    }

    const getSourceIcon = (type: string) => {
        if (type === 'client') return <Building2 className="h-3 w-3" />
        if (type === 'staff') return <Users className="h-3 w-3" />
        return <Shield className="h-3 w-3" />
    }

    const filteredAlerts = filter === 'all'
        ? alerts
        : filter === 'active'
            ? alerts.filter((a) => !a.resolved)
            : filter === 'action'
                ? alerts.filter((a) => a.actionRequired && !a.resolved)
                : alerts.filter((a) => a.resolved)

    const filterOptions = [
        { id: 'all', label: 'All' },
        { id: 'active', label: 'Active' },
        { id: 'action', label: 'Action Required' },
        { id: 'resolved', label: 'Resolved' },
    ]

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 style={{ color: colors.textPrimary, fontSize: 20, fontWeight: 600 }}>
                        Alerts
                    </h1>
                    <p style={{ color: colors.textSecondary, fontSize: 13, marginTop: 4 }}>
                        {alerts.filter((a) => !a.resolved).length} unresolved • {alerts.filter(a => a.actionRequired && !a.resolved).length} require action
                    </p>
                </div>
                <div className="flex gap-1.5">
                    {filterOptions.map((f) => (
                        <button
                            key={f.id}
                            onClick={() => setFilter(f.id)}
                            style={{
                                backgroundColor: filter === f.id ? `${colors.accent}20` : colors.surfaceAlt,
                                border: `1px solid ${filter === f.id ? colors.accent : colors.border}`,
                                borderRadius: 6,
                                padding: '6px 12px',
                                fontSize: 12,
                                color: filter === f.id ? colors.accent : colors.textSecondary,
                            }}
                            className="hover:opacity-80 transition-opacity"
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Legend */}
            <div 
                style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 6,
                    padding: 12,
                }}
            >
                <p style={{ fontSize: 12, color: colors.textSecondary }}>
                    <strong style={{ color: colors.textPrimary }}>Alert Sources:</strong>{' '}
                    Alerts show the affected client/business, staff member, or system event for clarity.
                </p>
            </div>

            {/* Alerts Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredAlerts.map((alert) => {
                    const sevStyle = getSeverityStyle(alert.severity)
                    
                    return (
                        <div
                            key={alert.id}
                            style={{
                                backgroundColor: colors.surface,
                                border: `1px solid ${sevStyle.color}40`,
                                borderRadius: 8,
                                padding: 14,
                                opacity: alert.resolved ? 0.6 : 1,
                            }}
                        >
                            {/* Header */}
                            <div className="mb-3 flex items-start justify-between">
                                <div 
                                    style={{ 
                                        backgroundColor: sevStyle.bg,
                                        borderRadius: 6,
                                        padding: 8,
                                        color: sevStyle.color,
                                    }}
                                >
                                    {getTypeIcon(alert.type)}
                                </div>
                                <div className="flex items-center gap-2">
                                    <span 
                                        style={{ 
                                            color: sevStyle.color,
                                            fontSize: 10,
                                            fontWeight: 600,
                                            textTransform: 'uppercase',
                                        }}
                                    >
                                        {alert.severity}
                                    </span>
                                    {alert.resolved && (
                                        <CheckCircle style={{ color: colors.success }} className="h-4 w-4" />
                                    )}
                                </div>
                            </div>

                            {/* Title & Description */}
                            <h3 style={{ fontSize: 13, fontWeight: 500, color: colors.textPrimary, marginBottom: 4 }}>
                                {alert.title}
                            </h3>
                            <p style={{ fontSize: 11, color: colors.textSecondary, marginBottom: 12, lineHeight: 1.5 }} className="line-clamp-2">
                                {alert.description}
                            </p>

                            {/* Source Info */}
                            <div 
                                style={{
                                    backgroundColor: colors.surfaceAlt,
                                    borderRadius: 4,
                                    padding: '6px 8px',
                                    marginBottom: 12,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    fontSize: 11,
                                    color: colors.textSecondary,
                                }}
                            >
                                {getSourceIcon(alert.source.type)}
                                <span style={{ fontWeight: 500, color: colors.textPrimary }}>{alert.source.name}</span>
                                {alert.source.businessName && (
                                    <>
                                        <span style={{ color: colors.textMuted }}>•</span>
                                        <span>{alert.source.businessName}</span>
                                    </>
                                )}
                            </div>

                            {/* Footer */}
                            <div 
                                style={{
                                    borderTop: `1px solid ${colors.border}`,
                                    paddingTop: 12,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                }}
                            >
                                <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: colors.textMuted }}>
                                    <Clock className="h-3 w-3" />
                                    {alert.time}
                                </span>
                                <div className="flex gap-1.5">
                                    {!alert.resolved && alert.actionRequired && alert.actionHref && (
                                        <button
                                            onClick={() => handleTakeAction(alert)}
                                            style={{
                                                backgroundColor: colors.accent,
                                                color: colors.accentContrast,
                                                borderRadius: 4,
                                                padding: '4px 8px',
                                                fontSize: 10,
                                                fontWeight: 500,
                                            }}
                                            className="hover:opacity-90 transition-opacity"
                                        >
                                            Take Action
                                        </button>
                                    )}
                                    {!alert.resolved && (
                                        <button
                                            onClick={() => handleDismiss(alert.id)}
                                            style={{
                                                backgroundColor: colors.surfaceAlt,
                                                borderRadius: 4,
                                                padding: '4px 8px',
                                                fontSize: 10,
                                                color: colors.textSecondary,
                                            }}
                                            className="hover:opacity-80 transition-opacity"
                                        >
                                            Dismiss
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            {!loading && filteredAlerts.length === 0 && (
                <div
                    style={{
                        padding: 48,
                        textAlign: 'center',
                        color: colors.textMuted,
                    }}
                >
                    <Bell style={{ margin: '0 auto 16px', opacity: 0.5 }} className="h-12 w-12" />
                    <p>{alerts.length === 0 ? 'No compliance risk alerts right now.' : 'No alerts match your filter'}</p>
                </div>
            )}
            {loading && (
                <div style={{ padding: 48, textAlign: 'center', color: colors.textMuted }}>
                    <p>Loading alerts...</p>
                </div>
            )}
        </div>
    )
}
