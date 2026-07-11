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
import { useTheme } from '@/lib/theme-context'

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
    const { colors } = useTheme()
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

    const getComplianceStyle = (score: number) => {
        if (score >= 90) return { bg: `${colors.success}20`, color: colors.success }
        if (score >= 70) return { bg: `${colors.warning}20`, color: colors.warning }
        if (score > 0) return { bg: `${colors.error}20`, color: colors.error }
        return { bg: colors.surfaceAlt, color: colors.textMuted }
    }

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'active': return { bg: `${colors.success}20`, color: colors.success }
            case 'pending': return { bg: `${colors.warning}20`, color: colors.warning }
            default: return { bg: colors.surfaceAlt, color: colors.textMuted }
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
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 style={{ color: colors.textPrimary, fontSize: 20, fontWeight: 600 }}>
                        CA Partner Dashboard
                    </h1>
                    <p style={{ color: colors.textSecondary, fontSize: 13, marginTop: 4 }}>
                        Manage DPDP compliance for all your client businesses
                    </p>
                </div>
                <div className="flex gap-2">
                    <button
                        style={{
                            backgroundColor: colors.surfaceAlt,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 6,
                            padding: '8px 14px',
                            fontSize: 12,
                            color: colors.textSecondary,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                        }}
                        className="hover:opacity-80 transition-opacity"
                    >
                        <Download className="h-3.5 w-3.5" />
                        Export
                    </button>
                    <button
                        onClick={() => router.push('/dashboard/ca/invite')}
                        style={{
                            backgroundColor: colors.accent,
                            borderRadius: 6,
                            padding: '8px 14px',
                            fontSize: 12,
                            color: colors.accentContrast,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                        }}
                        className="hover:opacity-90 transition-opacity"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        Add Client
                    </button>
                </div>
            </div>

            {/* Overview Stats */}
            <div className="grid gap-4 grid-cols-2 md:grid-cols-5">
                <StatCard colors={colors} icon={<Building2 />} value={totalStats.clients} label="Active Clients" />
                <StatCard colors={colors} icon={<Smartphone />} value={totalStats.kavachClients} label="Kavach App" accentIcon />
                <StatCard colors={colors} icon={<TrendingUp />} value={`${totalStats.avgCompliance}%`} label="Avg Compliance" />
                <StatCard colors={colors} icon={<FileText />} value={totalStats.totalConsents} label="Total Consents" />
                <StatCard colors={colors} icon={<AlertTriangle />} value={totalStats.totalPending} label="Pending" warning={totalStats.totalPending > 0} />
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                    <Search 
                        style={{ color: colors.textMuted }} 
                        className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" 
                    />
                    <input
                        type="text"
                        placeholder="Search clients by name or GSTIN..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            width: '100%',
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 6,
                            padding: '10px 12px 10px 36px',
                            fontSize: 13,
                            color: colors.textPrimary,
                        }}
                        className="focus:outline-none placeholder:opacity-50"
                    />
                </div>
                <div className="flex gap-1.5 flex-wrap">
                    {(['all', 'kavach', 'non-kavach', 'pending'] as const).map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(status)}
                            style={{
                                backgroundColor: filterStatus === status ? colors.accent : colors.surfaceAlt,
                                border: `1px solid ${filterStatus === status ? colors.accent : colors.border}`,
                                borderRadius: 6,
                                padding: '6px 12px',
                                fontSize: 12,
                                color: filterStatus === status ? '#fff' : colors.textSecondary,
                            }}
                            className="hover:opacity-80 transition-opacity capitalize"
                        >
                            {status === 'kavach' ? '📱 Kavach' : status === 'non-kavach' ? '🌐 Web' : status}
                        </button>
                    ))}
                </div>
            </div>

            {/* Client List */}
            <div className="space-y-3">
                <h2 style={{ color: colors.textPrimary, fontSize: 14, fontWeight: 500 }}>
                    Your Clients ({filteredClients.length})
                </h2>

                {filteredClients.map((client) => {
                    const compStyle = getComplianceStyle(client.compliance)
                    const statusStyle = getStatusStyle(client.status)
                    
                    return (
                        <div
                            key={client.id}
                            style={{
                                backgroundColor: colors.surface,
                                border: `1px solid ${colors.border}`,
                                borderRadius: 8,
                                padding: 16,
                            }}
                            className="hover:opacity-95 transition-opacity"
                        >
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                {/* Client Info */}
                                <div className="flex items-center gap-3">
                                    <div 
                                        style={{ 
                                            width: 40,
                                            height: 40,
                                            borderRadius: 8,
                                            backgroundColor: `${colors.accent}20`,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: colors.accent,
                                            fontSize: 14,
                                            fontWeight: 600,
                                        }}
                                    >
                                        {client.name[0]}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h3 style={{ color: colors.textPrimary, fontSize: 13, fontWeight: 500 }}>
                                                {client.name}
                                            </h3>
                                            <span 
                                                style={{ 
                                                    backgroundColor: statusStyle.bg,
                                                    color: statusStyle.color,
                                                    fontSize: 10,
                                                    padding: '2px 6px',
                                                    borderRadius: 4,
                                                }}
                                            >
                                                {client.status}
                                            </span>
                                            {client.hasKavachApp ? (
                                                <span 
                                                    style={{ 
                                                        backgroundColor: `${colors.info}20`,
                                                        color: colors.info,
                                                        fontSize: 10,
                                                        padding: '2px 6px',
                                                        borderRadius: 4,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 4,
                                                    }}
                                                >
                                                    <Smartphone className="h-2.5 w-2.5" />
                                                    App
                                                </span>
                                            ) : (
                                                <span 
                                                    style={{ 
                                                        backgroundColor: colors.surfaceAlt,
                                                        color: colors.textMuted,
                                                        fontSize: 10,
                                                        padding: '2px 6px',
                                                        borderRadius: 4,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 4,
                                                    }}
                                                >
                                                    <Globe className="h-2.5 w-2.5" />
                                                    Web
                                                </span>
                                            )}
                                        </div>
                                        <div 
                                            style={{ 
                                                display: 'flex',
                                                flexWrap: 'wrap',
                                                alignItems: 'center',
                                                gap: 8,
                                                marginTop: 4,
                                                fontSize: 11,
                                                color: colors.textMuted,
                                            }}
                                        >
                                            <span>{client.gstin}</span>
                                            <span>•</span>
                                            <span className="capitalize">{client.industry}</span>
                                            <span>•</span>
                                            <span>Active: {client.lastActive}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Stats & Actions */}
                                <div className="flex flex-wrap items-center gap-4">
                                    {/* Compliance */}
                                    <div className="text-center">
                                        <span
                                            style={{
                                                display: 'inline-flex',
                                                backgroundColor: compStyle.bg,
                                                color: compStyle.color,
                                                borderRadius: 6,
                                                padding: '4px 10px',
                                                fontSize: 14,
                                                fontWeight: 600,
                                            }}
                                        >
                                            {client.compliance > 0 ? `${client.compliance}%` : 'N/A'}
                                        </span>
                                        <p style={{ fontSize: 10, color: colors.textMuted, marginTop: 4 }}>Compliance</p>
                                    </div>

                                    {/* Vaulted */}
                                    <div className="text-center">
                                        <p style={{ fontSize: 14, fontWeight: 600, color: colors.textPrimary }}>{client.vaulted}</p>
                                        <p style={{ fontSize: 10, color: colors.textMuted }}>Vaulted</p>
                                    </div>

                                    {/* Consents */}
                                    <div className="text-center">
                                        <p style={{ fontSize: 14, fontWeight: 600, color: colors.textPrimary }}>{client.consents}</p>
                                        <p style={{ fontSize: 10, color: colors.textMuted }}>Consents</p>
                                    </div>

                                    {/* Pending */}
                                    <div className="text-center">
                                        <p style={{ 
                                            fontSize: 14, 
                                            fontWeight: 600, 
                                            color: client.pending > 0 ? colors.warning : colors.textMuted 
                                        }}>
                                            {client.pending}
                                        </p>
                                        <p style={{ fontSize: 10, color: colors.textMuted }}>Pending</p>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-1.5">
                                        <button
                                            onClick={() => router.push(`/dashboard/ca/clients/${client.id}`)}
                                            style={{
                                                backgroundColor: `${colors.accent}15`,
                                                color: colors.accent,
                                                borderRadius: 6,
                                                padding: '6px 10px',
                                                fontSize: 11,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 4,
                                            }}
                                            className="hover:opacity-80 transition-opacity"
                                        >
                                            <Eye className="h-3 w-3" />
                                            View
                                        </button>
                                        <button 
                                            style={{
                                                backgroundColor: colors.surfaceAlt,
                                                borderRadius: 6,
                                                padding: 6,
                                                color: colors.textMuted,
                                            }}
                                            className="hover:opacity-80"
                                        >
                                            <MoreVertical className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Contact Info */}
                            <div 
                                style={{ 
                                    marginTop: 12,
                                    paddingTop: 12,
                                    borderTop: `1px solid ${colors.border}`,
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    alignItems: 'center',
                                    gap: 16,
                                    fontSize: 11,
                                    color: colors.textSecondary,
                                }}
                            >
                                <span style={{ fontWeight: 500, color: colors.textPrimary }}>
                                    {client.primaryContact.name}
                                </span>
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
                    )
                })}
            </div>

            {/* Data Access Info */}
            <div
                style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 8,
                    padding: 16,
                }}
            >
                <h3 style={{ fontSize: 14, fontWeight: 500, color: colors.textPrimary, marginBottom: 12 }}>
                    📊 Your Data Access as CA Partner
                </h3>
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                    <AccessCard colors={colors} title="PII Inventory" access="Read-only" description="View all vaulted documents" />
                    <AccessCard colors={colors} title="Consent Logs" access="Read-only" description="View consent history" />
                    <AccessCard colors={colors} title="Compliance Reports" access="Generate" description="Create ROPA reports" />
                    <AccessCard colors={colors} title="Erasure Requests" access="View & Approve" description="Review data deletion" />
                    <AccessCard colors={colors} title="Staff Members" access="No access" description="Client manages staff" locked />
                    <AccessCard colors={colors} title="Billing & Payments" access="No access" description="Client handles directly" locked />
                </div>
            </div>
        </div>
    )
}

function StatCard({
    colors,
    icon,
    value,
    label,
    accentIcon,
    warning,
}: {
    colors: any
    icon: React.ReactNode
    value: number | string
    label: string
    accentIcon?: boolean
    warning?: boolean
}) {
    return (
        <div 
            style={{ 
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: 8,
                padding: 14,
            }}
        >
            <div 
                style={{ 
                    width: 28,
                    height: 28,
                    borderRadius: 6,
                    backgroundColor: warning ? `${colors.warning}20` : (accentIcon ? `${colors.accent}20` : colors.surfaceAlt),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: warning ? colors.warning : (accentIcon ? colors.accent : colors.textMuted),
                    marginBottom: 8,
                }}
            >
                <span className="[&>svg]:h-3.5 [&>svg]:w-3.5">{icon}</span>
            </div>
            <p style={{ fontSize: 20, fontWeight: 600, color: colors.textPrimary }}>{value}</p>
            <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 2 }}>{label}</p>
        </div>
    )
}

function AccessCard({
    colors,
    title,
    access,
    description,
    locked = false,
}: {
    colors: any
    title: string
    access: string
    description: string
    locked?: boolean
}) {
    return (
        <div 
            style={{ 
                backgroundColor: locked ? `${colors.error}08` : `${colors.success}08`,
                border: `1px solid ${locked ? `${colors.error}30` : `${colors.success}30`}`,
                borderRadius: 6,
                padding: 12,
            }}
        >
            <div className="flex items-center justify-between">
                <span style={{ fontSize: 12, fontWeight: 500, color: colors.textPrimary }}>{title}</span>
                <span style={{ fontSize: 10, fontWeight: 500, color: locked ? colors.error : colors.success }}>
                    {access}
                </span>
            </div>
            <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 4 }}>{description}</p>
        </div>
    )
}
