'use client'

import { useState } from 'react'
import {
    Eye,
    Download,
    FileText,
    Search,
    ChevronLeft,
    Shield,
    Clock,
    Link2,
    Hash
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useTheme } from '@/lib/theme-context'

export default function CAAccessLogsPage() {
    const router = useRouter()
    const { colors } = useTheme()
    const [searchQuery, setSearchQuery] = useState('')
    const [filterAction, setFilterAction] = useState<'all' | 'view' | 'download' | 'report'>('all')

    // Sample CA access logs - would come from Supabase ca_access_logs table
    const accessLogs = [
        { id: '1', caName: 'Anil Sharma, CA', staffName: null, action: 'Viewed', document: 'PAN_card.pdf', documentType: 'pan', ipAddress: '203.0.113.45', timestamp: '2026-01-16 11:30 AM', hashVerified: true, prevHash: 'a3f2...c91e', currentHash: 'b7d4...e82f' },
        { id: '2', caName: 'Anil Sharma, CA', staffName: null, action: 'Downloaded', document: 'GST_returns_Q3.pdf', documentType: 'gst', ipAddress: '203.0.113.45', timestamp: '2026-01-15 03:15 PM', hashVerified: true, prevHash: '98c1...4d2a', currentHash: 'a3f2...c91e' },
        { id: '3', caName: 'Anil Sharma, CA', staffName: 'Priya Verma', action: 'Viewed', document: 'Aadhaar_verification.jpg', documentType: 'aadhaar', ipAddress: '198.51.100.22', timestamp: '2026-01-14 10:45 AM', hashVerified: true, prevHash: '7b3e...8f1c', currentHash: '98c1...4d2a' },
        { id: '4', caName: 'Anil Sharma, CA', staffName: null, action: 'Generated Report', document: 'ROPA_Report_2026.pdf', documentType: 'report', ipAddress: '203.0.113.45', timestamp: '2026-01-13 02:00 PM', hashVerified: true, prevHash: '5a2d...6e9b', currentHash: '7b3e...8f1c' },
        { id: '5', caName: 'Anil Sharma, CA', staffName: 'Priya Verma', action: 'Viewed', document: 'Bank_statement_Oct.pdf', documentType: 'bank', ipAddress: '198.51.100.22', timestamp: '2026-01-12 09:30 AM', hashVerified: true, prevHash: '3c1a...2d4f', currentHash: '5a2d...6e9b' },
        { id: '6', caName: 'Anil Sharma, CA', staffName: null, action: 'Downloaded', document: 'ITR_2025-26.pdf', documentType: 'itr', ipAddress: '203.0.113.45', timestamp: '2026-01-11 04:45 PM', hashVerified: true, prevHash: '1e8b...7c3a', currentHash: '3c1a...2d4f' },
        { id: '7', caName: 'Anil Sharma, CA', staffName: null, action: 'Viewed', document: 'Employee_aadhaar_list.xlsx', documentType: 'bulk', ipAddress: '203.0.113.45', timestamp: '2026-01-10 11:00 AM', hashVerified: true, prevHash: 'GENESIS', currentHash: '1e8b...7c3a' },
    ]

    const getActionColor = (action: string) => {
        switch (action) {
            case 'Downloaded': return { bg: `${colors.warning}15`, text: colors.warning }
            case 'Generated Report': return { bg: `${colors.info}15`, text: colors.info }
            default: return { bg: `${colors.textMuted}15`, text: colors.textSecondary }
        }
    }

    const getDocumentIcon = (type: string) => {
        switch (type) {
            case 'pan': return '💳'
            case 'aadhaar': return '🆔'
            case 'bank': return '🏦'
            case 'gst': return '📊'
            case 'itr': return '📋'
            case 'report': return '📑'
            case 'bulk': return '📁'
            default: return '📄'
        }
    }

    const filteredLogs = accessLogs.filter(log => {
        const matchesSearch = log.document.toLowerCase().includes(searchQuery.toLowerCase()) ||
            log.caName.toLowerCase().includes(searchQuery.toLowerCase())
        let matchesFilter = true
        if (filterAction === 'view') matchesFilter = log.action === 'Viewed'
        else if (filterAction === 'download') matchesFilter = log.action === 'Downloaded'
        else if (filterAction === 'report') matchesFilter = log.action === 'Generated Report'
        return matchesSearch && matchesFilter
    })

    const stats = {
        totalAccess: accessLogs.length,
        viewCount: accessLogs.filter(l => l.action === 'Viewed').length,
        downloadCount: accessLogs.filter(l => l.action === 'Downloaded').length,
        reportCount: accessLogs.filter(l => l.action === 'Generated Report').length,
    }

    return (
        <div className="space-y-5">
            {/* Back button & Header */}
            <div>
                <button
                    onClick={() => router.back()}
                    style={{ color: colors.textSecondary }}
                    className="flex items-center gap-1 hover:opacity-80 mb-4"
                >
                    <ChevronLeft className="h-4 w-4" />
                    Back to Dashboard
                </button>
                <div className="flex items-center justify-between">
                    <div>
                        <h1 style={{ color: colors.textPrimary, fontSize: 24, fontWeight: 700 }}>CA Access Logs</h1>
                        <p style={{ color: colors.textSecondary, fontSize: 13, marginTop: 4 }}>
                            Complete audit trail of when your CA partner accessed your data
                        </p>
                    </div>
                    <button
                        style={{
                            backgroundColor: colors.surfaceAlt,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 8,
                            padding: '10px 16px',
                            fontSize: 13,
                            color: colors.textSecondary,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                        }}
                        className="hover:opacity-80 transition-opacity"
                    >
                        <Download className="h-4 w-4" />
                        Export Logs
                    </button>
                </div>
            </div>

            {/* Tamper-Proof Audit Trail Explanation */}
            <div style={{
                backgroundColor: `${colors.success}10`,
                border: `1px solid ${colors.success}30`,
                borderRadius: 8,
                padding: 16,
            }}>
                <div className="flex items-start gap-3">
                    <Shield style={{ color: colors.success }} className="h-5 w-5 mt-0.5" />
                    <div className="flex-1">
                        <h4 style={{ color: colors.textPrimary, fontSize: 14, fontWeight: 600 }}>Tamper-Proof Audit Trail</h4>
                        <p style={{ color: colors.textSecondary, fontSize: 12, marginTop: 6, lineHeight: 1.6 }}>
                            Every log entry is cryptographically hashed using SHA-256. Each new entry includes the hash of the previous entry, creating a <strong>hash chain</strong> (like blockchain). If anyone tries to modify or delete a past log, the chain breaks and the tampering is instantly detected.
                        </p>
                        <div style={{ 
                            marginTop: 12, 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: 8,
                            fontSize: 11,
                            color: colors.textMuted,
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                <Hash className="h-3 w-3" />
                                <span>Entry 1</span>
                            </div>
                            <Link2 className="h-3 w-3" style={{ color: colors.success }} />
                            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                <Hash className="h-3 w-3" />
                                <span>Entry 2</span>
                            </div>
                            <Link2 className="h-3 w-3" style={{ color: colors.success }} />
                            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                <Hash className="h-3 w-3" />
                                <span>Entry 3</span>
                            </div>
                            <span style={{ marginLeft: 8 }}>→ Chain cannot be broken without detection</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <StatCard colors={colors} icon={<Clock className="h-4 w-4" />} value={stats.totalAccess} label="Total Access Events" />
                <StatCard colors={colors} icon={<Eye className="h-4 w-4" />} value={stats.viewCount} label="Document Views" />
                <StatCard colors={colors} icon={<Download className="h-4 w-4" />} value={stats.downloadCount} label="Downloads" warning />
                <StatCard colors={colors} icon={<FileText className="h-4 w-4" />} value={stats.reportCount} label="Reports Generated" />
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                    <Search style={{ color: colors.textMuted }} className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Search by document or CA name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            width: '100%',
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 8,
                            padding: '10px 12px 10px 38px',
                            color: colors.textPrimary,
                            fontSize: 13,
                        }}
                        className="focus:outline-none"
                    />
                </div>
                <div className="flex gap-2">
                    {(['all', 'view', 'download', 'report'] as const).map((filter) => (
                        <button
                            key={filter}
                            onClick={() => setFilterAction(filter)}
                            style={{
                                backgroundColor: filterAction === filter ? colors.accent : colors.surfaceAlt,
                                color: filterAction === filter ? '#fff' : colors.textSecondary,
                                border: `1px solid ${filterAction === filter ? colors.accent : colors.border}`,
                                borderRadius: 6,
                                padding: '8px 14px',
                                fontSize: 12,
                                fontWeight: 500,
                            }}
                            className="hover:opacity-80 transition-opacity capitalize"
                        >
                            {filter === 'all' ? 'All' : filter === 'view' ? 'Views' : filter === 'download' ? 'Downloads' : 'Reports'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Access Logs Table */}
            <div style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: 8,
                overflow: 'hidden',
            }}>
                <table className="w-full">
                    <thead>
                        <tr style={{ backgroundColor: colors.surfaceAlt, borderBottom: `1px solid ${colors.border}` }}>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Document</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Accessed By</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Action</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Hash Chain</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Timestamp</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Verified</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredLogs.map((log, i) => {
                            const actionStyle = getActionColor(log.action)
                            return (
                                <tr 
                                    key={log.id} 
                                    style={{ borderBottom: i < filteredLogs.length - 1 ? `1px solid ${colors.border}` : 'none' }}
                                    className="hover:opacity-80 transition-opacity"
                                >
                                    <td style={{ padding: '14px 16px' }}>
                                        <div className="flex items-center gap-3">
                                            <span style={{ fontSize: 18 }}>{getDocumentIcon(log.documentType)}</span>
                                            <span style={{ color: colors.textPrimary, fontSize: 13, fontWeight: 500 }}>{log.document}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '14px 16px' }}>
                                        <div>
                                            <p style={{ color: colors.textPrimary, fontSize: 13, fontWeight: 500 }}>{log.caName}</p>
                                            {log.staffName && (
                                                <p style={{ color: colors.textMuted, fontSize: 11 }}>via {log.staffName}</p>
                                            )}
                                        </div>
                                    </td>
                                    <td style={{ padding: '14px 16px' }}>
                                        <span style={{
                                            backgroundColor: actionStyle.bg,
                                            color: actionStyle.text,
                                            padding: '4px 10px',
                                            borderRadius: 12,
                                            fontSize: 11,
                                            fontWeight: 500,
                                        }}>
                                            {log.action}
                                        </span>
                                    </td>
                                    <td style={{ padding: '14px 16px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, fontFamily: 'monospace' }}>
                                            <span style={{ color: colors.textMuted }}>{log.prevHash}</span>
                                            <Link2 className="h-3 w-3" style={{ color: colors.success }} />
                                            <span style={{ color: colors.accent }}>{log.currentHash}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '14px 16px', color: colors.textSecondary, fontSize: 12 }}>
                                        {log.timestamp}
                                    </td>
                                    <td style={{ padding: '14px 16px' }}>
                                        {log.hashVerified ? (
                                            <span style={{ color: colors.success, display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                                                <Shield className="h-4 w-4" />
                                                Verified
                                            </span>
                                        ) : (
                                            <span style={{ color: colors.error, fontSize: 12 }}>⚠️ Unverified</span>
                                        )}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {/* Info Footer */}
            <p style={{ textAlign: 'center', color: colors.textMuted, fontSize: 12 }}>
                Showing {filteredLogs.length} of {accessLogs.length} access events • Logs retained for 5 years per DPDP 2026 requirements
            </p>
        </div>
    )
}

function StatCard({
    colors,
    icon,
    value,
    label,
    warning,
}: {
    colors: any
    icon: React.ReactNode
    value: number | string
    label: string
    warning?: boolean
}) {
    const iconColor = warning ? colors.warning : colors.accent
    return (
        <div style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            borderRadius: 8,
            padding: 14,
        }}>
            <div className="flex items-center gap-3">
                <div style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    backgroundColor: `${iconColor}15`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: iconColor,
                }}>
                    {icon}
                </div>
                <div>
                    <p style={{ fontSize: 20, fontWeight: 600, color: colors.textPrimary }}>{value}</p>
                    <p style={{ fontSize: 11, color: colors.textMuted }}>{label}</p>
                </div>
            </div>
        </div>
    )
}
