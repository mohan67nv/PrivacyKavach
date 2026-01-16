'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
    FileStack,
    Users,
    CheckCircle,
    AlertTriangle,
    Trash2,
    Shield,
    TrendingUp,
    BarChart3,
    Send,
    Award
} from 'lucide-react'

export default function SoloDashboardPage() {
    const router = useRouter()

    // Sample compliance data
    const complianceScore = 91

    const stats = {
        totalDocuments: 256,
        consentsCollected: 198,
        pendingConsents: 8,
        customers: 45,
        erasureRequests: 2
    }

    // Recent activity
    const recentActivity = [
        { id: '1', type: 'consent', description: 'Consent received from +91 98765 XXXXX', time: '5 mins ago', icon: '✅' },
        { id: '2', type: 'vault', description: 'Bank statement auto-vaulted', time: '1 hour ago', icon: '🔒' },
        { id: '3', type: 'erasure', description: 'Erasure request submitted', time: '3 hours ago', icon: '🗑️' },
        { id: '4', type: 'consent', description: 'Consent reminder sent', time: '1 day ago', icon: '📤' },
    ]

    // Pending actions
    const pendingActions = [
        { id: '1', type: 'consent', title: '8 pending consents', description: 'Documents awaiting customer consent', priority: 'medium' },
        { id: '2', type: 'erasure', title: '2 erasure requests', description: 'Pending data deletion approvals', priority: 'high' },
    ]

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Solo Owner Dashboard</h1>
                    <p className="mt-1 text-gray-500">
                        Complete DPDP compliance management for your business
                    </p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => router.push('/dashboard/solo/reports')}
                        className="flex items-center gap-2 rounded-xl bg-gray-100 px-4 py-2 font-medium text-gray-700 transition hover:bg-gray-200"
                    >
                        <BarChart3 className="h-5 w-5" />
                        Reports
                    </button>
                    <button
                        onClick={() => router.push('/dashboard/certificates')}
                        className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 font-medium text-white transition hover:bg-emerald-600 shadow-sm"
                    >
                        <Award className="h-5 w-5" />
                        Get Certificate
                    </button>
                </div>
            </div>

            {/* Compliance Score */}
            <div className="rounded-2xl bg-gradient-to-r from-emerald-50 to-violet-50 border border-emerald-100 p-6">
                <div className="flex items-center gap-6">
                    <div className="relative h-24 w-24">
                        <svg className="h-24 w-24 -rotate-90">
                            <circle
                                cx="48"
                                cy="48"
                                r="40"
                                fill="none"
                                stroke="rgba(16, 185, 129, 0.1)"
                                strokeWidth="8"
                            />
                            <circle
                                cx="48"
                                cy="48"
                                r="40"
                                fill="none"
                                stroke="rgb(16 185 129)"
                                strokeWidth="8"
                                strokeDasharray={`${2 * Math.PI * 40 * (complianceScore / 100)} ${2 * Math.PI * 40}`}
                                className="transition-all duration-500"
                            />
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-emerald-600">
                            {complianceScore}%
                        </span>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900">Compliance Score</h2>
                        <p className="text-gray-500">
                            Excellent! Your business is highly compliant with DPDP 2026.
                        </p>
                        <button className="mt-3 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-600 shadow-sm">
                            View Details →
                        </button>
                    </div>
                </div>
            </div>

            {/* Overview Stats */}
            <div className="grid gap-6 md:grid-cols-5">
                <StatCard
                    icon={<FileStack className="h-5 w-5" />}
                    iconBg="bg-emerald-100"
                    iconColor="text-emerald-600"
                    value={stats.totalDocuments}
                    label="Documents Vaulted"
                />
                <StatCard
                    icon={<CheckCircle className="h-5 w-5" />}
                    iconBg="bg-blue-100"
                    iconColor="text-blue-600"
                    value={stats.consentsCollected}
                    label="Consents Collected"
                />
                <StatCard
                    icon={<AlertTriangle className="h-5 w-5" />}
                    iconBg="bg-amber-100"
                    iconColor="text-amber-600"
                    value={stats.pendingConsents}
                    label="Pending Consents"
                />
                <StatCard
                    icon={<Users className="h-5 w-5" />}
                    iconBg="bg-violet-100"
                    iconColor="text-violet-600"
                    value={stats.customers}
                    label="Customers"
                />
                <StatCard
                    icon={<Trash2 className="h-5 w-5" />}
                    iconBg="bg-red-100"
                    iconColor="text-red-600"
                    value={stats.erasureRequests}
                    label="Erasure Requests"
                />
            </div>

            {/* Pending Actions Alert */}
            {pendingActions.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <div className="flex items-start gap-3">
                        <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
                        <div className="flex-1">
                            <h4 className="font-medium text-amber-900">Actions Required</h4>
                            <div className="mt-2 space-y-2">
                                {pendingActions.map((action) => (
                                    <div key={action.id} className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-amber-800">{action.title}</p>
                                            <p className="text-sm text-amber-700">{action.description}</p>
                                        </div>
                                        <button className="rounded-lg bg-amber-500 px-3 py-1 text-sm font-medium text-white hover:bg-amber-600">
                                            Review
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Quick Actions Grid */}
            <div className="grid gap-4 md:grid-cols-4">
                <QuickAction
                    icon={<Users className="h-6 w-6" />}
                    title="Customers"
                    description="Manage customer data"
                    color="emerald"
                    onClick={() => router.push('/dashboard/solo/customers')}
                />
                <QuickAction
                    icon={<Send className="h-6 w-6" />}
                    title="Send Consent"
                    description="Request via WhatsApp"
                    color="blue"
                    onClick={() => router.push('/dashboard/solo/consent')}
                />
                <QuickAction
                    icon={<Trash2 className="h-6 w-6" />}
                    title="Erasure Requests"
                    description="Handle deletion requests"
                    color="red"
                    onClick={() => router.push('/dashboard/solo/erasure')}
                />
                <QuickAction
                    icon={<Shield className="h-6 w-6" />}
                    title="Vault"
                    description="View secure documents"
                    color="violet"
                    onClick={() => router.push('/dashboard/vault')}
                />
            </div>

            {/* Recent Activity */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                    <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
                    <button className="text-sm font-medium text-emerald-600 hover:text-emerald-700">
                        View All →
                    </button>
                </div>
                <div className="divide-y divide-gray-100">
                    {recentActivity.map((activity) => (
                        <div key={activity.id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition">
                            <div className="flex items-center gap-4">
                                <span className="text-2xl">{activity.icon}</span>
                                <p className="text-gray-700">{activity.description}</p>
                            </div>
                            <span className="text-sm text-gray-400">{activity.time}</span>
                        </div>
                    ))}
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

function QuickAction({
    icon,
    title,
    description,
    color,
    onClick,
}: {
    icon: React.ReactNode
    title: string
    description: string
    color: 'emerald' | 'blue' | 'red' | 'violet'
    onClick: () => void
}) {
    const colors = {
        emerald: 'bg-emerald-100 text-emerald-600 hover:border-emerald-200',
        blue: 'bg-blue-100 text-blue-600 hover:border-blue-200',
        red: 'bg-red-100 text-red-600 hover:border-red-200',
        violet: 'bg-violet-100 text-violet-600 hover:border-violet-200',
    }

    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 text-left transition hover:shadow-md ${colors[color]}`}
        >
            <div className={`rounded-lg p-3 ${colors[color].split(' ').slice(0, 1).join(' ')}`}>
                <span className={colors[color].split(' ').slice(1, 2).join(' ')}>{icon}</span>
            </div>
            <div>
                <h3 className="font-semibold text-gray-900">{title}</h3>
                <p className="text-sm text-gray-500">{description}</p>
            </div>
        </button>
    )
}
