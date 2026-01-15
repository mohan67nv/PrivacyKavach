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
    Building2,
    X,
    Send
} from 'lucide-react'

// Alert with owner context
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

    const getSeverityColor = (severity: string) => {
        const colors: Record<string, string> = {
            critical: 'border-red-500/50 bg-red-500/10',
            high: 'border-orange-500/50 bg-orange-500/10',
            medium: 'border-amber-500/50 bg-amber-500/10',
            low: 'border-emerald-500/50 bg-emerald-500/10',
        }
        return colors[severity] || colors.medium
    }

    const getSeverityTextColor = (severity: string) => {
        const colors: Record<string, string> = {
            critical: 'text-red-400',
            high: 'text-orange-400',
            medium: 'text-amber-400',
            low: 'text-emerald-400',
        }
        return colors[severity] || colors.medium
    }

    const getTypeIcon = (type: string) => {
        const icons: Record<string, React.ReactNode> = {
            security: <Shield className="h-5 w-5" />,
            consent: <FileText className="h-5 w-5" />,
            compliance: <CheckCircle className="h-5 w-5" />,
            anomaly: <AlertTriangle className="h-5 w-5" />,
        }
        return icons[type] || <Bell className="h-5 w-5" />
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

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Alerts</h1>
                    <p className="mt-1 text-gray-400">
                        {alerts.filter((a) => !a.resolved).length} unresolved • {alerts.filter(a => a.actionRequired && !a.resolved).length} require action
                    </p>
                </div>
                <div className="flex gap-2">
                    {[
                        { id: 'all', label: 'All' },
                        { id: 'active', label: 'Active' },
                        { id: 'action', label: 'Action Required' },
                        { id: 'resolved', label: 'Resolved' },
                    ].map((f) => (
                        <button
                            key={f.id}
                            onClick={() => setFilter(f.id)}
                            className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${filter === f.id
                                    ? 'bg-primary-500/20 text-primary-400'
                                    : 'bg-surface-light text-gray-400 hover:bg-surface-lighter'
                                }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Legend */}
            <div className="rounded-lg border border-border bg-surface-light p-3">
                <p className="text-sm text-gray-400">
                    <strong className="text-white">Alert Sources:</strong>{' '}
                    Alerts show the affected <span className="text-primary-400">client/business</span>, <span className="text-cyan-400">staff member</span>, or <span className="text-emerald-400">system event</span> for clarity.
                </p>
            </div>

            {/* Alerts Grid - 3 columns */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredAlerts.map((alert) => (
                    <div
                        key={alert.id}
                        className={`rounded-xl border p-4 transition hover:shadow-lg ${getSeverityColor(alert.severity)} ${alert.resolved ? 'opacity-60' : ''
                            }`}
                    >
                        {/* Header */}
                        <div className="mb-3 flex items-start justify-between">
                            <div className={`rounded-lg p-2 ${getSeverityColor(alert.severity)}`}>
                                <span className={getSeverityTextColor(alert.severity)}>
                                    {getTypeIcon(alert.type)}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={`rounded-full px-2 py-0.5 text-xs font-medium uppercase ${getSeverityTextColor(alert.severity)}`}>
                                    {alert.severity}
                                </span>
                                {alert.resolved && (
                                    <CheckCircle className="h-4 w-4 text-emerald-400" />
                                )}
                            </div>
                        </div>

                        {/* Title & Description */}
                        <h3 className="mb-1 font-semibold">{alert.title}</h3>
                        <p className="mb-3 text-sm text-gray-400 line-clamp-2">{alert.description}</p>

                        {/* Source Info */}
                        <div className="mb-3 flex items-center gap-2 rounded-lg bg-black/20 px-2 py-1.5 text-xs">
                            {getSourceIcon(alert.source.type)}
                            <span className="font-medium">{alert.source.name}</span>
                            {alert.source.businessName && (
                                <>
                                    <span className="text-gray-500">•</span>
                                    <span className="text-gray-400">{alert.source.businessName}</span>
                                </>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-between border-t border-white/10 pt-3">
                            <span className="flex items-center gap-1 text-xs text-gray-500">
                                <Clock className="h-3 w-3" />
                                {alert.time}
                            </span>
                            <div className="flex gap-2">
                                {!alert.resolved && alert.actionRequired && (
                                    <button className="rounded-lg bg-primary-500 px-3 py-1 text-xs font-medium text-white transition hover:bg-primary-600">
                                        Take Action
                                    </button>
                                )}
                                {!alert.resolved && (
                                    <button className="rounded-lg bg-surface-lighter px-3 py-1 text-xs text-gray-400 transition hover:text-white">
                                        Dismiss
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {filteredAlerts.length === 0 && (
                <div className="py-12 text-center text-gray-400">
                    <Bell className="mx-auto mb-4 h-12 w-12 opacity-50" />
                    <p>No alerts match your filter</p>
                </div>
            )}
        </div>
    )
}
