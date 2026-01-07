'use client'

import { useState } from 'react'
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
}

export default function AlertsPage() {
    const { colors } = useTheme()
    const [filter, setFilter] = useState('all')

    const alerts: Alert[] = [
        {
            id: '1',
            type: 'security',
            severity: 'critical',
            title: 'Screenshot attempt blocked',
            description: 'An attempt to capture screen content was detected and blocked on the registered device.',
            time: '2 min ago',
            resolved: false,
            source: { type: 'staff', name: 'Amit Kumar', businessName: 'Your Business' },
            actionRequired: true,
        },
        {
            id: '2',
            type: 'consent',
            severity: 'high',
            title: 'Consent declined',
            description: 'Customer has declined consent for data processing. Document must be deleted within 72 hours.',
            time: '30 min ago',
            resolved: false,
            source: { type: 'client', name: 'Rajesh Sharma', businessName: 'Sharma Electronics' },
            actionRequired: true,
        },
        {
            id: '3',
            type: 'consent',
            severity: 'medium',
            title: '12 pending consent requests',
            description: 'Customer consents awaiting response for more than 24 hours. Consider sending a reminder.',
            time: '1 hour ago',
            resolved: false,
            source: { type: 'client', name: 'Multiple Customers', businessName: 'Patel Steel Works' },
            actionRequired: true,
        },
        {
            id: '4',
            type: 'compliance',
            severity: 'low',
            title: 'Monthly ROPA report ready',
            description: 'Your Record of Processing Activities report is ready for download and review.',
            time: '5 hours ago',
            resolved: true,
            source: { type: 'system', name: 'System' },
        },
        {
            id: '5',
            type: 'anomaly',
            severity: 'high',
            title: 'Unusual access pattern',
            description: 'Multiple login attempts from different locations detected. Verify if this was authorized.',
            time: 'Yesterday',
            resolved: true,
            source: { type: 'staff', name: 'Priya Patel', businessName: 'Your Business' },
        },
        {
            id: '6',
            type: 'consent',
            severity: 'medium',
            title: 'Erasure request received',
            description: 'A data subject has requested complete erasure of their data under DPDP Act Section 11.',
            time: 'Yesterday',
            resolved: false,
            source: { type: 'client', name: 'Vinay Gupta', businessName: 'Gupta Healthcare' },
            actionRequired: true,
        },
    ]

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
                                    {!alert.resolved && alert.actionRequired && (
                                        <button
                                            style={{
                                                backgroundColor: colors.accent,
                                                color: '#fff',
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

            {filteredAlerts.length === 0 && (
                <div 
                    style={{ 
                        padding: 48,
                        textAlign: 'center',
                        color: colors.textMuted,
                    }}
                >
                    <Bell style={{ margin: '0 auto 16px', opacity: 0.5 }} className="h-12 w-12" />
                    <p>No alerts match your filter</p>
                </div>
            )}
        </div>
    )
}
