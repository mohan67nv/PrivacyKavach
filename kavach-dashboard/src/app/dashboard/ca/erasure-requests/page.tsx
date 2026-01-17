'use client'

import { useState } from 'react'
import {
    Trash2,
    Search,
    Clock,
    CheckCircle,
    AlertCircle,
    FileText,
    Download,
    XCircle,
    ChevronRight,
    Calendar,
    User,
    Phone
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

type ErasureStatus = 'pending' | 'approved' | 'completed' | 'rejected' | 'partial'

interface ErasureRequest {
    id: string
    requesterPhone: string
    requesterName: string
    requestChannel: 'whatsapp_bot' | 'kavach_app' | 'web_portal' | 'email'
    status: ErasureStatus
    documentCount: number
    requestedAt: string
    deadlineAt: string
    completedAt?: string
    certificateUrl?: string
    rejectionReason?: string
    retainedCount?: number
    retentionReason?: string
}

/**
 * Erasure Request Management Page
 * 
 * CA can manage "Right to Deletion" requests from data principals.
 * DPDP Act requires response within 30 days.
 */
export default function ErasureRequestsPage() {
    const { colors } = useTheme()
    const [searchQuery, setSearchQuery] = useState('')
    const [statusFilter, setStatusFilter] = useState<ErasureStatus | 'all'>('all')
    const [selectedRequest, setSelectedRequest] = useState<ErasureRequest | null>(null)

    // Mock data
    const requests: ErasureRequest[] = [
        {
            id: '1',
            requesterPhone: '+91 98765 43210',
            requesterName: 'Rahul Sharma',
            requestChannel: 'whatsapp_bot',
            status: 'pending',
            documentCount: 12,
            requestedAt: '2024-01-10',
            deadlineAt: '2024-02-09',
        },
        {
            id: '2',
            requesterPhone: '+91 87654 32109',
            requesterName: 'Priya Patel',
            requestChannel: 'kavach_app',
            status: 'approved',
            documentCount: 8,
            requestedAt: '2024-01-08',
            deadlineAt: '2024-02-07',
        },
        {
            id: '3',
            requesterPhone: '+91 76543 21098',
            requesterName: 'Amit Singh',
            requestChannel: 'web_portal',
            status: 'completed',
            documentCount: 5,
            requestedAt: '2024-01-05',
            deadlineAt: '2024-02-04',
            completedAt: '2024-01-12',
            certificateUrl: '/certificates/erasure-001.pdf',
        },
        {
            id: '4',
            requesterPhone: '+91 65432 10987',
            requesterName: 'Sunita Gupta',
            requestChannel: 'email',
            status: 'rejected',
            documentCount: 3,
            requestedAt: '2024-01-03',
            deadlineAt: '2024-02-02',
            rejectionReason: 'Legal hold: Documents required for ongoing GST audit',
        },
        {
            id: '5',
            requesterPhone: '+91 54321 09876',
            requesterName: 'Vikram Mehta',
            requestChannel: 'whatsapp_bot',
            status: 'partial',
            documentCount: 15,
            requestedAt: '2024-01-01',
            deadlineAt: '2024-01-31',
            completedAt: '2024-01-15',
            retainedCount: 3,
            retentionReason: 'Income tax documents under 7-year retention requirement',
        },
    ]

    const filteredRequests = requests.filter(req => {
        const matchesSearch = req.requesterName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            req.requesterPhone.includes(searchQuery)
        const matchesStatus = statusFilter === 'all' || req.status === statusFilter
        return matchesSearch && matchesStatus
    })

    const handleApprove = async (request: ErasureRequest) => {
        if (confirm(`Approve deletion of ${request.documentCount} documents for ${request.requesterName}?`)) {
            console.log('Approving request', request.id)
            // API call
        }
    }

    const handleReject = async (request: ErasureRequest) => {
        const reason = prompt('Enter rejection reason (legal hold, retention requirement, etc.):')
        if (reason) {
            console.log('Rejecting request', request.id, reason)
            // API call
        }
    }

    const getDaysRemaining = (deadline: string) => {
        const now = new Date()
        const dl = new Date(deadline)
        const diff = Math.ceil((dl.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        return diff
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold" style={{ color: colors.textPrimary }}>Erasure Requests</h1>
                <p style={{ color: colors.textSecondary }}>
                    Manage "Right to Deletion" requests under DPDP Act 2023
                </p>
            </div>

            {/* Stats */}
            <div className="mb-8 grid gap-4 sm:grid-cols-4">
                <StatCard
                    icon={<Clock className="h-6 w-6" />}
                    value={requests.filter(r => r.status === 'pending').length.toString()}
                    label="Pending"
                    color="amber"
                    colors={colors}
                />
                <StatCard
                    icon={<CheckCircle className="h-6 w-6" />}
                    value={requests.filter(r => r.status === 'completed').length.toString()}
                    label="Completed"
                    color="green"
                    colors={colors}
                />
                <StatCard
                    icon={<AlertCircle className="h-6 w-6" />}
                    value={requests.filter(r => getDaysRemaining(r.deadlineAt) <= 7 && r.status === 'pending').length.toString()}
                    label="Urgent (< 7 days)"
                    color="red"
                    colors={colors}
                />
                <StatCard
                    icon={<FileText className="h-6 w-6" />}
                    value={requests.filter(r => r.certificateUrl).length.toString()}
                    label="Certificates Issued"
                    color="blue"
                    colors={colors}
                />
            </div>

            {/* DPDP Reminder */}
            <div 
                className="mb-6 rounded-xl p-4"
                style={{ 
                    backgroundColor: `${colors.warning}15`,
                    border: `1px solid ${colors.warning}30`
                }}
            >
                <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 flex-shrink-0" style={{ color: colors.warning }} />
                    <div>
                        <h3 className="font-medium" style={{ color: colors.warning }}>DPDP Compliance Reminder</h3>
                        <p className="text-sm" style={{ color: colors.warning, opacity: 0.85 }}>
                            You are required to respond to erasure requests within <strong>30 days</strong> under the
                            Digital Personal Data Protection Act 2023. Failure to comply may result in penalties up to ₹250 crore.
                        </p>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="mb-6 flex items-center gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2" style={{ color: colors.textSecondary }} />
                    <input
                        type="text"
                        placeholder="Search by name or phone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-lg py-2 pl-10 pr-4 focus:outline-none"
                        style={{ 
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.border}`,
                            color: colors.textPrimary
                        }}
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as ErasureStatus | 'all')}
                    className="rounded-lg px-4 py-2"
                    style={{ 
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        color: colors.textPrimary
                    }}
                >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="completed">Completed</option>
                    <option value="rejected">Rejected</option>
                    <option value="partial">Partial</option>
                </select>
            </div>

            {/* Request List */}
            <div className="space-y-4">
                {filteredRequests.map((request) => {
                    const daysRemaining = getDaysRemaining(request.deadlineAt)
                    const isUrgent = daysRemaining <= 7 && request.status === 'pending'

                    return (
                        <div
                            key={request.id}
                            className="rounded-xl p-6"
                            style={{
                                backgroundColor: colors.surface,
                                border: `1px solid ${isUrgent ? colors.error + '80' : colors.border}`
                            }}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3">
                                        <h3 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>
                                            {request.requesterName}
                                        </h3>
                                        <StatusBadge status={request.status} colors={colors} />
                                        <ChannelBadge channel={request.requestChannel} colors={colors} />
                                    </div>
                                    <div className="mt-1 flex items-center gap-4 text-sm" style={{ color: colors.textSecondary }}>
                                        <span className="flex items-center gap-1">
                                            <Phone className="h-4 w-4" />
                                            {request.requesterPhone}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <FileText className="h-4 w-4" />
                                            {request.documentCount} documents
                                        </span>
                                    </div>
                                </div>

                                {/* Deadline */}
                                {request.status === 'pending' && (
                                    <div className="text-right" style={{ color: isUrgent ? colors.error : colors.textSecondary }}>
                                        <div className="text-sm">Deadline</div>
                                        <div className="font-bold">
                                            {daysRemaining} days left
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Timeline */}
                            <div className="mt-4 flex items-center gap-4 text-sm" style={{ color: colors.textSecondary }}>
                                <span className="flex items-center gap-1">
                                    <Calendar className="h-4 w-4" />
                                    Requested: {request.requestedAt}
                                </span>
                                {request.completedAt && (
                                    <span className="flex items-center gap-1">
                                        <CheckCircle className="h-4 w-4" style={{ color: colors.success }} />
                                        Completed: {request.completedAt}
                                    </span>
                                )}
                            </div>

                            {/* Rejection/Retention Reason */}
                            {request.rejectionReason && (
                                <div 
                                    className="mt-3 rounded-lg p-3 text-sm"
                                    style={{ backgroundColor: `${colors.error}15`, color: colors.error }}
                                >
                                    <strong>Rejection Reason:</strong> {request.rejectionReason}
                                </div>
                            )}
                            {request.retentionReason && (
                                <div 
                                    className="mt-3 rounded-lg p-3 text-sm"
                                    style={{ backgroundColor: `${colors.warning}15`, color: colors.warning }}
                                >
                                    <strong>Retained {request.retainedCount} documents:</strong> {request.retentionReason}
                                </div>
                            )}

                            {/* Actions */}
                            <div className="mt-4 flex items-center gap-3">
                                {request.status === 'pending' && (
                                    <>
                                        <button
                                            onClick={() => handleApprove(request)}
                                            className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors"
                                            style={{ backgroundColor: colors.success }}
                                        >
                                            <CheckCircle className="h-4 w-4" />
                                            Approve & Delete
                                        </button>
                                        <button
                                            onClick={() => handleReject(request)}
                                            className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                                            style={{ backgroundColor: colors.surfaceAlt, color: colors.textSecondary }}
                                        >
                                            <XCircle className="h-4 w-4" />
                                            Reject (Legal Hold)
                                        </button>
                                    </>
                                )}

                                {request.certificateUrl && (
                                    <a
                                        href={request.certificateUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                                        style={{ backgroundColor: `${colors.info}15`, color: colors.info }}
                                    >
                                        <Download className="h-4 w-4" />
                                        Download Certificate
                                    </a>
                                )}

                                <button
                                    onClick={() => setSelectedRequest(request)}
                                    className="ml-auto flex items-center gap-1 text-sm transition-colors"
                                    style={{ color: colors.textSecondary }}
                                >
                                    View Details
                                    <ChevronRight className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Empty State */}
            {filteredRequests.length === 0 && (
                <div 
                    className="rounded-xl py-16 text-center"
                    style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                >
                    <Trash2 className="mx-auto h-12 w-12" style={{ color: colors.textMuted }} />
                    <h3 className="mt-4 text-lg font-medium" style={{ color: colors.textPrimary }}>No erasure requests</h3>
                    <p style={{ color: colors.textSecondary }}>
                        Deletion requests from data principals will appear here
                    </p>
                </div>
            )}
        </div>
    )
}

function StatCard({
    icon,
    value,
    label,
    color,
    colors
}: {
    icon: React.ReactNode
    value: string
    label: string
    color: 'amber' | 'green' | 'red' | 'blue'
    colors: ReturnType<typeof useTheme>['colors']
}) {
    const colorMap = {
        amber: colors.warning,
        green: colors.success,
        red: colors.error,
        blue: colors.info,
    }
    const statusColor = colorMap[color]

    return (
        <div 
            className="rounded-xl p-4"
            style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
        >
            <div 
                className="mb-2 inline-flex rounded-lg p-2"
                style={{ backgroundColor: `${statusColor}15`, color: statusColor }}
            >
                {icon}
            </div>
            <div className="text-2xl font-bold" style={{ color: colors.textPrimary }}>{value}</div>
            <div className="text-sm" style={{ color: colors.textSecondary }}>{label}</div>
        </div>
    )
}

function StatusBadge({ status, colors }: { status: ErasureStatus; colors: ReturnType<typeof useTheme>['colors'] }) {
    const styleMap = {
        pending: { bg: `${colors.warning}15`, color: colors.warning },
        approved: { bg: `${colors.info}15`, color: colors.info },
        completed: { bg: `${colors.success}15`, color: colors.success },
        rejected: { bg: `${colors.error}15`, color: colors.error },
        partial: { bg: 'rgba(168, 85, 247, 0.15)', color: '#a855f7' },
    }
    const style = styleMap[status]

    return (
        <span 
            className="rounded-full px-2 py-1 text-xs font-medium"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    )
}

function ChannelBadge({ channel, colors }: { channel: string; colors: ReturnType<typeof useTheme>['colors'] }) {
    const labels: Record<string, string> = {
        whatsapp_bot: 'WhatsApp',
        kavach_app: 'App',
        web_portal: 'Web',
        email: 'Email',
    }

    return (
        <span 
            className="rounded-full px-2 py-1 text-xs"
            style={{ backgroundColor: colors.surfaceAlt, color: colors.textSecondary }}
        >
            via {labels[channel] || channel}
        </span>
    )
}
