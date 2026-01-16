'use client'

import { useState } from 'react'
import {
    Shield,
    FileText,
    Clock,
    Eye,
    Download,
    Trash2,
    TrendingUp,
    AlertCircle,
    CheckCircle,
    Calendar,
    User
} from 'lucide-react'

interface CAAccessLog {
    id: string
    documentName: string
    accessedAt: string
    caName: string
    purpose: string
    action: 'VIEW' | 'DOWNLOAD'
}

/**
 * Owner Dashboard Page
 * 
 * For business owners to see transparency features:
 * - When CA accessed their data
 * - Request data deletion
 * - View compliance score
 */
export default function OwnerDashboardPage() {
    const [showDeletionModal, setShowDeletionModal] = useState(false)

    // Mock data
    const ownerData = {
        complianceScore: 92,
        scoreTrend: 5,
        caName: 'CA Priya Sharma',
        caFirmName: 'Sharma & Associates',
        totalDocuments: 24,
        consentedDocuments: 22,
        pendingConsent: 2,
    }

    const accessLogs: CAAccessLog[] = [
        {
            id: '1',
            documentName: 'GST_Return_Q3.pdf',
            accessedAt: '2024-01-15 10:30 AM',
            caName: 'CA Priya Sharma',
            purpose: 'GST Filing',
            action: 'VIEW',
        },
        {
            id: '2',
            documentName: 'Aadhaar_Rahul.jpg',
            accessedAt: '2024-01-14 02:15 PM',
            caName: 'CA Priya Sharma',
            purpose: 'Income Tax',
            action: 'DOWNLOAD',
        },
        {
            id: '3',
            documentName: 'Bank_Statement_Dec.pdf',
            accessedAt: '2024-01-13 11:00 AM',
            caName: 'CA Priya Sharma',
            purpose: 'Audit',
            action: 'VIEW',
        },
        {
            id: '4',
            documentName: 'PAN_Card.pdf',
            accessedAt: '2024-01-10 04:45 PM',
            caName: 'CA Priya Sharma',
            purpose: 'TDS Return',
            action: 'VIEW',
        },
    ]

    const handleDeletionRequest = () => {
        setShowDeletionModal(true)
    }

    const submitDeletionRequest = () => {
        // API call
        alert('Deletion request submitted! Your CA will respond within 30 days.')
        setShowDeletionModal(false)
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-white">My Compliance Dashboard</h1>
                <p className="text-gray-400">
                    Transparency view of how your data is being managed
                </p>
            </div>

            {/* Compliance Score */}
            <div className="mb-8 rounded-2xl bg-gradient-to-r from-green-600 to-green-700 p-8">
                <div className="grid items-center gap-8 md:grid-cols-2">
                    <div>
                        <p className="text-green-100">Your Compliance Score</p>
                        <div className="mt-2 flex items-end gap-3">
                            <span className="text-6xl font-bold text-white">
                                {ownerData.complianceScore}%
                            </span>
                            <span className="mb-2 flex items-center gap-1 text-green-100">
                                <TrendingUp className="h-5 w-5" />
                                +{ownerData.scoreTrend}% this month
                            </span>
                        </div>
                        <p className="mt-4 text-green-100">
                            Your data is well protected and DPDP 2026 compliant
                        </p>
                    </div>
                    <div className="flex justify-center">
                        <div className="relative h-32 w-32">
                            <svg className="h-32 w-32 -rotate-90">
                                <circle
                                    cx="64"
                                    cy="64"
                                    r="56"
                                    stroke="rgba(255,255,255,0.2)"
                                    strokeWidth="12"
                                    fill="none"
                                />
                                <circle
                                    cx="64"
                                    cy="64"
                                    r="56"
                                    stroke="white"
                                    strokeWidth="12"
                                    fill="none"
                                    strokeLinecap="round"
                                    strokeDasharray={351.86}
                                    strokeDashoffset={351.86 * (1 - ownerData.complianceScore / 100)}
                                />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <Shield className="h-12 w-12 text-white" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="mb-8 grid gap-4 sm:grid-cols-3">
                <StatCard
                    icon={<FileText className="h-6 w-6" />}
                    value={ownerData.totalDocuments.toString()}
                    label="Total Documents"
                    color="blue"
                />
                <StatCard
                    icon={<CheckCircle className="h-6 w-6" />}
                    value={ownerData.consentedDocuments.toString()}
                    label="Consented"
                    color="green"
                />
                <StatCard
                    icon={<Clock className="h-6 w-6" />}
                    value={ownerData.pendingConsent.toString()}
                    label="Pending Consent"
                    color="amber"
                />
            </div>

            {/* My CA */}
            <div className="mb-8 rounded-xl border border-border bg-surface-light p-6">
                <h2 className="mb-4 text-lg font-semibold text-white">My CA</h2>
                <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-500/10 text-2xl text-primary-500">
                        {ownerData.caName.charAt(0)}
                    </div>
                    <div>
                        <div className="font-semibold text-white">{ownerData.caName}</div>
                        <div className="text-gray-400">{ownerData.caFirmName}</div>
                    </div>
                </div>
            </div>

            {/* CA Access Log - Transparency Feature */}
            <div className="mb-8 rounded-xl border border-border bg-surface-light p-6">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-white">CA Access Log</h2>
                    <span className="rounded-full bg-primary-500/10 px-3 py-1 text-xs text-primary-400">
                        Transparency
                    </span>
                </div>
                <p className="mb-4 text-sm text-gray-400">
                    See when and why your CA accessed your documents
                </p>

                <div className="space-y-3">
                    {accessLogs.map((log) => (
                        <div
                            key={log.id}
                            className="flex items-center justify-between rounded-lg bg-surface-dark p-4"
                        >
                            <div className="flex items-center gap-4">
                                <div className={`rounded-lg p-2 ${log.action === 'DOWNLOAD'
                                        ? 'bg-amber-500/10 text-amber-400'
                                        : 'bg-blue-500/10 text-blue-400'
                                    }`}>
                                    {log.action === 'DOWNLOAD' ? (
                                        <Download className="h-5 w-5" />
                                    ) : (
                                        <Eye className="h-5 w-5" />
                                    )}
                                </div>
                                <div>
                                    <div className="font-medium text-white">{log.documentName}</div>
                                    <div className="text-sm text-gray-400">
                                        {log.purpose} • {log.caName}
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className={`text-xs font-medium ${log.action === 'DOWNLOAD' ? 'text-amber-400' : 'text-blue-400'
                                    }`}>
                                    {log.action}
                                </div>
                                <div className="text-xs text-gray-500">{log.accessedAt}</div>
                            </div>
                        </div>
                    ))}
                </div>

                <button className="mt-4 w-full rounded-lg bg-surface-dark py-2 text-sm text-gray-400 hover:text-white">
                    View Full Access History
                </button>
            </div>

            {/* Data Deletion Request */}
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
                <div className="flex items-start gap-4">
                    <div className="rounded-lg bg-red-500/10 p-3">
                        <Trash2 className="h-6 w-6 text-red-400" />
                    </div>
                    <div className="flex-1">
                        <h2 className="text-lg font-semibold text-white">Request Data Deletion</h2>
                        <p className="mt-1 text-sm text-gray-400">
                            Under DPDP Act 2023, you have the right to request deletion of your personal data.
                            Your CA is required to respond within 30 days.
                        </p>
                        <button
                            onClick={handleDeletionRequest}
                            className="mt-4 rounded-lg bg-red-500 px-4 py-2 font-medium text-white hover:bg-red-600"
                        >
                            Request Deletion
                        </button>
                    </div>
                </div>
            </div>

            {/* Deletion Modal */}
            {showDeletionModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-xl bg-surface-light p-6">
                        <h2 className="text-xl font-bold text-white">Confirm Deletion Request</h2>
                        <p className="mt-2 text-gray-400">
                            This will submit a request to {ownerData.caFirmName} to delete all your personal data.
                            They are legally required to respond within 30 days.
                        </p>

                        <div className="mt-4 rounded-lg bg-amber-500/10 p-4 text-sm text-amber-300">
                            <AlertCircle className="mb-2 h-5 w-5" />
                            <strong>Note:</strong> Some documents may be retained if required by law
                            (e.g., tax records for 7 years).
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setShowDeletionModal(false)}
                                className="flex-1 rounded-lg bg-surface-dark py-2 text-gray-400 hover:text-white"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={submitDeletionRequest}
                                className="flex-1 rounded-lg bg-red-500 py-2 font-medium text-white hover:bg-red-600"
                            >
                                Submit Request
                            </button>
                        </div>
                    </div>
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
    color: 'blue' | 'green' | 'amber'
}) {
    const colors = {
        blue: 'bg-blue-500/10 text-blue-500',
        green: 'bg-green-500/10 text-green-500',
        amber: 'bg-amber-500/10 text-amber-500',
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
