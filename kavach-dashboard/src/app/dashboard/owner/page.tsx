'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
    Eye,
    FileStack,
    Users,
    Upload,
    Shield,
    Clock,
    AlertTriangle,
    CheckCircle,
    TrendingUp,
    MessageSquare
} from 'lucide-react'

export default function OwnerDashboardPage() {
    const router = useRouter()

    // Sample CA access logs - KEY FEATURE: Transparency for business owners
    const caAccessLogs = [
        { id: '1', caName: 'Anil Sharma, CA', action: 'Viewed', document: 'PAN_card.pdf', timestamp: '2 hours ago' },
        { id: '2', caName: 'Anil Sharma, CA', action: 'Downloaded', document: 'GST_returns_Q3.pdf', timestamp: '1 day ago' },
        { id: '3', caName: 'Priya Verma (Staff)', action: 'Viewed', document: 'Aadhaar_verification.jpg', timestamp: '2 days ago' },
        { id: '4', caName: 'Anil Sharma, CA', action: 'Generated Report', document: 'ROPA_Report_2026.pdf', timestamp: '3 days ago' },
    ]

    // Sample vault summary
    const vaultSummary = [
        { type: 'Aadhaar Cards', count: 45, icon: '🆔' },
        { type: 'PAN Cards', count: 38, icon: '💳' },
        { type: 'Bank Statements', count: 23, icon: '🏦' },
        { type: 'Other Documents', count: 15, icon: '📄' },
    ]

    const stats = {
        totalDocuments: 121,
        pendingConsents: 5,
        customers: 89,
        complianceScore: 88
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Business Owner Dashboard</h1>
                    <p className="mt-1 text-gray-500">
                        Monitor your DPDP compliance and CA partner access
                    </p>
                </div>
                <button
                    onClick={() => router.push('/dashboard/owner/upload')}
                    className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 font-medium text-white transition hover:bg-emerald-600 shadow-sm"
                >
                    <Upload className="h-5 w-5" />
                    Upload to CA
                </button>
            </div>

            {/* Overview Stats */}
            <div className="grid gap-6 md:grid-cols-4">
                <StatCard
                    icon={<FileStack className="h-5 w-5" />}
                    iconBg="bg-emerald-100"
                    iconColor="text-emerald-600"
                    value={stats.totalDocuments}
                    label="Documents in Vault"
                />
                <StatCard
                    icon={<Clock className="h-5 w-5" />}
                    iconBg="bg-amber-100"
                    iconColor="text-amber-600"
                    value={stats.pendingConsents}
                    label="Pending Consents"
                />
                <StatCard
                    icon={<Users className="h-5 w-5" />}
                    iconBg="bg-blue-100"
                    iconColor="text-blue-600"
                    value={stats.customers}
                    label="Your Customers"
                />
                <StatCard
                    icon={<TrendingUp className="h-5 w-5" />}
                    iconBg="bg-violet-100"
                    iconColor="text-violet-600"
                    value={`${stats.complianceScore}%`}
                    label="Compliance Score"
                />
            </div>

            {/* CA Access Logs - KEY TRANSPARENCY FEATURE */}
            <div className="rounded-xl border border-violet-200 bg-gradient-to-r from-violet-50 to-white shadow-sm">
                <div className="flex items-center justify-between border-b border-violet-100 px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-violet-100 p-2">
                            <Eye className="h-5 w-5 text-violet-600" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">CA Access Logs</h2>
                            <p className="text-sm text-gray-500">See when your CA partner accessed your data</p>
                        </div>
                    </div>
                    <button
                        onClick={() => router.push('/dashboard/owner/ca-access')}
                        className="text-sm font-medium text-violet-600 hover:text-violet-700"
                    >
                        View Full History →
                    </button>
                </div>
                <div className="divide-y divide-gray-100">
                    {caAccessLogs.map((log) => (
                        <div key={log.id} className="flex items-center justify-between px-6 py-4 hover:bg-violet-50/50 transition">
                            <div className="flex items-center gap-4">
                                <div className={`rounded-full p-2 ${log.action === 'Downloaded'
                                        ? 'bg-amber-100'
                                        : log.action === 'Generated Report'
                                            ? 'bg-blue-100'
                                            : 'bg-gray-100'
                                    }`}>
                                    <Eye className={`h-4 w-4 ${log.action === 'Downloaded'
                                            ? 'text-amber-600'
                                            : log.action === 'Generated Report'
                                                ? 'text-blue-600'
                                                : 'text-gray-600'
                                        }`} />
                                </div>
                                <div>
                                    <p className="font-medium text-gray-900">
                                        <span className="text-violet-700">{log.caName}</span> {log.action.toLowerCase()}
                                    </p>
                                    <p className="text-sm text-gray-500">{log.document}</p>
                                </div>
                            </div>
                            <span className="text-sm text-gray-400">{log.timestamp}</span>
                        </div>
                    ))}
                </div>
                <div className="border-t border-violet-100 bg-violet-50/50 px-6 py-3 rounded-b-xl">
                    <p className="text-sm text-violet-700">
                        ℹ️ All access by your CA partner is logged for transparency and compliance.
                    </p>
                </div>
            </div>

            {/* Two Column Layout */}
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Vault Summary */}
                <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                        <h2 className="text-lg font-semibold text-gray-900">Vault Summary</h2>
                        <button
                            onClick={() => router.push('/dashboard/vault')}
                            className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
                        >
                            Open Vault →
                        </button>
                    </div>
                    <div className="p-6">
                        <div className="space-y-4">
                            {vaultSummary.map((item) => (
                                <div key={item.type} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl">{item.icon}</span>
                                        <span className="text-gray-700">{item.type}</span>
                                    </div>
                                    <span className="font-semibold text-gray-900">{item.count}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="border-b border-gray-100 px-6 py-4">
                        <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
                    </div>
                    <div className="p-4 space-y-3">
                        <button
                            onClick={() => router.push('/dashboard/owner/upload')}
                            className="flex w-full items-center gap-4 rounded-lg border border-gray-200 p-4 text-left transition hover:bg-gray-50"
                        >
                            <Upload className="h-5 w-5 text-emerald-600" />
                            <div>
                                <p className="font-medium text-gray-900">Upload Document to CA</p>
                                <p className="text-sm text-gray-500">Share documents with your CA partner</p>
                            </div>
                        </button>
                        <button
                            onClick={() => router.push('/dashboard/owner/customers')}
                            className="flex w-full items-center gap-4 rounded-lg border border-gray-200 p-4 text-left transition hover:bg-gray-50"
                        >
                            <Users className="h-5 w-5 text-blue-600" />
                            <div>
                                <p className="font-medium text-gray-900">Manage Customers</p>
                                <p className="text-sm text-gray-500">View your customer PII inventory</p>
                            </div>
                        </button>
                        <button
                            onClick={() => router.push('/dashboard/owner/messages')}
                            className="flex w-full items-center gap-4 rounded-lg border border-gray-200 p-4 text-left transition hover:bg-gray-50"
                        >
                            <MessageSquare className="h-5 w-5 text-violet-600" />
                            <div>
                                <p className="font-medium text-gray-900">Message CA</p>
                                <p className="text-sm text-gray-500">Send a message to your CA partner</p>
                            </div>
                        </button>
                        <button
                            onClick={() => router.push('/dashboard/certificates')}
                            className="flex w-full items-center gap-4 rounded-lg border border-gray-200 p-4 text-left transition hover:bg-gray-50"
                        >
                            <Shield className="h-5 w-5 text-amber-600" />
                            <div>
                                <p className="font-medium text-gray-900">Compliance Certificates</p>
                                <p className="text-sm text-gray-500">Download your compliance badges</p>
                            </div>
                        </button>
                    </div>
                </div>
            </div>

            {/* Your CA Partner */}
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-xl font-bold text-emerald-600">
                            AS
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900">Anil Sharma, CA</h3>
                            <p className="text-sm text-gray-600">Your DPDP Compliance Partner</p>
                            <p className="text-sm text-emerald-600">License: ICAI-123456</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button className="rounded-lg bg-white px-4 py-2 font-medium text-gray-700 shadow-sm hover:bg-gray-50">
                            View Profile
                        </button>
                        <button className="rounded-lg bg-emerald-500 px-4 py-2 font-medium text-white hover:bg-emerald-600">
                            Contact
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

function StatCard({
    icon,
    iconBg,
    iconColor,
    value,
    label,
}: {
    icon: React.ReactNode
    iconBg: string
    iconColor: string
    value: number | string
    label: string
}) {
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <div className={`mb-3 inline-flex rounded-lg p-2.5 ${iconBg}`}>
                <span className={iconColor}>{icon}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="mt-1 text-sm text-gray-500">{label}</p>
        </div>
    )
}
