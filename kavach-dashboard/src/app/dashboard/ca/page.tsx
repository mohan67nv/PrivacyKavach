'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
    Building2,
    Users,
    TrendingUp,
    AlertTriangle,
    Plus,
    Search,
    Download,
    Eye,
    FileText,
    Phone,
    Mail,
    MoreVertical,
    Smartphone,
    Globe
} from 'lucide-react'

// Client business type
interface ClientBusiness {
    id: string
    name: string
    gstin: string
    industry: string
    compliance: number
    vaulted: number
    pending: number
    consents: number
    lastActive: string
    status: 'active' | 'pending' | 'inactive'
    hasKavachApp: boolean
    primaryContact: {
        name: string
        phone: string
        email: string
    }
}

export default function CADashboardPage() {
    const router = useRouter()
    const [searchQuery, setSearchQuery] = useState('')
    const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'pending' | 'kavach' | 'non-kavach'>('all')

    // Sample client data - would come from API
    const clients: ClientBusiness[] = [
        {
            id: '1',
            name: 'Sharma Electronics Pvt Ltd',
            gstin: '27AABCS1234B1Z5',
            industry: 'retail',
            compliance: 92,
            vaulted: 156,
            pending: 3,
            consents: 148,
            lastActive: '2 hours ago',
            status: 'active',
            hasKavachApp: true,
            primaryContact: {
                name: 'Rajesh Sharma',
                phone: '+91 98765 43210',
                email: 'rajesh@sharmaelectronics.in'
            }
        },
        {
            id: '2',
            name: 'Patel Steel Works',
            gstin: '24AABCP5678D1Z2',
            industry: 'manufacturing',
            compliance: 78,
            vaulted: 89,
            pending: 12,
            consents: 72,
            lastActive: '1 day ago',
            status: 'active',
            hasKavachApp: false,
            primaryContact: {
                name: 'Mehul Patel',
                phone: '+91 87654 32109',
                email: 'mehul@patelsteel.com'
            }
        },
        {
            id: '3',
            name: 'Gupta Healthcare',
            gstin: '29AABCG9012F1Z8',
            industry: 'healthcare',
            compliance: 95,
            vaulted: 234,
            pending: 1,
            consents: 198,
            lastActive: '5 mins ago',
            status: 'active',
            hasKavachApp: true,
            primaryContact: {
                name: 'Dr. Vinay Gupta',
                phone: '+91 76543 21098',
                email: 'vinay@guptahealthcare.in'
            }
        },
        {
            id: '4',
            name: 'Reddy Textiles',
            gstin: '36AABCR3456H1Z4',
            industry: 'textiles',
            compliance: 65,
            vaulted: 45,
            pending: 28,
            consents: 32,
            lastActive: '3 days ago',
            status: 'active',
            hasKavachApp: false,
            primaryContact: {
                name: 'Suresh Reddy',
                phone: '+91 65432 10987',
                email: 'suresh@reddytextiles.com'
            }
        },
        {
            id: '5',
            name: 'New Client Pending',
            gstin: '07AABCN7890J1Z6',
            industry: 'nbfc',
            compliance: 0,
            vaulted: 0,
            pending: 0,
            consents: 0,
            lastActive: 'Never',
            status: 'pending',
            hasKavachApp: false,
            primaryContact: {
                name: 'Amit Singh',
                phone: '+91 54321 09876',
                email: 'amit@newclient.com'
            }
        },
    ]

    const getComplianceColor = (score: number) => {
        if (score >= 90) return 'text-emerald-700 bg-emerald-100'
        if (score >= 70) return 'text-amber-700 bg-amber-100'
        if (score > 0) return 'text-red-700 bg-red-100'
        return 'text-gray-500 bg-gray-100'
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'active': return 'bg-emerald-100 text-emerald-700'
            case 'pending': return 'bg-amber-100 text-amber-700'
            default: return 'bg-gray-100 text-gray-600'
        }
    }

    // Filter clients
    const filteredClients = clients.filter(client => {
        const matchesSearch = client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            client.gstin.toLowerCase().includes(searchQuery.toLowerCase())
        let matchesFilter = true
        if (filterStatus === 'active') matchesFilter = client.status === 'active'
        else if (filterStatus === 'pending') matchesFilter = client.status === 'pending'
        else if (filterStatus === 'kavach') matchesFilter = client.hasKavachApp
        else if (filterStatus === 'non-kavach') matchesFilter = !client.hasKavachApp
        return matchesSearch && matchesFilter
    })

    // Aggregate stats
    const totalStats = {
        clients: clients.filter(c => c.status === 'active').length,
        kavachClients: clients.filter(c => c.hasKavachApp).length,
        totalVaulted: clients.reduce((sum, c) => sum + c.vaulted, 0),
        totalPending: clients.reduce((sum, c) => sum + c.pending, 0),
        totalConsents: clients.reduce((sum, c) => sum + c.consents, 0),
        avgCompliance: Math.round(
            clients.filter(c => c.status === 'active').reduce((sum, c) => sum + c.compliance, 0) /
            clients.filter(c => c.status === 'active').length
        ),
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">CA Partner Dashboard</h1>
                    <p className="mt-1 text-gray-500">
                        Manage DPDP compliance for all your client businesses
                    </p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 rounded-xl bg-gray-100 px-4 py-2 font-medium text-gray-700 transition hover:bg-gray-200">
                        <Download className="h-5 w-5" />
                        Export All
                    </button>
                    <button
                        onClick={() => router.push('/dashboard/ca/invite')}
                        className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 font-medium text-white transition hover:bg-emerald-600 shadow-sm"
                    >
                        <Plus className="h-5 w-5" />
                        Add Client
                    </button>
                </div>
            </div>

            {/* Overview Stats */}
            <div className="grid gap-6 md:grid-cols-5">
                <StatCard
                    icon={<Building2 className="h-5 w-5" />}
                    iconBg="bg-emerald-100"
                    iconColor="text-emerald-600"
                    value={totalStats.clients}
                    label="Active Clients"
                />
                <StatCard
                    icon={<Smartphone className="h-5 w-5" />}
                    iconBg="bg-violet-100"
                    iconColor="text-violet-600"
                    value={totalStats.kavachClients}
                    label="With Kavach App"
                />
                <StatCard
                    icon={<TrendingUp className="h-5 w-5" />}
                    iconBg="bg-blue-100"
                    iconColor="text-blue-600"
                    value={`${totalStats.avgCompliance}%`}
                    label="Avg Compliance"
                />
                <StatCard
                    icon={<FileText className="h-5 w-5" />}
                    iconBg="bg-cyan-100"
                    iconColor="text-cyan-600"
                    value={totalStats.totalConsents}
                    label="Total Consents"
                />
                <StatCard
                    icon={<AlertTriangle className="h-5 w-5" />}
                    iconBg="bg-amber-100"
                    iconColor="text-amber-600"
                    value={totalStats.totalPending}
                    label="Pending Actions"
                />
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search clients by name or GSTIN..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-gray-900 placeholder-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                    />
                </div>
                <div className="flex gap-2 flex-wrap">
                    {(['all', 'kavach', 'non-kavach', 'pending'] as const).map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(status)}
                            className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${filterStatus === status
                                ? 'bg-emerald-500 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            {status === 'kavach' ? '📱 Kavach App' : status === 'non-kavach' ? '🌐 Web Only' : status}
                        </button>
                    ))}
                </div>
            </div>

            {/* Client List */}
            <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-900">Your Clients ({filteredClients.length})</h2>

                {filteredClients.map((client) => (
                    <div
                        key={client.id}
                        className="group rounded-xl border border-gray-200 bg-white p-6 transition hover:shadow-md hover:border-emerald-200"
                    >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            {/* Client Info */}
                            <div className="flex items-center gap-4">
                                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-100 text-xl font-bold text-emerald-600">
                                    {client.name[0]}
                                </div>
                                <div>
                                    <div className="flex items-center gap-3">
                                        <h3 className="font-semibold text-gray-900">{client.name}</h3>
                                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getStatusBadge(client.status)}`}>
                                            {client.status}
                                        </span>
                                        {client.hasKavachApp ? (
                                            <span className="flex items-center gap-1 rounded-full bg-violet-100 px-2 py-0.5 text-xs font-medium text-violet-700">
                                                <Smartphone className="h-3 w-3" />
                                                Kavach App
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                                                <Globe className="h-3 w-3" />
                                                Web Only
                                            </span>
                                        )}
                                    </div>
                                    <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-gray-500">
                                        <span>{client.gstin}</span>
                                        <span>•</span>
                                        <span className="capitalize">{client.industry}</span>
                                        <span>•</span>
                                        <span>Last active: {client.lastActive}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Stats & Actions */}
                            <div className="flex flex-wrap items-center gap-6">
                                {/* Compliance */}
                                <div className="text-center">
                                    <span
                                        className={`inline-flex rounded-lg px-3 py-1 text-lg font-bold ${getComplianceColor(client.compliance)}`}
                                    >
                                        {client.compliance > 0 ? `${client.compliance}%` : 'N/A'}
                                    </span>
                                    <p className="mt-1 text-xs text-gray-500">Compliance</p>
                                </div>

                                {/* Vaulted */}
                                <div className="text-center">
                                    <p className="text-lg font-bold text-gray-900">{client.vaulted}</p>
                                    <p className="text-xs text-gray-500">Vaulted</p>
                                </div>

                                {/* Consents */}
                                <div className="text-center">
                                    <p className="text-lg font-bold text-gray-900">{client.consents}</p>
                                    <p className="text-xs text-gray-500">Consents</p>
                                </div>

                                {/* Pending */}
                                <div className="text-center">
                                    <p className={`text-lg font-bold ${client.pending > 0 ? 'text-amber-600' : 'text-gray-400'}`}>
                                        {client.pending}
                                    </p>
                                    <p className="text-xs text-gray-500">Pending</p>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => router.push(`/dashboard/ca/clients/${client.id}`)}
                                        className="flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-100"
                                    >
                                        <Eye className="h-4 w-4" />
                                        View
                                    </button>
                                    <button className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                                        <MoreVertical className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Contact Info */}
                        <div className="mt-4 flex items-center gap-6 border-t border-gray-100 pt-4 text-sm text-gray-500">
                            <span className="font-medium text-gray-700">{client.primaryContact.name}</span>
                            <span className="flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                {client.primaryContact.phone}
                            </span>
                            <span className="flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                {client.primaryContact.email}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Data Access Info */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">📊 Your Data Access as CA Partner</h3>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <AccessCard title="PII Inventory" access="Read-only" description="View all vaulted documents for each client" />
                    <AccessCard title="Consent Logs" access="Read-only" description="View consent history and status" />
                    <AccessCard title="Compliance Reports" access="Generate" description="Create ROPA reports for any client" />
                    <AccessCard title="Erasure Requests" access="View & Approve" description="Review and approve data deletion" />
                    <AccessCard title="Staff Members" access="No access" description="Client manages their own staff" locked />
                    <AccessCard title="Billing & Payments" access="No access" description="Handled by client directly" locked />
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

function AccessCard({
    title,
    access,
    description,
    locked = false,
}: {
    title: string
    access: string
    description: string
    locked?: boolean
}) {
    return (
        <div className={`rounded-lg border p-4 ${locked ? 'border-red-200 bg-red-50' : 'border-emerald-200 bg-emerald-50'}`}>
            <div className="flex items-center justify-between">
                <span className="font-medium text-gray-900">{title}</span>
                <span className={`text-xs font-medium ${locked ? 'text-red-600' : 'text-emerald-600'}`}>
                    {access}
                </span>
            </div>
            <p className="mt-1 text-sm text-gray-600">{description}</p>
        </div>
    )
}
