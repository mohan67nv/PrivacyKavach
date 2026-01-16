'use client'

import { useState } from 'react'
import {
    Users,
    Link2,
    Plus,
    Search,
    Copy,
    ExternalLink,
    Clock,
    CheckCircle,
    AlertCircle,
    MoreVertical,
    FileText,
    Trash2
} from 'lucide-react'

interface NonKavachClient {
    id: string
    name: string
    phone: string
    email: string
    gstin?: string
    uploadLink: string
    linkCode: string
    status: 'active' | 'expired' | 'completed'
    documentsUploaded: number
    maxUploads: number
    lastActivity: string
    expiresAt: string
    purpose: string
}

/**
 * Non-Kavach Clients Page
 * 
 * For managing clients who don't have the Kavach app installed.
 * CA can generate upload links for them to upload documents via web.
 */
export default function NonKavachClientsPage() {
    const [searchQuery, setSearchQuery] = useState('')
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [copiedLink, setCopiedLink] = useState<string | null>(null)

    // Mock data
    const clients: NonKavachClient[] = [
        {
            id: '1',
            name: 'Rahul Traders',
            phone: '+91 98765 43210',
            email: 'rahul@traders.com',
            gstin: '29ABCDE1234F1ZH',
            uploadLink: 'https://kavach.in/u/rahul-traders-2024-abc1',
            linkCode: 'rahul-traders-2024-abc1',
            status: 'active',
            documentsUploaded: 3,
            maxUploads: 10,
            lastActivity: '2 hours ago',
            expiresAt: '2024-02-15',
            purpose: 'GST Filing - Q4',
        },
        {
            id: '2',
            name: 'Sharma Jewellers',
            phone: '+91 87654 32109',
            email: 'contact@sharmajewellers.in',
            gstin: '07ABCDE5678G1ZH',
            uploadLink: 'https://kavach.in/u/sharma-jewellers-abc2',
            linkCode: 'sharma-jewellers-abc2',
            status: 'completed',
            documentsUploaded: 8,
            maxUploads: 10,
            lastActivity: '1 day ago',
            expiresAt: '2024-02-10',
            purpose: 'Income Tax Filing',
        },
        {
            id: '3',
            name: 'Patel Diagnostics',
            phone: '+91 76543 21098',
            email: 'admin@pateldiag.com',
            uploadLink: 'https://kavach.in/u/patel-diag-abc3',
            linkCode: 'patel-diag-abc3',
            status: 'expired',
            documentsUploaded: 0,
            maxUploads: 5,
            lastActivity: 'Never',
            expiresAt: '2024-01-01',
            purpose: 'TDS Return',
        },
    ]

    const handleCopyLink = async (link: string, id: string) => {
        await navigator.clipboard.writeText(link)
        setCopiedLink(id)
        setTimeout(() => setCopiedLink(null), 2000)
    }

    const filteredClients = clients.filter(client =>
        client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.phone.includes(searchQuery)
    )

    return (
        <div className="p-6">
            {/* Header */}
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Non-Kavach Clients</h1>
                    <p className="text-gray-400">
                        Manage clients who upload via web links instead of the app
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 font-medium text-white hover:bg-primary-600"
                >
                    <Plus className="h-5 w-5" />
                    Generate Upload Link
                </button>
            </div>

            {/* Stats */}
            <div className="mb-8 grid gap-4 sm:grid-cols-3">
                <StatCard
                    icon={<Users className="h-6 w-6" />}
                    value="12"
                    label="Non-App Clients"
                    color="blue"
                />
                <StatCard
                    icon={<Link2 className="h-6 w-6" />}
                    value="8"
                    label="Active Links"
                    color="green"
                />
                <StatCard
                    icon={<FileText className="h-6 w-6" />}
                    value="47"
                    label="Documents Uploaded"
                    color="purple"
                />
            </div>

            {/* Search */}
            <div className="mb-6 flex items-center gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search clients..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-lg border border-border bg-surface-light py-2 pl-10 pr-4 text-white placeholder-gray-500 focus:border-primary-500 focus:outline-none"
                    />
                </div>
                <select className="rounded-lg border border-border bg-surface-light px-4 py-2 text-white">
                    <option>All Status</option>
                    <option>Active</option>
                    <option>Completed</option>
                    <option>Expired</option>
                </select>
            </div>

            {/* Client List */}
            <div className="space-y-4">
                {filteredClients.map((client) => (
                    <div
                        key={client.id}
                        className="rounded-xl border border-border bg-surface-light p-6"
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <div className="flex items-center gap-3">
                                    <h3 className="text-lg font-semibold text-white">
                                        {client.name}
                                    </h3>
                                    <StatusBadge status={client.status} />
                                </div>
                                <p className="text-sm text-gray-400">{client.purpose}</p>
                            </div>
                            <button className="rounded p-1 hover:bg-surface-dark">
                                <MoreVertical className="h-5 w-5 text-gray-400" />
                            </button>
                        </div>

                        <div className="mt-4 grid gap-4 sm:grid-cols-4">
                            <div>
                                <span className="text-xs text-gray-500">Phone</span>
                                <p className="text-sm text-white">{client.phone}</p>
                            </div>
                            <div>
                                <span className="text-xs text-gray-500">Email</span>
                                <p className="text-sm text-white">{client.email}</p>
                            </div>
                            <div>
                                <span className="text-xs text-gray-500">Documents</span>
                                <p className="text-sm text-white">
                                    {client.documentsUploaded} / {client.maxUploads}
                                </p>
                            </div>
                            <div>
                                <span className="text-xs text-gray-500">Last Activity</span>
                                <p className="text-sm text-white">{client.lastActivity}</p>
                            </div>
                        </div>

                        {/* Upload Link Section */}
                        <div className="mt-4 rounded-lg bg-surface-dark p-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-sm text-gray-400">
                                    <Link2 className="h-4 w-4" />
                                    <span className="font-mono">{client.linkCode}</span>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleCopyLink(client.uploadLink, client.id)}
                                        className="flex items-center gap-1 rounded bg-surface-light px-3 py-1 text-sm text-white hover:bg-border"
                                    >
                                        {copiedLink === client.id ? (
                                            <>
                                                <CheckCircle className="h-4 w-4 text-green-500" />
                                                Copied!
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="h-4 w-4" />
                                                Copy Link
                                            </>
                                        )}
                                    </button>
                                    <a
                                        href={client.uploadLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-1 rounded bg-surface-light px-3 py-1 text-sm text-white hover:bg-border"
                                    >
                                        <ExternalLink className="h-4 w-4" />
                                        Open
                                    </a>
                                </div>
                            </div>
                            {client.status === 'active' && (
                                <div className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                                    <Clock className="h-3 w-3" />
                                    Expires: {client.expiresAt}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Empty State */}
            {filteredClients.length === 0 && (
                <div className="rounded-xl border border-border bg-surface-light py-16 text-center">
                    <Users className="mx-auto h-12 w-12 text-gray-500" />
                    <h3 className="mt-4 text-lg font-medium text-white">No clients found</h3>
                    <p className="text-gray-400">
                        Generate an upload link for clients without the Kavach app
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
    color: 'blue' | 'green' | 'purple'
}) {
    const colors = {
        blue: 'bg-blue-500/10 text-blue-500',
        green: 'bg-green-500/10 text-green-500',
        purple: 'bg-purple-500/10 text-purple-500',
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

function StatusBadge({ status }: { status: 'active' | 'expired' | 'completed' }) {
    const styles = {
        active: 'bg-green-500/10 text-green-500',
        completed: 'bg-blue-500/10 text-blue-500',
        expired: 'bg-red-500/10 text-red-500',
    }

    const icons = {
        active: <div className="h-2 w-2 animate-pulse rounded-full bg-green-500" />,
        completed: <CheckCircle className="h-3 w-3" />,
        expired: <AlertCircle className="h-3 w-3" />,
    }

    return (
        <span className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${styles[status]}`}>
            {icons[status]}
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    )
}
