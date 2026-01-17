'use client'

import { useState } from 'react'
import {
    Users,
    Shield,
    UserPlus,
    Search,
    Edit,
    Trash2,
    AlertTriangle,
    Clock,
    Eye,
    Upload
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

type RBACRole = 'admin' | 'editor' | 'viewer'

interface StaffMember {
    id: string
    name: string
    email: string
    phone: string
    role: RBACRole
    clientCategories: string[]
    status: 'active' | 'pending' | 'disabled'
    lastActive: string
    documentsScanned: number
    riskIndicators: string[]
    hasKavachApp: boolean
}

/**
 * Staff Management Page (RBAC) - Theme Aware
 */
export default function TeamManagementPage() {
    const { colors } = useTheme()
    const [searchQuery, setSearchQuery] = useState('')
    const [roleFilter, setRoleFilter] = useState<RBACRole | 'all'>('all')
    const [showAddModal, setShowAddModal] = useState(false)

    const staffMembers: StaffMember[] = [
        {
            id: '1',
            name: 'Priya Patel',
            email: 'priya@sharmaca.com',
            phone: '+91 98765 43210',
            role: 'admin',
            clientCategories: ['real_estate', 'healthcare'],
            status: 'active',
            lastActive: '5 min ago',
            documentsScanned: 234,
            riskIndicators: [],
            hasKavachApp: true,
        },
        {
            id: '2',
            name: 'Rahul Singh',
            email: 'rahul@sharmaca.com',
            phone: '+91 87654 32109',
            role: 'editor',
            clientCategories: ['jewelry', 'retail'],
            status: 'active',
            lastActive: '1 hour ago',
            documentsScanned: 127,
            riskIndicators: ['bulk_view_flag'],
            hasKavachApp: true,
        },
        {
            id: '3',
            name: 'Sanjay Gupta',
            email: 'sanjay@sharmaca.com',
            phone: '+91 76543 21098',
            role: 'viewer',
            clientCategories: [],
            status: 'pending',
            lastActive: 'Never',
            documentsScanned: 0,
            riskIndicators: [],
            hasKavachApp: false,
        },
        {
            id: '4',
            name: 'Anita Sharma',
            email: 'anita@sharmaca.com',
            phone: '+91 65432 10987',
            role: 'editor',
            clientCategories: ['automotive'],
            status: 'disabled',
            lastActive: '2 weeks ago',
            documentsScanned: 89,
            riskIndicators: ['after_hours_access'],
            hasKavachApp: true,
        },
    ]

    const filteredStaff = staffMembers.filter(member => {
        const matchesSearch = member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            member.email.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesRole = roleFilter === 'all' || member.role === roleFilter
        return matchesSearch && matchesRole
    })

    const handleRemoteWipe = async (staff: StaffMember) => {
        if (confirm(`Are you sure you want to trigger remote wipe for ${staff.name}? This will delete all Kavach data from their device.`)) {
            console.log('Triggering remote wipe for', staff.id)
        }
    }

    const getRoleBadgeStyle = (role: RBACRole) => {
        switch (role) {
            case 'admin':
                return { bg: '#9333ea15', color: '#a855f7', border: '#9333ea30' }
            case 'editor':
                return { bg: '#3b82f615', color: '#60a5fa', border: '#3b82f630' }
            case 'viewer':
                return { bg: colors.surfaceAlt, color: colors.textMuted, border: colors.border }
        }
    }

    const getStatusBadgeStyle = (status: 'active' | 'pending' | 'disabled') => {
        switch (status) {
            case 'active':
                return { bg: `${colors.success}15`, color: colors.success }
            case 'pending':
                return { bg: `${colors.warning}15`, color: colors.warning }
            case 'disabled':
                return { bg: `${colors.error}15`, color: colors.error }
        }
    }

    const stats = [
        { icon: Users, value: staffMembers.length, label: 'Total Staff', color: colors.info },
        { icon: Eye, value: staffMembers.filter(m => m.status === 'active').length, label: 'Active', color: colors.success },
        { icon: Shield, value: staffMembers.filter(m => m.hasKavachApp).length, label: 'With App', color: '#a855f7' },
        { icon: AlertTriangle, value: staffMembers.filter(m => m.riskIndicators.length > 0).length, label: 'Risk Flags', color: colors.error },
    ]

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>Staff Management (RBAC)</h1>
                    <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>
                        Manage team members and their access permissions
                    </p>
                </div>
                <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setShowAddModal(true)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        backgroundColor: colors.accent,
                        color: '#fff',
                        padding: '10px 16px',
                        borderRadius: 8,
                        fontSize: 13,
                        fontWeight: 500,
                        cursor: 'pointer',
                    }}
                >
                    <UserPlus style={{ width: 16, height: 16 }} />
                    Add Staff Member
                </div>
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                {stats.map((stat, idx) => {
                    const Icon = stat.icon
                    return (
                        <div
                            key={idx}
                            style={{
                                backgroundColor: colors.surface,
                                border: `1px solid ${colors.border}`,
                                borderRadius: 12,
                                padding: 16,
                            }}
                        >
                            <div
                                style={{
                                    display: 'inline-flex',
                                    padding: 8,
                                    backgroundColor: `${stat.color}15`,
                                    borderRadius: 8,
                                    marginBottom: 8,
                                }}
                            >
                                <Icon style={{ width: 20, height: 20, color: stat.color }} />
                            </div>
                            <p style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>{stat.value}</p>
                            <p style={{ fontSize: 12, color: colors.textSecondary }}>{stat.label}</p>
                        </div>
                    )
                })}
            </div>

            {/* RBAC Legend */}
            <div
                style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 12,
                    padding: 16,
                }}
            >
                <h3 style={{ fontSize: 12, color: colors.textMuted, marginBottom: 12, fontWeight: 500 }}>Role Permissions (V2)</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                    {(['admin', 'editor', 'viewer'] as RBACRole[]).map((role) => {
                        const style = getRoleBadgeStyle(role)
                        const icons = { admin: Shield, editor: Upload, viewer: Eye }
                        const Icon = icons[role]
                        const descriptions = {
                            admin: 'Full access, manage staff, view all documents',
                            editor: 'Scan & upload, view own documents only',
                            viewer: 'Read-only, limited dashboard access',
                        }
                        return (
                            <div key={role} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                                <span
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 4,
                                        backgroundColor: style.bg,
                                        color: style.color,
                                        border: `1px solid ${style.border}`,
                                        padding: '4px 8px',
                                        borderRadius: 12,
                                        fontSize: 11,
                                        fontWeight: 500,
                                    }}
                                >
                                    <Icon style={{ width: 12, height: 12 }} />
                                    {role.charAt(0).toUpperCase() + role.slice(1)}
                                </span>
                                <p style={{ fontSize: 11, color: colors.textSecondary }}>{descriptions[role]}</p>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Filters */}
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
                        placeholder="Search staff..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            width: '100%',
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 8,
                            padding: '10px 12px 10px 44px',
                            fontSize: 13,
                            color: colors.textPrimary,
                            outline: 'none',
                        }}
                    />
                </div>
                <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value as RBACRole | 'all')}
                    style={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 8,
                        padding: '10px 16px',
                        fontSize: 13,
                        color: colors.textPrimary,
                        outline: 'none',
                    }}
                >
                    <option value="all">All Roles</option>
                    <option value="admin">Admin</option>
                    <option value="editor">Editor</option>
                    <option value="viewer">Viewer</option>
                </select>
            </div>

            {/* Staff Table */}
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
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, color: colors.textMuted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Staff Member</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, color: colors.textMuted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Role</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, color: colors.textMuted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Categories</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, color: colors.textMuted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Status</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, color: colors.textMuted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Activity</th>
                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, color: colors.textMuted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStaff.map((member, idx) => {
                            const roleStyle = getRoleBadgeStyle(member.role)
                            const statusStyle = getStatusBadgeStyle(member.status)
                            const roleIcons = { admin: Shield, editor: Upload, viewer: Eye }
                            const RoleIcon = roleIcons[member.role]

                            return (
                                <tr
                                    key={member.id}
                                    style={{
                                        borderTop: idx > 0 ? `1px solid ${colors.border}` : 'none',
                                    }}
                                >
                                    <td style={{ padding: 16 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                            <div
                                                style={{
                                                    width: 40,
                                                    height: 40,
                                                    borderRadius: 9999,
                                                    backgroundColor: `${colors.accent}15`,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    color: colors.accent,
                                                    fontSize: 14,
                                                    fontWeight: 600,
                                                }}
                                            >
                                                {member.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                    <span style={{ fontSize: 13, fontWeight: 500, color: colors.textPrimary }}>{member.name}</span>
                                                    {member.hasKavachApp && (
                                                        <Shield style={{ width: 14, height: 14, color: colors.success }} title="Has Kavach App" />
                                                    )}
                                                    {member.riskIndicators.length > 0 && (
                                                        <AlertTriangle style={{ width: 14, height: 14, color: colors.warning }} title="Risk flags detected" />
                                                    )}
                                                </div>
                                                <p style={{ fontSize: 11, color: colors.textMuted }}>{member.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: 16 }}>
                                        <span
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: 4,
                                                backgroundColor: roleStyle.bg,
                                                color: roleStyle.color,
                                                border: `1px solid ${roleStyle.border}`,
                                                padding: '4px 8px',
                                                borderRadius: 12,
                                                fontSize: 11,
                                                fontWeight: 500,
                                            }}
                                        >
                                            <RoleIcon style={{ width: 12, height: 12 }} />
                                            {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                                        </span>
                                    </td>
                                    <td style={{ padding: 16 }}>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                                            {member.clientCategories.length > 0 ? (
                                                member.clientCategories.map((cat) => (
                                                    <span
                                                        key={cat}
                                                        style={{
                                                            backgroundColor: colors.surfaceAlt,
                                                            color: colors.textSecondary,
                                                            padding: '2px 8px',
                                                            borderRadius: 10,
                                                            fontSize: 10,
                                                        }}
                                                    >
                                                        {cat}
                                                    </span>
                                                ))
                                            ) : (
                                                <span style={{ fontSize: 11, color: colors.textMuted }}>All categories</span>
                                            )}
                                        </div>
                                    </td>
                                    <td style={{ padding: 16 }}>
                                        <span
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: 4,
                                                backgroundColor: statusStyle.bg,
                                                color: statusStyle.color,
                                                padding: '4px 8px',
                                                borderRadius: 12,
                                                fontSize: 11,
                                                fontWeight: 500,
                                            }}
                                        >
                                            {member.status === 'active' && <div style={{ width: 6, height: 6, borderRadius: 9999, backgroundColor: colors.success }} />}
                                            {member.status === 'pending' && <Clock style={{ width: 12, height: 12 }} />}
                                            {member.status === 'disabled' && <AlertTriangle style={{ width: 12, height: 12 }} />}
                                            {member.status.charAt(0).toUpperCase() + member.status.slice(1)}
                                        </span>
                                    </td>
                                    <td style={{ padding: 16 }}>
                                        <p style={{ fontSize: 13, color: colors.textPrimary }}>{member.documentsScanned} docs</p>
                                        <p style={{ fontSize: 11, color: colors.textMuted }}>{member.lastActive}</p>
                                    </td>
                                    <td style={{ padding: 16 }}>
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            <div
                                                role="button"
                                                tabIndex={0}
                                                style={{
                                                    padding: 8,
                                                    borderRadius: 6,
                                                    cursor: 'pointer',
                                                    backgroundColor: colors.surfaceAlt,
                                                }}
                                                title="Edit"
                                            >
                                                <Edit style={{ width: 14, height: 14, color: colors.textSecondary }} />
                                            </div>
                                            {member.hasKavachApp && member.status !== 'disabled' && (
                                                <div
                                                    role="button"
                                                    tabIndex={0}
                                                    onClick={() => handleRemoteWipe(member)}
                                                    style={{
                                                        padding: 8,
                                                        borderRadius: 6,
                                                        cursor: 'pointer',
                                                        backgroundColor: `${colors.error}10`,
                                                    }}
                                                    title="Remote Wipe"
                                                >
                                                    <Trash2 style={{ width: 14, height: 14, color: colors.error }} />
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>

                {/* Empty State */}
                {filteredStaff.length === 0 && (
                    <div style={{ padding: 48, textAlign: 'center' }}>
                        <Users style={{ width: 48, height: 48, color: colors.textMuted, margin: '0 auto 16px' }} />
                        <h3 style={{ fontSize: 16, fontWeight: 500, color: colors.textPrimary }}>No staff members found</h3>
                        <p style={{ fontSize: 13, color: colors.textSecondary }}>Add team members to manage their access</p>
                    </div>
                )}
            </div>
        </div>
    )
}
