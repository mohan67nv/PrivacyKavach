'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
    ArrowLeft,
    Search,
    Building2,
    Users,
    Phone,
    Mail,
    Eye,
    EyeOff,
    Edit,
    Trash2,
    Send,
    CheckCircle,
    Clock,
    XCircle,
    Bell,
    Lock,
    Unlock,
    RefreshCw,
    MoreVertical,
    Plus,
    Download,
    Filter
} from 'lucide-react'

// Client with permission status
interface ClientWithPermission {
    id: string
    businessName: string
    gstin: string
    industry: string
    ownerName: string
    phone: string
    email: string
    status: 'active' | 'pending' | 'inactive'
    permissionStatus: 'granted' | 'pending' | 'not_requested' | 'revoked'
    permissionRequestedAt?: string
    permissionGrantedAt?: string
    lastActive?: string
    // Visible only when permission granted
    complianceScore?: number
    totalDocuments?: number
    pendingConsents?: number
}

export default function ClientManagementPage() {
    const router = useRouter()
    const [searchQuery, setSearchQuery] = useState('')
    const [filterStatus, setFilterStatus] = useState<'all' | 'granted' | 'pending' | 'not_requested'>('all')
    const [selectedClient, setSelectedClient] = useState<string | null>(null)
    const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null)
    const [showEditModal, setShowEditModal] = useState<ClientWithPermission | null>(null)
    const [sendingRequest, setSendingRequest] = useState<string | null>(null)

    // Sample clients data with permission status
    const [clients, setClients] = useState<ClientWithPermission[]>([
        {
            id: '1',
            businessName: 'Sharma Electronics Pvt Ltd',
            gstin: '27AABCS1234B1Z5',
            industry: 'Retail',
            ownerName: 'Rajesh Sharma',
            phone: '+91 98765 43210',
            email: 'rajesh@sharmaelectronics.in',
            status: 'active',
            permissionStatus: 'granted',
            permissionGrantedAt: '2024-01-15',
            lastActive: '2 hours ago',
            complianceScore: 92,
            totalDocuments: 156,
            pendingConsents: 3,
        },
        {
            id: '2',
            businessName: 'Patel Steel Works',
            gstin: '24AABCP5678D1Z2',
            industry: 'Manufacturing',
            ownerName: 'Mehul Patel',
            phone: '+91 87654 32109',
            email: 'mehul@patelsteel.com',
            status: 'active',
            permissionStatus: 'pending',
            permissionRequestedAt: '2024-01-18',
            lastActive: '1 day ago',
        },
        {
            id: '3',
            businessName: 'Gupta Healthcare',
            gstin: '29AABCG9012F1Z8',
            industry: 'Healthcare',
            ownerName: 'Dr. Vinay Gupta',
            phone: '+91 76543 21098',
            email: 'vinay@guptahealthcare.in',
            status: 'active',
            permissionStatus: 'granted',
            permissionGrantedAt: '2024-01-10',
            lastActive: '5 mins ago',
            complianceScore: 95,
            totalDocuments: 234,
            pendingConsents: 1,
        },
        {
            id: '4',
            businessName: 'Kumar Traders',
            gstin: '27AABCK3456G1Z9',
            industry: 'Trading',
            ownerName: 'Amit Kumar',
            phone: '+91 65432 10987',
            email: 'amit@kumartraders.in',
            status: 'pending',
            permissionStatus: 'not_requested',
        },
        {
            id: '5',
            businessName: 'Reddy Textiles',
            gstin: '36AABCR7890H1Z3',
            industry: 'Manufacturing',
            ownerName: 'Suresh Reddy',
            phone: '+91 54321 09876',
            email: 'suresh@reddytextiles.com',
            status: 'active',
            permissionStatus: 'revoked',
            permissionRequestedAt: '2024-01-05',
            lastActive: '1 week ago',
        },
    ])

    const getPermissionBadge = (status: string) => {
        switch (status) {
            case 'granted':
                return (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
                        <Unlock className="h-3 w-3" />
                        Access Granted
                    </span>
                )
            case 'pending':
                return (
                    <span className="flex items-center gap-1 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-400">
                        <Clock className="h-3 w-3" />
                        Awaiting Permission
                    </span>
                )
            case 'revoked':
                return (
                    <span className="flex items-center gap-1 rounded-full bg-red-500/10 px-3 py-1 text-xs font-medium text-red-400">
                        <XCircle className="h-3 w-3" />
                        Permission Revoked
                    </span>
                )
            default:
                return (
                    <span className="flex items-center gap-1 rounded-full bg-gray-500/10 px-3 py-1 text-xs font-medium text-gray-400">
                        <Lock className="h-3 w-3" />
                        Not Requested
                    </span>
                )
        }
    }

    const handleSendPermissionRequest = async (clientId: string) => {
        setSendingRequest(clientId)
        await new Promise((r) => setTimeout(r, 1500))

        // Update client permission status
        setClients((prev) =>
            prev.map((c) =>
                c.id === clientId
                    ? { ...c, permissionStatus: 'pending', permissionRequestedAt: new Date().toISOString().split('T')[0] }
                    : c
            )
        )
        setSendingRequest(null)
        // TODO: Show success toast
    }

    const handleDeleteClient = (clientId: string) => {
        setClients((prev) => prev.filter((c) => c.id !== clientId))
        setShowDeleteModal(null)
    }

    const filteredClients = clients.filter((client) => {
        const matchesSearch =
            client.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            client.ownerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            client.gstin.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesFilter =
            filterStatus === 'all' || client.permissionStatus === filterStatus
        return matchesSearch && matchesFilter
    })

    const stats = {
        total: clients.length,
        granted: clients.filter((c) => c.permissionStatus === 'granted').length,
        pending: clients.filter((c) => c.permissionStatus === 'pending').length,
        notRequested: clients.filter((c) => c.permissionStatus === 'not_requested').length,
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.push('/dashboard/ca')}
                        className="rounded-lg p-2 text-gray-400 hover:bg-surface-light hover:text-white"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold">Client Management</h1>
                        <p className="mt-1 text-gray-400">
                            Manage clients, request data access permissions, and view compliance data
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => router.push('/dashboard/ca/invite')}
                    className="flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2 font-medium text-white transition hover:bg-primary-600"
                >
                    <Plus className="h-5 w-5" />
                    Add Client
                </button>
            </div>

            {/* Permission Workflow Explanation */}
            <div className="rounded-xl border border-primary-500/30 bg-primary-500/5 p-4">
                <h3 className="mb-2 font-semibold text-primary-300">How Permission Works</h3>
                <p className="text-sm text-gray-400">
                    1. Add a client → 2. Send permission request via WhatsApp → 3. Client grants/denies access →
                    4. Once granted, you can view their compliance data (metadata only, not document content)
                </p>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <button
                    onClick={() => setFilterStatus('all')}
                    className={`bento-card text-left transition ${filterStatus === 'all' ? 'ring-2 ring-primary-500' : ''}`}
                >
                    <div className="text-gray-400">Total Clients</div>
                    <div className="text-3xl font-bold">{stats.total}</div>
                </button>
                <button
                    onClick={() => setFilterStatus('granted')}
                    className={`bento-card text-left transition ${filterStatus === 'granted' ? 'ring-2 ring-emerald-500' : ''}`}
                >
                    <div className="text-gray-400">Access Granted</div>
                    <div className="text-3xl font-bold text-emerald-400">{stats.granted}</div>
                </button>
                <button
                    onClick={() => setFilterStatus('pending')}
                    className={`bento-card text-left transition ${filterStatus === 'pending' ? 'ring-2 ring-amber-500' : ''}`}
                >
                    <div className="text-gray-400">Awaiting Permission</div>
                    <div className="text-3xl font-bold text-amber-400">{stats.pending}</div>
                </button>
                <button
                    onClick={() => setFilterStatus('not_requested')}
                    className={`bento-card text-left transition ${filterStatus === 'not_requested' ? 'ring-2 ring-gray-500' : ''}`}
                >
                    <div className="text-gray-400">Not Requested</div>
                    <div className="text-3xl font-bold text-gray-400">{stats.notRequested}</div>
                </button>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                    type="text"
                    placeholder="Search by business name, owner, or GSTIN..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface-light py-3 pl-10 pr-4 focus:border-primary-500 focus:outline-none"
                />
            </div>

            {/* Client List */}
            <div className="space-y-4">
                {filteredClients.map((client) => (
                    <div
                        key={client.id}
                        className={`rounded-xl border p-5 transition ${client.permissionStatus === 'granted'
                                ? 'border-emerald-500/30 bg-emerald-500/5'
                                : client.permissionStatus === 'pending'
                                    ? 'border-amber-500/30 bg-amber-500/5'
                                    : client.permissionStatus === 'revoked'
                                        ? 'border-red-500/30 bg-red-500/5'
                                        : 'border-border bg-surface-light'
                            }`}
                    >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            {/* Client Info */}
                            <div className="flex items-start gap-4">
                                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary-500/10 text-lg font-bold text-primary-400">
                                    {client.businessName.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold">{client.businessName}</h3>
                                    <p className="text-sm text-gray-400">{client.gstin} • {client.industry}</p>
                                    <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                                        <span className="flex items-center gap-1 text-gray-400">
                                            <Users className="h-4 w-4" />
                                            {client.ownerName}
                                        </span>
                                        <span className="flex items-center gap-1 text-gray-400">
                                            <Phone className="h-4 w-4" />
                                            {client.phone}
                                        </span>
                                        <span className="flex items-center gap-1 text-gray-400">
                                            <Mail className="h-4 w-4" />
                                            {client.email}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Permission Status & Actions */}
                            <div className="flex flex-col items-end gap-3">
                                {getPermissionBadge(client.permissionStatus)}

                                {/* Data visible only when permission granted */}
                                {client.permissionStatus === 'granted' && (
                                    <div className="flex items-center gap-4 text-sm">
                                        <div className="text-center">
                                            <span className="text-2xl font-bold text-emerald-400">{client.complianceScore}%</span>
                                            <p className="text-xs text-gray-500">Compliance</p>
                                        </div>
                                        <div className="text-center">
                                            <span className="text-2xl font-bold">{client.totalDocuments}</span>
                                            <p className="text-xs text-gray-500">Documents</p>
                                        </div>
                                        <div className="text-center">
                                            <span className="text-2xl font-bold text-amber-400">{client.pendingConsents}</span>
                                            <p className="text-xs text-gray-500">Pending</p>
                                        </div>
                                    </div>
                                )}

                                {/* Actions */}
                                <div className="flex gap-2">
                                    {client.permissionStatus === 'not_requested' && (
                                        <button
                                            onClick={() => handleSendPermissionRequest(client.id)}
                                            disabled={sendingRequest === client.id}
                                            className="flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-600 disabled:opacity-50"
                                        >
                                            {sendingRequest === client.id ? (
                                                <RefreshCw className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <Send className="h-4 w-4" />
                                            )}
                                            Request Permission
                                        </button>
                                    )}
                                    {client.permissionStatus === 'pending' && (
                                        <button
                                            onClick={() => handleSendPermissionRequest(client.id)}
                                            disabled={sendingRequest === client.id}
                                            className="flex items-center gap-2 rounded-lg bg-amber-500/10 px-4 py-2 text-sm font-medium text-amber-400 transition hover:bg-amber-500/20"
                                        >
                                            {sendingRequest === client.id ? (
                                                <RefreshCw className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <Bell className="h-4 w-4" />
                                            )}
                                            Send Reminder
                                        </button>
                                    )}
                                    {client.permissionStatus === 'revoked' && (
                                        <button
                                            onClick={() => handleSendPermissionRequest(client.id)}
                                            disabled={sendingRequest === client.id}
                                            className="flex items-center gap-2 rounded-lg bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/20"
                                        >
                                            {sendingRequest === client.id ? (
                                                <RefreshCw className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <Send className="h-4 w-4" />
                                            )}
                                            Re-request Access
                                        </button>
                                    )}
                                    {client.permissionStatus === 'granted' && (
                                        <button
                                            onClick={() => router.push(`/dashboard/ca/clients/${client.id}`)}
                                            className="flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-600"
                                        >
                                            <Eye className="h-4 w-4" />
                                            View Data
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setShowEditModal(client)}
                                        className="rounded-lg bg-surface-lighter p-2 text-gray-400 transition hover:text-white"
                                    >
                                        <Edit className="h-4 w-4" />
                                    </button>
                                    <button
                                        onClick={() => setShowDeleteModal(client.id)}
                                        className="rounded-lg bg-surface-lighter p-2 text-gray-400 transition hover:bg-red-500/10 hover:text-red-400"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {filteredClients.length === 0 && (
                    <div className="py-12 text-center text-gray-400">
                        <Building2 className="mx-auto mb-4 h-12 w-12 opacity-50" />
                        <p>No clients match your search</p>
                    </div>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-surface-light p-6">
                        <h2 className="mb-2 text-xl font-bold text-white">Remove Client?</h2>
                        <p className="mb-6 text-gray-400">
                            This will remove the client from your list. They will need to be re-invited to be added again.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowDeleteModal(null)}
                                className="flex-1 rounded-lg bg-surface-lighter py-2 font-medium text-gray-400 transition hover:text-white"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleDeleteClient(showDeleteModal)}
                                className="flex-1 rounded-lg bg-red-500 py-2 font-medium text-white transition hover:bg-red-600"
                            >
                                Remove Client
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {showEditModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-surface-light p-6">
                        <h2 className="mb-4 text-xl font-bold text-white">Edit Client</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm text-gray-400">Business Name</label>
                                <input
                                    type="text"
                                    defaultValue={showEditModal.businessName}
                                    className="w-full rounded-lg border border-border bg-surface-dark px-4 py-2 focus:border-primary-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm text-gray-400">Owner Name</label>
                                <input
                                    type="text"
                                    defaultValue={showEditModal.ownerName}
                                    className="w-full rounded-lg border border-border bg-surface-dark px-4 py-2 focus:border-primary-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm text-gray-400">Phone</label>
                                <input
                                    type="tel"
                                    defaultValue={showEditModal.phone}
                                    className="w-full rounded-lg border border-border bg-surface-dark px-4 py-2 focus:border-primary-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm text-gray-400">Email</label>
                                <input
                                    type="email"
                                    defaultValue={showEditModal.email}
                                    className="w-full rounded-lg border border-border bg-surface-dark px-4 py-2 focus:border-primary-500 focus:outline-none"
                                />
                            </div>
                        </div>
                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setShowEditModal(null)}
                                className="flex-1 rounded-lg bg-surface-lighter py-2 font-medium text-gray-400 transition hover:text-white"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => setShowEditModal(null)}
                                className="flex-1 rounded-lg bg-primary-500 py-2 font-medium text-white transition hover:bg-primary-600"
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
