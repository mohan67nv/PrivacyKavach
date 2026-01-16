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
                <h1 className="text-2xl font-bold text-white">Erasure Requests</h1>
                <p className="text-gray-400">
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
                />
                <StatCard
                    icon={<CheckCircle className="h-6 w-6" />}
                    value={requests.filter(r => r.status === 'completed').length.toString()}
                    label="Completed"
                    color="green"
                />
                <StatCard
                    icon={<AlertCircle className="h-6 w-6" />}
                    value={requests.filter(r => getDaysRemaining(r.deadlineAt) <= 7 && r.status === 'pending').length.toString()}
                    label="Urgent (< 7 days)"
                    color="red"
                />
                <StatCard
                    icon={<FileText className="h-6 w-6" />}
                    value={requests.filter(r => r.certificateUrl).length.toString()}
                    label="Certificates Issued"
                    color="blue"
                />
            </div>

            {/* DPDP Reminder */}
            <div className="mb-6 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4">
                <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 flex-shrink-0 text-amber-400" />
                    <div>
                        <h3 className="font-medium text-amber-400">DPDP Compliance Reminder</h3>
                        <p className="text-sm text-amber-200/80">
                            You are required to respond to erasure requests within <strong>30 days</strong> under the
                            Digital Personal Data Protection Act 2023. Failure to comply may result in penalties up to ₹250 crore.
                        </p>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="mb-6 flex items-center gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by name or phone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-lg border border-border bg-surface-light py-2 pl-10 pr-4 text-white placeholder-gray-500 focus:border-primary-500 focus:outline-none"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as ErasureStatus | 'all')}
                    className="rounded-lg border border-border bg-surface-light px-4 py-2 text-white"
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
                            className={`rounded-xl border bg-surface-light p-6 ${isUrgent ? 'border-red-500/50' : 'border-border'
                                }`}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3">
                                        <h3 className="text-lg font-semibold text-white">
                                            {request.requesterName}
                                        </h3>
                                        <StatusBadge status={request.status} />
                                        <ChannelBadge channel={request.requestChannel} />
                                    </div>
                                    <div className="mt-1 flex items-center gap-4 text-sm text-gray-400">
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
                                    <div className={`text-right ${isUrgent ? 'text-red-400' : 'text-gray-400'}`}>
                                        <div className="text-sm">Deadline</div>
                                        <div className="font-bold">
                                            {daysRemaining} days left
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Timeline */}
                            <div className="mt-4 flex items-center gap-4 text-sm text-gray-400">
                                <span className="flex items-center gap-1">
                                    <Calendar className="h-4 w-4" />
                                    Requested: {request.requestedAt}
                                </span>
                                {request.completedAt && (
                                    <span className="flex items-center gap-1">
                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                        Completed: {request.completedAt}
                                    </span>
                                )}
                            </div>

                            {/* Rejection/Retention Reason */}
                            {request.rejectionReason && (
                                <div className="mt-3 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">
                                    <strong>Rejection Reason:</strong> {request.rejectionReason}
                                </div>
                            )}
                            {request.retentionReason && (
                                <div className="mt-3 rounded-lg bg-amber-500/10 p-3 text-sm text-amber-300">
                                    <strong>Retained {request.retainedCount} documents:</strong> {request.retentionReason}
                                </div>
                            )}

                            {/* Actions */}
                            <div className="mt-4 flex items-center gap-3">
                                {request.status === 'pending' && (
                                    <>
                                        <button
                                            onClick={() => handleApprove(request)}
                                            className="flex items-center gap-2 rounded-lg bg-green-500 px-4 py-2 text-sm font-medium text-white hover:bg-green-600"
                                        >
                                            <CheckCircle className="h-4 w-4" />
                                            Approve & Delete
                                        </button>
                                        <button
                                            onClick={() => handleReject(request)}
                                            className="flex items-center gap-2 rounded-lg bg-surface-dark px-4 py-2 text-sm font-medium text-gray-300 hover:bg-border"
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
                                        className="flex items-center gap-2 rounded-lg bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-400 hover:bg-blue-500/20"
                                    >
                                        <Download className="h-4 w-4" />
                                        Download Certificate
                                    </a>
                                )}

                                <button
                                    onClick={() => setSelectedRequest(request)}
                                    className="ml-auto flex items-center gap-1 text-sm text-gray-400 hover:text-white"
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
                <div className="rounded-xl border border-border bg-surface-light py-16 text-center">
                    <Trash2 className="mx-auto h-12 w-12 text-gray-500" />
                    <h3 className="mt-4 text-lg font-medium text-white">No erasure requests</h3>
                    <p className="text-gray-400">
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
    color
}: {
    icon: React.ReactNode
    value: string
    label: string
    color: 'amber' | 'green' | 'red' | 'blue'
}) {
    const colors = {
        amber: 'bg-amber-500/10 text-amber-500',
        green: 'bg-green-500/10 text-green-500',
        red: 'bg-red-500/10 text-red-500',
        blue: 'bg-blue-500/10 text-blue-500',
    }

    return (
        <div className="rounded-xl border border-border bg-surface-light p-4">
            <div className={`mb-2 inline-flex rounded-lg p-2 ${colors[color]}`}>
                {icon}
            </div>
            <div className="text-2xl font-bold text-white">{value}</div>
            <div className="text-sm text-gray-400">{label}</div>
        </div>
    )
}

function StatusBadge({ status }: { status: ErasureStatus }) {
    const styles = {
        pending: 'bg-amber-500/10 text-amber-400',
        approved: 'bg-blue-500/10 text-blue-400',
        completed: 'bg-green-500/10 text-green-400',
        rejected: 'bg-red-500/10 text-red-400',
        partial: 'bg-purple-500/10 text-purple-400',
    }

    return (
        <span className={`rounded-full px-2 py-1 text-xs font-medium ${styles[status]}`}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    )
}

function ChannelBadge({ channel }: { channel: string }) {
    const labels: Record<string, string> = {
        whatsapp_bot: 'WhatsApp',
        kavach_app: 'App',
        web_portal: 'Web',
        email: 'Email',
    }

    return (
        <span className="rounded-full bg-surface-dark px-2 py-1 text-xs text-gray-400">
            via {labels[channel] || channel}
        </span>
    )
}
