'use client'

import { useState } from 'react'
import {
    Users,
    Shield,
    UserPlus,
    Search,
    MoreVertical,
    Edit,
    Trash2,
    AlertTriangle,
    CheckCircle,
    Clock,
    Eye,
    Download,
    Upload
} from 'lucide-react'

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
 * Staff Management Page (RBAC)
 * 
 * CA can manage their team members with role-based access control:
 * - Admin: Full access (junior admin)
 * - Editor: Can scan and upload own documents
 * - Viewer: Read-only access
 */
export default function TeamManagementPage() {
    const [searchQuery, setSearchQuery] = useState('')
    const [roleFilter, setRoleFilter] = useState<RBACRole | 'all'>('all')
    const [showAddModal, setShowAddModal] = useState(false)
    const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null)

    // Mock data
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
            // API call to trigger remote wipe
            console.log('Triggering remote wipe for', staff.id)
        }
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Staff Management (RBAC)</h1>
                    <p className="text-gray-400">
                        Manage team members and their access permissions
                    </p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 font-medium text-white hover:bg-primary-600"
                >
                    <UserPlus className="h-5 w-5" />
                    Add Staff Member
                </button>
            </div>

            {/* Stats */}
            <div className="mb-8 grid gap-4 sm:grid-cols-4">
                <StatCard
                    icon={<Users className="h-6 w-6" />}
                    value={staffMembers.length.toString()}
                    label="Total Staff"
                    color="blue"
                />
                <StatCard
                    icon={<CheckCircle className="h-6 w-6" />}
                    value={staffMembers.filter(m => m.status === 'active').length.toString()}
                    label="Active"
                    color="green"
                />
                <StatCard
                    icon={<Shield className="h-6 w-6" />}
                    value={staffMembers.filter(m => m.hasKavachApp).length.toString()}
                    label="With App"
                    color="purple"
                />
                <StatCard
                    icon={<AlertTriangle className="h-6 w-6" />}
                    value={staffMembers.filter(m => m.riskIndicators.length > 0).length.toString()}
                    label="Risk Flags"
                    color="red"
                />
            </div>

            {/* RBAC Legend */}
            <div className="mb-6 rounded-xl border border-border bg-surface-light p-4">
                <h3 className="mb-3 text-sm font-medium text-gray-400">Role Permissions (V2)</h3>
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="flex items-start gap-3">
                        <RoleBadge role="admin" />
                        <div className="text-xs text-gray-400">
                            Full access, manage staff, view all documents
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <RoleBadge role="editor" />
                        <div className="text-xs text-gray-400">
                            Scan & upload, view own documents only
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <RoleBadge role="viewer" />
                        <div className="text-xs text-gray-400">
                            Read-only, limited dashboard access
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="mb-6 flex items-center gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search staff..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-lg border border-border bg-surface-light py-2 pl-10 pr-4 text-white placeholder-gray-500 focus:border-primary-500 focus:outline-none"
                    />
                </div>
                <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value as RBACRole | 'all')}
                    className="rounded-lg border border-border bg-surface-light px-4 py-2 text-white"
                >
                    <option value="all">All Roles</option>
                    <option value="admin">Admin</option>
                    <option value="editor">Editor</option>
                    <option value="viewer">Viewer</option>
                </select>
            </div>

            {/* Staff List */}
            <div className="overflow-hidden rounded-xl border border-border">
                <table className="w-full">
                    <thead className="bg-surface-dark">
                        <tr>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Staff Member</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Role</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Categories</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Status</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Activity</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-surface-light">
                        {filteredStaff.map((member) => (
                            <tr key={member.id} className="hover:bg-surface-dark/50">
                                <td className="px-4 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-500/10 text-primary-500">
                                            {member.name.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-white">{member.name}</span>
                                                {member.hasKavachApp && (
                                                    <Shield className="h-4 w-4 text-green-500" title="Has Kavach App" />
                                                )}
                                                {member.riskIndicators.length > 0 && (
                                                    <AlertTriangle className="h-4 w-4 text-amber-500" title="Risk flags detected" />
                                                )}
                                            </div>
                                            <div className="text-sm text-gray-400">{member.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-4 py-4">
                                    <RoleBadge role={member.role} />
                                </td>
                                <td className="px-4 py-4">
                                    <div className="flex flex-wrap gap-1">
                                        {member.clientCategories.length > 0 ? (
                                            member.clientCategories.map((cat) => (
                                                <span key={cat} className="rounded-full bg-surface-dark px-2 py-1 text-xs text-gray-400">
                                                    {cat}
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-xs text-gray-500">All categories</span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-4 py-4">
                                    <StatusBadge status={member.status} />
                                </td>
                                <td className="px-4 py-4">
                                    <div className="text-sm text-white">{member.documentsScanned} docs</div>
                                    <div className="text-xs text-gray-400">{member.lastActive}</div>
                                </td>
                                <td className="px-4 py-4">
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setSelectedStaff(member)}
                                            className="rounded p-2 hover:bg-surface-dark"
                                            title="Edit"
                                        >
                                            <Edit className="h-4 w-4 text-gray-400" />
                                        </button>
                                        {member.hasKavachApp && member.status !== 'disabled' && (
                                            <button
                                                onClick={() => handleRemoteWipe(member)}
                                                className="rounded p-2 hover:bg-red-500/10"
                                                title="Remote Wipe"
                                            >
                                                <Trash2 className="h-4 w-4 text-red-400" />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Empty State */}
            {filteredStaff.length === 0 && (
                <div className="rounded-xl border border-border bg-surface-light py-16 text-center">
                    <Users className="mx-auto h-12 w-12 text-gray-500" />
                    <h3 className="mt-4 text-lg font-medium text-white">No staff members found</h3>
                    <p className="text-gray-400">Add team members to manage their access</p>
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
    color: 'blue' | 'green' | 'purple' | 'red'
}) {
    const colors = {
        blue: 'bg-blue-500/10 text-blue-500',
        green: 'bg-green-500/10 text-green-500',
        purple: 'bg-purple-500/10 text-purple-500',
        red: 'bg-red-500/10 text-red-500',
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

function RoleBadge({ role }: { role: RBACRole }) {
    const styles = {
        admin: 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
        editor: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
        viewer: 'bg-gray-500/10 text-gray-400 border border-gray-500/20',
    }

    const icons = {
        admin: <Shield className="h-3 w-3" />,
        editor: <Upload className="h-3 w-3" />,
        viewer: <Eye className="h-3 w-3" />,
    }

    return (
        <span className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${styles[role]}`}>
            {icons[role]}
            {role.charAt(0).toUpperCase() + role.slice(1)}
        </span>
    )
}

function StatusBadge({ status }: { status: 'active' | 'pending' | 'disabled' }) {
    const styles = {
        active: 'bg-green-500/10 text-green-400',
        pending: 'bg-amber-500/10 text-amber-400',
        disabled: 'bg-red-500/10 text-red-400',
    }

    const icons = {
        active: <div className="h-2 w-2 animate-pulse rounded-full bg-green-500" />,
        pending: <Clock className="h-3 w-3" />,
        disabled: <AlertTriangle className="h-3 w-3" />,
    }

    return (
        <span className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${styles[status]}`}>
            {icons[status]}
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    )
}
