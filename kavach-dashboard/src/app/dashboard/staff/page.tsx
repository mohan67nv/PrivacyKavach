'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
    Users,
    FileStack,
    Upload,
    CheckCircle,
    Clock,
    AlertTriangle,
    Search,
    Eye,
    Send
} from 'lucide-react'

export default function StaffDashboardPage() {
    const router = useRouter()
    const [searchQuery, setSearchQuery] = useState('')

    // Sample assigned clients
    const assignedClients = [
        { id: '1', name: 'Sharma Electronics', vaulted: 45, pending: 2, lastAction: '2 hours ago' },
        { id: '2', name: 'Patel Steel Works', vaulted: 32, pending: 5, lastAction: '1 day ago' },
        { id: '3', name: 'Gupta Healthcare', vaulted: 78, pending: 1, lastAction: '30 mins ago' },
    ]

    // My recent uploads
    const myUploads = [
        { id: '1', filename: 'Aadhaar_card.pdf', client: 'Sharma Electronics', status: 'pending_consent', uploadedAt: '10 mins ago' },
        { id: '2', filename: 'PAN_verification.jpg', client: 'Gupta Healthcare', status: 'consent_granted', uploadedAt: '2 hours ago' },
        { id: '3', filename: 'Bank_statement.pdf', client: 'Patel Steel Works', status: 'pending_consent', uploadedAt: '1 day ago' },
    ]

    const stats = {
        assignedClients: assignedClients.length,
        totalUploads: 156,
        pendingConsents: 8,
        completedToday: 12
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Staff Dashboard</h1>
                <p className="mt-1 text-gray-500">
                    Manage your assigned clients and document uploads
                </p>
            </div>

            {/* Overview Stats */}
            <div className="grid gap-6 md:grid-cols-4">
                <StatCard
                    icon={<Users className="h-5 w-5" />}
                    iconBg="bg-emerald-100"
                    iconColor="text-emerald-600"
                    value={stats.assignedClients}
                    label="Assigned Clients"
                />
                <StatCard
                    icon={<FileStack className="h-5 w-5" />}
                    iconBg="bg-blue-100"
                    iconColor="text-blue-600"
                    value={stats.totalUploads}
                    label="Total Uploads"
                />
                <StatCard
                    icon={<Clock className="h-5 w-5" />}
                    iconBg="bg-amber-100"
                    iconColor="text-amber-600"
                    value={stats.pendingConsents}
                    label="Pending Consents"
                />
                <StatCard
                    icon={<CheckCircle className="h-5 w-5" />}
                    iconBg="bg-violet-100"
                    iconColor="text-violet-600"
                    value={stats.completedToday}
                    label="Completed Today"
                />
            </div>

            {/* Quick Actions */}
            <div className="grid gap-4 md:grid-cols-3">
                <button
                    onClick={() => router.push('/dashboard/staff/upload')}
                    className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-6 text-left transition hover:shadow-md hover:border-emerald-200"
                >
                    <div className="rounded-lg bg-emerald-100 p-3">
                        <Upload className="h-6 w-6 text-emerald-600" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-900">Upload Document</h3>
                        <p className="text-sm text-gray-500">Add new PII document for a client</p>
                    </div>
                </button>
                <button
                    onClick={() => router.push('/dashboard/staff/consent')}
                    className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-6 text-left transition hover:shadow-md hover:border-blue-200"
                >
                    <div className="rounded-lg bg-blue-100 p-3">
                        <Send className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-900">Send Consent Request</h3>
                        <p className="text-sm text-gray-500">Request consent via WhatsApp</p>
                    </div>
                </button>
                <button
                    onClick={() => router.push('/dashboard/vault')}
                    className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-6 text-left transition hover:shadow-md hover:border-violet-200"
                >
                    <div className="rounded-lg bg-violet-100 p-3">
                        <Eye className="h-6 w-6 text-violet-600" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-900">View Vault</h3>
                        <p className="text-sm text-gray-500">Access document vault</p>
                    </div>
                </button>
            </div>

            {/* Two Column Layout */}
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Assigned Clients */}
                <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                        <h2 className="text-lg font-semibold text-gray-900">My Assigned Clients</h2>
                        <button
                            onClick={() => router.push('/dashboard/staff/clients')}
                            className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
                        >
                            View All →
                        </button>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {assignedClients.map((client) => (
                            <div key={client.id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-sm font-bold text-emerald-600">
                                        {client.name[0]}
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900">{client.name}</p>
                                        <p className="text-sm text-gray-500">Last action: {client.lastAction}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="text-right">
                                        <p className="font-medium text-gray-900">{client.vaulted}</p>
                                        <p className="text-xs text-gray-500">Vaulted</p>
                                    </div>
                                    {client.pending > 0 && (
                                        <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-700">
                                            {client.pending} pending
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* My Recent Uploads */}
                <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                        <h2 className="text-lg font-semibold text-gray-900">My Recent Uploads</h2>
                        <button
                            onClick={() => router.push('/dashboard/staff/my-uploads')}
                            className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
                        >
                            View All →
                        </button>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {myUploads.map((upload) => (
                            <div key={upload.id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-gray-100 p-2">
                                        <FileStack className="h-5 w-5 text-gray-600" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900">{upload.filename}</p>
                                        <p className="text-sm text-gray-500">{upload.client} • {upload.uploadedAt}</p>
                                    </div>
                                </div>
                                <span className={`rounded-full px-2 py-1 text-xs font-medium ${upload.status === 'consent_granted'
                                        ? 'bg-emerald-100 text-emerald-700'
                                        : 'bg-amber-100 text-amber-700'
                                    }`}>
                                    {upload.status === 'consent_granted' ? 'Consented' : 'Pending'}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Notice */}
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                        <h4 className="font-medium text-blue-900">Limited Access</h4>
                        <p className="mt-1 text-sm text-blue-700">
                            As a staff member, you have access to assigned clients only.
                            Contact your CA admin if you need access to additional clients.
                        </p>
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
