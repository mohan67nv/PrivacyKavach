'use client'

import { useState } from 'react'
import {
    X,
    Clock,
    FileText,
    User,
    Building2,
    CheckCircle,
    XCircle,
    Download
} from 'lucide-react'

interface AuditLogEntry {
    id: string
    timestamp: string
    actorName: string
    actorRole: string
    actionType: string
    clientName?: string
    outcome: 'SUCCESS' | 'DENIED' | 'PENDING' | 'EXPIRED'
    metadata?: {
        purpose?: string
        duration?: number
        ip?: string
    }
}

interface AuditLogModalProps {
    isOpen: boolean
    onClose: () => void
    logs: AuditLogEntry[]
}

export function AuditLogModal({ isOpen, onClose, logs }: AuditLogModalProps) {
    const [filter, setFilter] = useState<'all' | 'view' | 'export' | 'access'>('all')

    if (!isOpen) return null

    const getActionLabel = (action: string) => {
        const labels: Record<string, string> = {
            VIEW_DASHBOARD: 'Viewed Dashboard',
            VIEW_CLIENT_DETAILS: 'Viewed Client Details',
            REQUEST_AUDIT_ACCESS: 'Requested Audit Access',
            AUDIT_ACCESS_GRANTED: 'Access Granted',
            AUDIT_ACCESS_DENIED: 'Access Denied',
            AUDIT_ACCESS_EXPIRED: 'Access Expired',
            VIEW_DOCUMENT: 'Viewed Document',
            DOWNLOAD_REPORT: 'Downloaded Report',
            EXPORT_DATA: 'Exported Data',
            GENERATE_ROPA: 'Generated ROPA Report',
        }
        return labels[action] || action
    }

    const getOutcomeIcon = (outcome: string) => {
        switch (outcome) {
            case 'SUCCESS':
                return <CheckCircle className="h-4 w-4 text-emerald-400" />
            case 'DENIED':
                return <XCircle className="h-4 w-4 text-red-400" />
            case 'PENDING':
                return <Clock className="h-4 w-4 text-amber-400" />
            default:
                return <Clock className="h-4 w-4 text-gray-400" />
        }
    }

    const filteredLogs = logs.filter((log) => {
        if (filter === 'all') return true
        if (filter === 'view') return log.actionType.includes('VIEW')
        if (filter === 'export') return log.actionType.includes('EXPORT') || log.actionType.includes('DOWNLOAD')
        if (filter === 'access') return log.actionType.includes('ACCESS')
        return true
    })

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-4xl rounded-2xl bg-surface-light">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-border p-6">
                    <div>
                        <h2 className="text-xl font-bold">Audit Log</h2>
                        <p className="text-sm text-gray-400">
                            Complete history of all access and actions
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="flex items-center gap-2 rounded-lg bg-surface-lighter px-4 py-2 text-sm text-gray-400 transition hover:text-white">
                            <Download className="h-4 w-4" />
                            Export Log
                        </button>
                        <button
                            onClick={onClose}
                            className="rounded-lg p-2 text-gray-400 hover:bg-surface-lighter hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className="border-b border-border px-6 py-3">
                    <div className="flex gap-2">
                        {[
                            { id: 'all', label: 'All Events' },
                            { id: 'view', label: 'Views' },
                            { id: 'export', label: 'Exports' },
                            { id: 'access', label: 'Access Requests' },
                        ].map((f) => (
                            <button
                                key={f.id}
                                onClick={() => setFilter(f.id as typeof filter)}
                                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${filter === f.id
                                        ? 'bg-primary-500/20 text-primary-400'
                                        : 'text-gray-400 hover:bg-surface-lighter'
                                    }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Log Table */}
                <div className="max-h-[60vh] overflow-auto p-6">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-border text-left text-sm text-gray-400">
                                <th className="pb-3 pr-4">Timestamp</th>
                                <th className="pb-3 pr-4">User</th>
                                <th className="pb-3 pr-4">Action</th>
                                <th className="pb-3 pr-4">Client</th>
                                <th className="pb-3 pr-4">Outcome</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {filteredLogs.map((log) => (
                                <tr key={log.id} className="border-b border-border/50">
                                    <td className="py-3 pr-4 text-gray-400">
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-3 w-3" />
                                            {log.timestamp}
                                        </div>
                                    </td>
                                    <td className="py-3 pr-4">
                                        <div className="flex items-center gap-2">
                                            <User className="h-3 w-3 text-gray-400" />
                                            <span>{log.actorName}</span>
                                            <span className="rounded-full bg-surface-lighter px-2 py-0.5 text-xs text-gray-500">
                                                {log.actorRole}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-3 pr-4">
                                        <div className="flex items-center gap-2">
                                            <FileText className="h-3 w-3 text-gray-400" />
                                            {getActionLabel(log.actionType)}
                                        </div>
                                    </td>
                                    <td className="py-3 pr-4">
                                        {log.clientName ? (
                                            <div className="flex items-center gap-2">
                                                <Building2 className="h-3 w-3 text-gray-400" />
                                                {log.clientName}
                                            </div>
                                        ) : (
                                            <span className="text-gray-500">—</span>
                                        )}
                                    </td>
                                    <td className="py-3">
                                        <div className="flex items-center gap-2">
                                            {getOutcomeIcon(log.outcome)}
                                            <span className={
                                                log.outcome === 'SUCCESS' ? 'text-emerald-400' :
                                                    log.outcome === 'DENIED' ? 'text-red-400' :
                                                        'text-amber-400'
                                            }>
                                                {log.outcome}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {filteredLogs.length === 0 && (
                        <div className="py-12 text-center text-gray-400">
                            <FileText className="mx-auto mb-4 h-12 w-12 opacity-50" />
                            <p>No log entries found</p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="border-t border-border p-4 text-center text-xs text-gray-500">
                    Audit logs are immutable and retained for 1 year per DPDP Act 2026 requirements
                </div>
            </div>
        </div>
    )
}
