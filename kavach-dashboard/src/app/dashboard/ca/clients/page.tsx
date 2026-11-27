'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
    Search,
    Building2,
    Users,
    Phone,
    Mail,
    Eye,
    Trash2,
    Send,
    Clock,
    XCircle,
    Bell,
    Lock,
    Unlock,
    RefreshCw,
    Plus,
    Grid3X3,
    List,
    ArrowUpDown,
    Smartphone,
    MessageSquare,
    Loader2
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/auth/auth-context'

/**
 * KAVACH CLIENT MANAGEMENT PAGE
 * With Grid/Table view toggle and full theme support
 */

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
    hasKavachApp?: boolean
    complianceScore?: number
    totalDocuments?: number
    pendingConsents?: number
}

type ViewMode = 'grid' | 'table'
type FilterStatus = 'all' | 'granted' | 'pending' | 'not_requested'

export default function ClientManagementPage() {
    const router = useRouter()
    const { colors } = useTheme()
    const [searchQuery, setSearchQuery] = useState('')
    const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')
    // Channel filter (App / Web) -- moved here from the overview page, which
    // previously carried the mobile/web/pending chips beside its search bar.
    const [channelFilter, setChannelFilter] = useState<'all' | 'app' | 'web'>('all')
    const [viewMode, setViewMode] = useState<ViewMode>('grid')
    const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null)
    const [sendingRequest, setSendingRequest] = useState<string | null>(null)

    const { profile } = useAuth()
    const [loading, setLoading] = useState(true)
    const [clients, setClients] = useState<ClientWithPermission[]>([])

    useEffect(() => {
        if (!profile) return

        const fetchClients = async () => {
            setLoading(true)
            const supabase = createClient()
            
            // Fetch partnerships with tenant details
            const { data, error } = await supabase
                .from('ca_partnerships')
                .select(`
                    id,
                    status,
                    invited_at,
                    accepted_at,
                    client_tenant_id,
                    tenants (
                        business_name,
                        industry,
                        compliance_score,
                        total_pii_vaulted,
                        profiles (
                            full_name,
                            phone_number,
                            email,
                            role
                        )
                    )
                `)
                .eq('ca_profile_id', profile.id)

            if (error) {
                console.error('Error fetching clients:', error)
                setLoading(false)
                return
            }

            if (data) {
                const formattedClients = data.map((p: any) => {
                    const tenant = p.tenants
                    const profilesList = Array.isArray(tenant?.profiles) ? tenant.profiles : [tenant?.profiles]
                    const ownerProfile = profilesList.find((pr: any) => pr?.role === 'admin' || pr?.role === 'owner') || profilesList[0]
                    
                    return {
                        id: p.client_tenant_id,
                        businessName: tenant?.business_name || 'Unknown Business',
                        gstin: 'N/A',
                        industry: tenant?.industry || 'Unknown',
                        ownerName: ownerProfile?.full_name || 'Unknown',
                        phone: ownerProfile?.phone_number || 'N/A',
                        email: ownerProfile?.email || 'N/A',
                        status: p.status === 'active' ? 'active' : 'pending',
                        permissionStatus: p.status === 'active' ? 'granted' : (p.status === 'pending' ? 'pending' : 'not_requested'),
                        permissionRequestedAt: p.invited_at,
                        permissionGrantedAt: p.accepted_at,
                        hasKavachApp: true,
                        complianceScore: tenant?.compliance_score || 0,
                        totalDocuments: tenant?.total_pii_vaulted || 0,
                        pendingConsents: 0,
                    } as ClientWithPermission
                })
                setClients(formattedClients)
            }
            setLoading(false)
        }

        fetchClients()
    }, [profile])

    const getPermissionConfig = (status: string) => {
        switch (status) {
            case 'granted':
                return { color: colors.success, bg: `${colors.success}15`, icon: Unlock, label: 'Access Granted' }
            case 'pending':
                return { color: colors.warning, bg: `${colors.warning}15`, icon: Clock, label: 'Awaiting Permission' }
            case 'revoked':
                return { color: colors.error, bg: `${colors.error}15`, icon: XCircle, label: 'Permission Revoked' }
            default:
                return { color: colors.textMuted, bg: colors.surfaceAlt, icon: Lock, label: 'Not Requested' }
        }
    }

    const handleSendPermissionRequest = async (client: ClientWithPermission) => {
        setSendingRequest(client.id)
        await new Promise((r) => setTimeout(r, 1500))

        setClients((prev) =>
            prev.map((c) =>
                c.id === client.id
                    ? { ...c, permissionStatus: 'pending', permissionRequestedAt: new Date().toISOString().split('T')[0] }
                    : c
            )
        )
        setSendingRequest(null)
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
        const matchesChannel =
            channelFilter === 'all' ||
            (channelFilter === 'app' ? Boolean(client.hasKavachApp) : !client.hasKavachApp)
        return matchesSearch && matchesFilter && matchesChannel
    })

    const stats = {
        total: clients.length,
        granted: clients.filter((c) => c.permissionStatus === 'granted').length,
        pending: clients.filter((c) => c.permissionStatus === 'pending').length,
        notRequested: clients.filter((c) => c.permissionStatus === 'not_requested').length,
    }

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
                <Loader2 style={{ width: 24, height: 24, color: colors.accent, animation: 'spin 1s linear infinite' }} />
            </div>
        )
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Permission Workflow */}
            <div
                style={{
                    backgroundColor: `${colors.accent}10`,
                    border: `1px solid ${colors.accent}30`,
                    borderRadius: 8,
                    padding: 16,
                }}
            >
                <h3 style={{ fontSize: 14, fontWeight: 600, color: colors.accent, marginBottom: 8 }}>
                    How Permission Works
                </h3>
                <p style={{ fontSize: 13, color: colors.textSecondary, lineHeight: 1.6 }}>
                    1. Add a client → 2. Send permission request via{' '}
                    <span style={{ color: colors.accent }}>Surety App</span> (push notification) → 
                    3. For non-Surety users: <span style={{ color: colors.textPrimary }}>WhatsApp/SMS</span> → 
                    4. Client grants/denies access → 5. Once granted, view their compliance data (metadata only, not document content)
                </p>
            </div>

            {/* Stats Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                {[
                    { key: 'all', label: 'Total Clients', value: stats.total, color: colors.textPrimary },
                    { key: 'granted', label: 'Access Granted', value: stats.granted, color: colors.success },
                    { key: 'pending', label: 'Awaiting Permission', value: stats.pending, color: colors.warning },
                    { key: 'not_requested', label: 'Not Requested', value: stats.notRequested, color: colors.textMuted },
                ].map((stat) => (
                    <div
                        key={stat.key}
                        role="button"
                        tabIndex={0}
                        onClick={() => setFilterStatus(stat.key as FilterStatus)}
                        onKeyDown={(e) => e.key === 'Enter' && setFilterStatus(stat.key as FilterStatus)}
                        style={{
                            backgroundColor: colors.surface,
                            border: `1px solid ${filterStatus === stat.key ? colors.accent : colors.border}`,
                            borderRadius: 8,
                            padding: 16,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                        }}
                    >
                        <p style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 4 }}>{stat.label}</p>
                        <p style={{ fontSize: 28, fontWeight: 700, color: stat.color }}>{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Search & View Toggle */}
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                    <Search
                        style={{
                            position: 'absolute',
                            left: 12,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: colors.textMuted,
                            width: 18,
                            height: 18,
                        }}
                    />
                    <input
                        type="text"
                        placeholder="Search by business name, owner, or GSTIN..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            width: '100%',
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 8,
                            padding: '12px 12px 12px 44px',
                            fontSize: 13,
                            color: colors.textPrimary,
                            outline: 'none',
                        }}
                    />
                </div>

                {/* Channel filter (App / Web) -- moved from the overview page */}
                <div style={{ display: 'flex', gap: 6 }} role="group" aria-label="Filter by client channel">
                    {([
                        { key: 'all', label: 'All' },
                        { key: 'app', label: '📱 App' },
                        { key: 'web', label: '🌐 Web' },
                    ] as const).map((c) => (
                        <button
                            key={c.key}
                            onClick={() => setChannelFilter(c.key)}
                            aria-pressed={channelFilter === c.key}
                            style={{
                                backgroundColor: channelFilter === c.key ? colors.accent : colors.surface,
                                border: `1px solid ${channelFilter === c.key ? colors.accent : colors.border}`,
                                borderRadius: 8,
                                padding: '9px 12px',
                                fontSize: 12,
                                color: channelFilter === c.key ? colors.accentContrast : colors.textSecondary,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            {c.label}
                        </button>
                    ))}
                </div>

                {/* View Toggle */}
                <div
                    style={{
                        display: 'flex',
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 8,
                        padding: 4,
                    }}
                >
                    <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setViewMode('grid')}
                        onKeyDown={(e) => e.key === 'Enter' && setViewMode('grid')}
                        style={{
                            padding: '8px 12px',
                            borderRadius: 6,
                            backgroundColor: viewMode === 'grid' ? colors.surfaceAlt : 'transparent',
                            color: viewMode === 'grid' ? colors.textPrimary : colors.textMuted,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            fontSize: 12,
                        }}
                    >
                        <Grid3X3 style={{ width: 14, height: 14 }} />
                        Grid
                    </div>
                    <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setViewMode('table')}
                        onKeyDown={(e) => e.key === 'Enter' && setViewMode('table')}
                        style={{
                            padding: '8px 12px',
                            borderRadius: 6,
                            backgroundColor: viewMode === 'table' ? colors.surfaceAlt : 'transparent',
                            color: viewMode === 'table' ? colors.textPrimary : colors.textMuted,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            fontSize: 12,
                        }}
                    >
                        <List style={{ width: 14, height: 14 }} />
                        Table
                    </div>
                </div>

                {/* Add Client Button */}
                <div
                    role="button"
                    tabIndex={0}
                    onClick={() => router.push('/dashboard/ca/invite')}
                    onKeyDown={(e) => e.key === 'Enter' && router.push('/dashboard/ca/invite')}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        backgroundColor: colors.accent,
                        color: colors.accentContrast,
                        padding: '10px 16px',
                        borderRadius: 8,
                        fontSize: 13,
                        fontWeight: 500,
                        cursor: 'pointer',
                    }}
                >
                    <Plus style={{ width: 16, height: 16 }} />
                    Add Client
                </div>
            </div>

            {/* Grid View */}
            {viewMode === 'grid' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                    {filteredClients.map((client) => {
                        const permConfig = getPermissionConfig(client.permissionStatus)
                        const PermIcon = permConfig.icon

                        return (
                            <div
                                key={client.id}
                                style={{
                                    backgroundColor: colors.surface,
                                    border: `1px solid ${colors.border}`,
                                    borderRadius: 12,
                                    padding: 20,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 16,
                                }}
                            >
                                {/* Header */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                                        <div
                                            style={{
                                                width: 48,
                                                height: 48,
                                                borderRadius: 10,
                                                backgroundColor: `${colors.accent}15`,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: 18,
                                                fontWeight: 700,
                                                color: colors.accent,
                                            }}
                                        >
                                            {client.businessName.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 style={{ fontSize: 14, fontWeight: 600, color: colors.textPrimary }}>
                                                {client.businessName}
                                            </h3>
                                            <p style={{ fontSize: 11, color: colors.textMuted }}>{client.industry}</p>
                                        </div>
                                    </div>
                                    <span
                                        style={{
                                            backgroundColor: permConfig.bg,
                                            color: permConfig.color,
                                            fontSize: 10,
                                            padding: '4px 8px',
                                            borderRadius: 12,
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 4,
                                        }}
                                    >
                                        <PermIcon style={{ width: 10, height: 10 }} />
                                        {permConfig.label}
                                    </span>
                                </div>

                                {/* Client Details */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    <p style={{ fontSize: 11, color: colors.textMuted }}>{client.gstin}</p>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: colors.textSecondary }}>
                                        <Users style={{ width: 12, height: 12 }} />
                                        {client.ownerName}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: colors.textSecondary }}>
                                        <Phone style={{ width: 12, height: 12 }} />
                                        {client.phone}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: colors.textSecondary }}>
                                        <Mail style={{ width: 12, height: 12 }} />
                                        {client.email}
                                    </div>
                                    {/* Surety App indicator */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11 }}>
                                        <Smartphone style={{ width: 12, height: 12, color: client.hasKavachApp ? colors.success : colors.textMuted }} />
                                        <span style={{ color: client.hasKavachApp ? colors.success : colors.textMuted }}>
                                            {client.hasKavachApp ? 'Surety App User' : 'Non-Surety User'}
                                        </span>
                                    </div>
                                </div>

                                {/* Compliance Stats - Only for granted */}
                                {client.permissionStatus === 'granted' && (
                                    <div
                                        style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(3, 1fr)',
                                            gap: 8,
                                            padding: 12,
                                            backgroundColor: colors.surfaceAlt,
                                            borderRadius: 8,
                                        }}
                                    >
                                        <div style={{ textAlign: 'center' }}>
                                            <p style={{ fontSize: 18, fontWeight: 700, color: colors.success }}>{client.complianceScore}%</p>
                                            <p style={{ fontSize: 9, color: colors.textMuted }}>Compliance</p>
                                        </div>
                                        <div style={{ textAlign: 'center' }}>
                                            <p style={{ fontSize: 18, fontWeight: 700, color: colors.textPrimary }}>{client.totalDocuments}</p>
                                            <p style={{ fontSize: 9, color: colors.textMuted }}>Documents</p>
                                        </div>
                                        <div style={{ textAlign: 'center' }}>
                                            <p style={{ fontSize: 18, fontWeight: 700, color: colors.warning }}>{client.pendingConsents}</p>
                                            <p style={{ fontSize: 9, color: colors.textMuted }}>Pending</p>
                                        </div>
                                    </div>
                                )}

                                {/* Actions */}
                                <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                                    {client.permissionStatus === 'granted' && (
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            onClick={() => router.push(`/dashboard/ca/clients/${client.id}`)}
                                            onKeyDown={(e) => e.key === 'Enter' && router.push(`/dashboard/ca/clients/${client.id}`)}
                                            style={{
                                                flex: 1,
                                                padding: '10px 12px',
                                                backgroundColor: colors.accent,
                                                color: colors.accentContrast,
                                                borderRadius: 8,
                                                fontSize: 12,
                                                fontWeight: 500,
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: 6,
                                            }}
                                        >
                                            <Eye style={{ width: 14, height: 14 }} />
                                            View Data
                                        </div>
                                    )}
                                    {client.permissionStatus === 'not_requested' && (
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            onClick={() => handleSendPermissionRequest(client)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleSendPermissionRequest(client)}
                                            style={{
                                                flex: 1,
                                                padding: '10px 12px',
                                                backgroundColor: colors.accent,
                                                color: colors.accentContrast,
                                                borderRadius: 8,
                                                fontSize: 12,
                                                fontWeight: 500,
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: 6,
                                                opacity: sendingRequest === client.id ? 0.7 : 1,
                                            }}
                                        >
                                            {sendingRequest === client.id ? (
                                                <RefreshCw style={{ width: 14, height: 14, animation: 'spin 1s linear infinite' }} />
                                            ) : client.hasKavachApp ? (
                                                <Smartphone style={{ width: 14, height: 14 }} />
                                            ) : (
                                                <MessageSquare style={{ width: 14, height: 14 }} />
                                            )}
                                            {client.hasKavachApp ? 'Request via App' : 'Request via WhatsApp'}
                                        </div>
                                    )}
                                    {client.permissionStatus === 'pending' && (
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            onClick={() => handleSendPermissionRequest(client)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleSendPermissionRequest(client)}
                                            style={{
                                                flex: 1,
                                                padding: '10px 12px',
                                                backgroundColor: `${colors.warning}15`,
                                                color: colors.warning,
                                                borderRadius: 8,
                                                fontSize: 12,
                                                fontWeight: 500,
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: 6,
                                            }}
                                        >
                                            <Bell style={{ width: 14, height: 14 }} />
                                            Send Reminder
                                        </div>
                                    )}
                                    {client.permissionStatus === 'revoked' && (
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            onClick={() => handleSendPermissionRequest(client)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleSendPermissionRequest(client)}
                                            style={{
                                                flex: 1,
                                                padding: '10px 12px',
                                                backgroundColor: `${colors.error}15`,
                                                color: colors.error,
                                                borderRadius: 8,
                                                fontSize: 12,
                                                fontWeight: 500,
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: 6,
                                            }}
                                        >
                                            <Send style={{ width: 14, height: 14 }} />
                                            Re-request
                                        </div>
                                    )}
                                    <div
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => setShowDeleteModal(client.id)}
                                        onKeyDown={(e) => e.key === 'Enter' && setShowDeleteModal(client.id)}
                                        style={{
                                            padding: '10px 12px',
                                            backgroundColor: colors.surfaceAlt,
                                            color: colors.textSecondary,
                                            borderRadius: 8,
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <Trash2 style={{ width: 14, height: 14 }} />
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {/* Table View */}
            {viewMode === 'table' && (
                <div
                    style={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 12,
                        overflow: 'hidden',
                    }}
                >
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: colors.surfaceAlt }}>
                                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, color: colors.textMuted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                        Business <ArrowUpDown style={{ width: 12, height: 12 }} />
                                    </div>
                                </th>
                                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, color: colors.textMuted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Owner</th>
                                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, color: colors.textMuted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Contact</th>
                                <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: 11, color: colors.textMuted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Status</th>
                                <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: 11, color: colors.textMuted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Compliance</th>
                                <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: 11, color: colors.textMuted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredClients.map((client, idx) => {
                                const permConfig = getPermissionConfig(client.permissionStatus)
                                const PermIcon = permConfig.icon

                                return (
                                    <tr
                                        key={client.id}
                                        style={{
                                            borderTop: idx > 0 ? `1px solid ${colors.border}` : 'none',
                                        }}
                                    >
                                        <td style={{ padding: '16px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                <div
                                                    style={{
                                                        width: 40,
                                                        height: 40,
                                                        borderRadius: 8,
                                                        backgroundColor: `${colors.accent}15`,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        fontSize: 14,
                                                        fontWeight: 700,
                                                        color: colors.accent,
                                                    }}
                                                >
                                                    {client.businessName.charAt(0)}
                                                </div>
                                                <div>
                                                    <p style={{ fontSize: 13, fontWeight: 500, color: colors.textPrimary }}>{client.businessName}</p>
                                                    <p style={{ fontSize: 11, color: colors.textMuted }}>{client.gstin}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '16px' }}>
                                            <p style={{ fontSize: 13, color: colors.textPrimary }}>{client.ownerName}</p>
                                            <p style={{ fontSize: 11, color: colors.textMuted }}>{client.industry}</p>
                                        </td>
                                        <td style={{ padding: '16px' }}>
                                            <p style={{ fontSize: 12, color: colors.textSecondary }}>{client.phone}</p>
                                            <p style={{ fontSize: 11, color: colors.textMuted }}>{client.email}</p>
                                        </td>
                                        <td style={{ padding: '16px', textAlign: 'center' }}>
                                            <span
                                                style={{
                                                    backgroundColor: permConfig.bg,
                                                    color: permConfig.color,
                                                    fontSize: 11,
                                                    padding: '4px 10px',
                                                    borderRadius: 12,
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: 4,
                                                }}
                                            >
                                                <PermIcon style={{ width: 12, height: 12 }} />
                                                {permConfig.label}
                                            </span>
                                        </td>
                                        <td style={{ padding: '16px', textAlign: 'center' }}>
                                            {client.permissionStatus === 'granted' ? (
                                                <span style={{ fontSize: 16, fontWeight: 700, color: colors.success }}>
                                                    {client.complianceScore}%
                                                </span>
                                            ) : (
                                                <span style={{ fontSize: 12, color: colors.textMuted }}>—</span>
                                            )}
                                        </td>
                                        <td style={{ padding: '16px' }}>
                                            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                                                {client.permissionStatus === 'granted' && (
                                                    <div
                                                        role="button"
                                                        tabIndex={0}
                                                        onClick={() => router.push(`/dashboard/ca/clients/${client.id}`)}
                                                        onKeyDown={(e) => e.key === 'Enter' && router.push(`/dashboard/ca/clients/${client.id}`)}
                                                        style={{
                                                            padding: '8px 12px',
                                                            backgroundColor: colors.accent,
                                                            color: colors.accentContrast,
                                                            borderRadius: 6,
                                                            fontSize: 11,
                                                            fontWeight: 500,
                                                            cursor: 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 4,
                                                        }}
                                                    >
                                                        <Eye style={{ width: 12, height: 12 }} />
                                                        View
                                                    </div>
                                                )}
                                                {client.permissionStatus === 'not_requested' && (
                                                    <div
                                                        role="button"
                                                        tabIndex={0}
                                                        onClick={() => handleSendPermissionRequest(client)}
                                                        onKeyDown={(e) => e.key === 'Enter' && handleSendPermissionRequest(client)}
                                                        style={{
                                                            padding: '8px 12px',
                                                            backgroundColor: colors.accent,
                                                            color: colors.accentContrast,
                                                            borderRadius: 6,
                                                            fontSize: 11,
                                                            fontWeight: 500,
                                                            cursor: 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 4,
                                                        }}
                                                    >
                                                        {client.hasKavachApp ? (
                                                            <Smartphone style={{ width: 12, height: 12 }} />
                                                        ) : (
                                                            <MessageSquare style={{ width: 12, height: 12 }} />
                                                        )}
                                                        Request
                                                    </div>
                                                )}
                                                {client.permissionStatus === 'pending' && (
                                                    <div
                                                        role="button"
                                                        tabIndex={0}
                                                        onClick={() => handleSendPermissionRequest(client)}
                                                        onKeyDown={(e) => e.key === 'Enter' && handleSendPermissionRequest(client)}
                                                        style={{
                                                            padding: '8px 12px',
                                                            backgroundColor: `${colors.warning}15`,
                                                            color: colors.warning,
                                                            borderRadius: 6,
                                                            fontSize: 11,
                                                            fontWeight: 500,
                                                            cursor: 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 4,
                                                        }}
                                                    >
                                                        <Bell style={{ width: 12, height: 12 }} />
                                                        Remind
                                                    </div>
                                                )}
                                                <div
                                                    role="button"
                                                    tabIndex={0}
                                                    onClick={() => setShowDeleteModal(client.id)}
                                                    onKeyDown={(e) => e.key === 'Enter' && setShowDeleteModal(client.id)}
                                                    style={{
                                                        padding: 8,
                                                        backgroundColor: colors.surfaceAlt,
                                                        color: colors.textSecondary,
                                                        borderRadius: 6,
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                    }}
                                                >
                                                    <Trash2 style={{ width: 14, height: 14 }} />
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>

                    {filteredClients.length === 0 && (
                        <div style={{ padding: 48, textAlign: 'center' }}>
                            <Building2 style={{ width: 48, height: 48, color: colors.textMuted, margin: '0 auto 16px' }} />
                            <p style={{ color: colors.textSecondary }}>No clients match your search</p>
                        </div>
                    )}
                </div>
            )}

            {/* Empty state for grid */}
            {viewMode === 'grid' && filteredClients.length === 0 && (
                <div style={{ padding: 48, textAlign: 'center', backgroundColor: colors.surface, borderRadius: 12, border: `1px solid ${colors.border}` }}>
                    <Building2 style={{ width: 48, height: 48, color: colors.textMuted, margin: '0 auto 16px' }} />
                    <p style={{ color: colors.textSecondary }}>No clients match your search</p>
                </div>
            )}

            {/* Delete Modal */}
            {showDeleteModal && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 100,
                    }}
                >
                    <div
                        style={{
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 16,
                            padding: 24,
                            maxWidth: 400,
                            width: '100%',
                        }}
                    >
                        <h2 style={{ fontSize: 18, fontWeight: 600, color: colors.textPrimary, marginBottom: 8 }}>
                            Remove Client?
                        </h2>
                        <p style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 24, lineHeight: 1.6 }}>
                            This will remove the client from your list. They will need to be re-invited to be added again.
                        </p>
                        <div style={{ display: 'flex', gap: 12 }}>
                            <div
                                role="button"
                                tabIndex={0}
                                onClick={() => setShowDeleteModal(null)}
                                onKeyDown={(e) => e.key === 'Enter' && setShowDeleteModal(null)}
                                style={{
                                    flex: 1,
                                    padding: '12px 16px',
                                    backgroundColor: colors.surfaceAlt,
                                    color: colors.textSecondary,
                                    borderRadius: 8,
                                    fontSize: 13,
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                    textAlign: 'center',
                                }}
                            >
                                Cancel
                            </div>
                            <div
                                role="button"
                                tabIndex={0}
                                onClick={() => handleDeleteClient(showDeleteModal)}
                                onKeyDown={(e) => e.key === 'Enter' && handleDeleteClient(showDeleteModal)}
                                style={{
                                    flex: 1,
                                    padding: '12px 16px',
                                    backgroundColor: colors.error,
                                    color: colors.errorContrast,
                                    borderRadius: 8,
                                    fontSize: 13,
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                    textAlign: 'center',
                                }}
                            >
                                Remove Client
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* CSS for spin animation */}
            <style jsx global>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    )
}
