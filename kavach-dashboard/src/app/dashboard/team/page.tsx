'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
    Users,
    Plus,
    MoreVertical,
    Mail,
    Phone,
    Shield,
    Trash2,
    Edit,
    UserPlus,
    Building2,
    CheckCircle,
    Clock,
    XCircle,
    Send,
    X,
    Briefcase
} from 'lucide-react'

// Staff member type
interface StaffMember {
    id: string
    name: string
    email: string
    phone: string
    role: 'admin' | 'manager' | 'staff'
    department: string
    status: 'active' | 'pending' | 'inactive'
    joinedAt: string
    documentsScanned: number
}

// Department type
interface Department {
    id: string
    name: string
    staffCount: number
}

export default function TeamManagementPage() {
    const router = useRouter()
    const [activeTab, setActiveTab] = useState<'members' | 'departments' | 'ca'>('members')
    const [showInviteModal, setShowInviteModal] = useState(false)
    const [inviteType, setInviteType] = useState<'staff' | 'ca'>('staff')
    const [inviteForm, setInviteForm] = useState({
        name: '',
        email: '',
        phone: '',
        role: 'staff',
        department: '',
    })
    const [sending, setSending] = useState(false)

    // Sample data
    const staffMembers: StaffMember[] = [
        {
            id: '1',
            name: 'Rahul Sharma',
            email: 'rahul@company.com',
            phone: '+91 98765 43210',
            role: 'admin',
            department: 'Operations',
            status: 'active',
            joinedAt: '2024-01-01',
            documentsScanned: 234,
        },
        {
            id: '2',
            name: 'Priya Patel',
            email: 'priya@company.com',
            phone: '+91 87654 32109',
            role: 'manager',
            department: 'Sales',
            status: 'active',
            joinedAt: '2024-01-15',
            documentsScanned: 156,
        },
        {
            id: '3',
            name: 'Amit Kumar',
            email: 'amit@company.com',
            phone: '+91 76543 21098',
            role: 'staff',
            department: 'Field Operations',
            status: 'pending',
            joinedAt: '2024-02-01',
            documentsScanned: 0,
        },
    ]

    const departments: Department[] = [
        { id: '1', name: 'Operations', staffCount: 5 },
        { id: '2', name: 'Sales', staffCount: 8 },
        { id: '3', name: 'Field Operations', staffCount: 12 },
        { id: '4', name: 'Finance', staffCount: 3 },
    ]

    // Sample CA partnerships
    const caPartnerships = [
        { id: '1', name: 'ABC Associates', email: 'partners@abc.com', phone: '+91 98123 45678', status: 'active', since: '2024-01-01' },
    ]

    const getRoleBadgeColor = (role: string) => {
        switch (role) {
            case 'admin': return 'bg-purple-500/10 text-purple-400'
            case 'manager': return 'bg-blue-500/10 text-blue-400'
            default: return 'bg-gray-500/10 text-gray-400'
        }
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'active': return <CheckCircle className="h-4 w-4 text-emerald-400" />
            case 'pending': return <Clock className="h-4 w-4 text-amber-400" />
            default: return <XCircle className="h-4 w-4 text-red-400" />
        }
    }

    const handleInvite = async () => {
        setSending(true)
        await new Promise(r => setTimeout(r, 1500))
        setSending(false)
        setShowInviteModal(false)
        setInviteForm({ name: '', email: '', phone: '', role: 'staff', department: '' })
        // TODO: Show success toast
    }

    const openInviteModal = (type: 'staff' | 'ca') => {
        setInviteType(type)
        setShowInviteModal(true)
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Team Management</h1>
                    <p className="mt-1 text-gray-400">
                        Manage staff members, departments, and CA partnerships
                    </p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => openInviteModal('ca')}
                        className="flex items-center gap-2 rounded-xl bg-surface-light px-4 py-2 font-medium transition hover:bg-surface-lighter"
                    >
                        <Briefcase className="h-5 w-5" />
                        Invite CA Partner
                    </button>
                    <button
                        onClick={() => openInviteModal('staff')}
                        className="flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2 font-medium text-white transition hover:bg-primary-600"
                    >
                        <UserPlus className="h-5 w-5" />
                        Invite Staff
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <div className="bento-card">
                    <div className="mb-2 text-gray-400">Total Staff</div>
                    <div className="text-3xl font-bold">{staffMembers.length}</div>
                </div>
                <div className="bento-card">
                    <div className="mb-2 text-gray-400">Active</div>
                    <div className="text-3xl font-bold text-emerald-400">
                        {staffMembers.filter(s => s.status === 'active').length}
                    </div>
                </div>
                <div className="bento-card">
                    <div className="mb-2 text-gray-400">Pending Invites</div>
                    <div className="text-3xl font-bold text-amber-400">
                        {staffMembers.filter(s => s.status === 'pending').length}
                    </div>
                </div>
                <div className="bento-card">
                    <div className="mb-2 text-gray-400">CA Partners</div>
                    <div className="text-3xl font-bold text-primary-400">{caPartnerships.length}</div>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-border">
                <div className="flex gap-8">
                    <button
                        onClick={() => setActiveTab('members')}
                        className={`border-b-2 pb-3 text-sm font-medium transition ${activeTab === 'members'
                                ? 'border-primary-500 text-primary-400'
                                : 'border-transparent text-gray-400 hover:text-white'
                            }`}
                    >
                        <Users className="mr-2 inline h-4 w-4" />
                        Team Members
                    </button>
                    <button
                        onClick={() => setActiveTab('departments')}
                        className={`border-b-2 pb-3 text-sm font-medium transition ${activeTab === 'departments'
                                ? 'border-primary-500 text-primary-400'
                                : 'border-transparent text-gray-400 hover:text-white'
                            }`}
                    >
                        <Building2 className="mr-2 inline h-4 w-4" />
                        Departments
                    </button>
                    <button
                        onClick={() => setActiveTab('ca')}
                        className={`border-b-2 pb-3 text-sm font-medium transition ${activeTab === 'ca'
                                ? 'border-primary-500 text-primary-400'
                                : 'border-transparent text-gray-400 hover:text-white'
                            }`}
                    >
                        <Briefcase className="mr-2 inline h-4 w-4" />
                        CA Partnerships
                    </button>
                </div>
            </div>

            {/* Content */}
            {activeTab === 'members' && (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {staffMembers.map((member) => (
                        <div
                            key={member.id}
                            className="rounded-xl border border-border bg-surface-light p-4"
                        >
                            <div className="mb-4 flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-500/10 text-lg font-bold text-primary-400">
                                        {member.name.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">{member.name}</h3>
                                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getRoleBadgeColor(member.role)}`}>
                                            {member.role}
                                        </span>
                                    </div>
                                </div>
                                {getStatusIcon(member.status)}
                            </div>

                            <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2 text-gray-400">
                                    <Mail className="h-4 w-4" />
                                    <span>{member.email}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-400">
                                    <Building2 className="h-4 w-4" />
                                    <span>{member.department}</span>
                                </div>
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                                <div>
                                    <span className="text-lg font-bold">{member.documentsScanned}</span>
                                    <span className="ml-1 text-xs text-gray-400">docs scanned</span>
                                </div>
                                <div className="flex gap-2">
                                    <button className="rounded-lg p-2 text-gray-400 hover:bg-surface-lighter hover:text-white">
                                        <Edit className="h-4 w-4" />
                                    </button>
                                    <button className="rounded-lg p-2 text-gray-400 hover:bg-red-500/10 hover:text-red-400">
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Add Member Card */}
                    <button
                        onClick={() => openInviteModal('staff')}
                        className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface-light p-8 text-gray-400 transition hover:border-primary-500/50 hover:text-primary-400"
                    >
                        <UserPlus className="h-8 w-8" />
                        <span>Invite New Staff</span>
                    </button>
                </div>
            )}

            {activeTab === 'departments' && (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {departments.map((dept) => (
                        <div key={dept.id} className="bento-card">
                            <div className="flex items-center justify-between">
                                <Building2 className="h-8 w-8 text-primary-400" />
                                <button className="rounded-lg p-1 text-gray-400 hover:bg-surface-lighter hover:text-white">
                                    <MoreVertical className="h-4 w-4" />
                                </button>
                            </div>
                            <h3 className="mt-4 text-lg font-semibold">{dept.name}</h3>
                            <p className="text-sm text-gray-400">{dept.staffCount} members</p>
                        </div>
                    ))}

                    <button className="bento-card flex flex-col items-center justify-center gap-2 border-dashed text-gray-400 hover:border-primary-500/50 hover:text-primary-400">
                        <Plus className="h-8 w-8" />
                        <span>Add Department</span>
                    </button>
                </div>
            )}

            {activeTab === 'ca' && (
                <div className="space-y-4">
                    <div className="rounded-lg border border-primary-500/30 bg-primary-500/5 p-4">
                        <h3 className="font-medium text-primary-300">Why Partner with a CA?</h3>
                        <p className="mt-1 text-sm text-gray-400">
                            A Chartered Accountant partner can help you maintain DPDP compliance, generate audit reports,
                            and provide expert guidance on data protection regulations.
                        </p>
                    </div>

                    {caPartnerships.length > 0 ? (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {caPartnerships.map((ca) => (
                                <div key={ca.id} className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                                    <div className="mb-3 flex items-center gap-3">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-lg font-bold text-emerald-400">
                                            <Briefcase className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold">{ca.name}</h3>
                                            <span className="text-xs text-emerald-400">Active Partner</span>
                                        </div>
                                    </div>
                                    <div className="space-y-2 text-sm text-gray-400">
                                        <div className="flex items-center gap-2">
                                            <Mail className="h-4 w-4" />
                                            <span>{ca.email}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Phone className="h-4 w-4" />
                                            <span>{ca.phone}</span>
                                        </div>
                                    </div>
                                    <div className="mt-4 border-t border-emerald-500/20 pt-3 text-xs text-gray-500">
                                        Partner since {ca.since}
                                    </div>
                                </div>
                            ))}

                            <button
                                onClick={() => openInviteModal('ca')}
                                className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border p-8 text-gray-400 transition hover:border-primary-500/50 hover:text-primary-400"
                            >
                                <Briefcase className="h-8 w-8" />
                                <span>Invite Another CA</span>
                            </button>
                        </div>
                    ) : (
                        <div className="rounded-xl border border-dashed border-border py-12 text-center">
                            <Briefcase className="mx-auto mb-4 h-12 w-12 text-gray-500" />
                            <p className="text-gray-400">No CA partnerships yet</p>
                            <button
                                onClick={() => openInviteModal('ca')}
                                className="mt-4 rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-600"
                            >
                                Invite a CA Partner
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Role Permissions */}
            {activeTab === 'members' && (
                <div className="rounded-xl border border-border bg-surface-light p-6">
                    <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold">
                        <Shield className="h-5 w-5 text-primary-400" />
                        Role Permissions
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-border text-left text-gray-400">
                                    <th className="pb-3 pr-8">Permission</th>
                                    <th className="pb-3 pr-8">Admin</th>
                                    <th className="pb-3 pr-8">Manager</th>
                                    <th className="pb-3">Staff</th>
                                </tr>
                            </thead>
                            <tbody className="text-gray-300">
                                <tr className="border-b border-border/50">
                                    <td className="py-3 pr-8">View Dashboard</td>
                                    <td className="py-3 pr-8">✅</td>
                                    <td className="py-3 pr-8">✅</td>
                                    <td className="py-3">✅</td>
                                </tr>
                                <tr className="border-b border-border/50">
                                    <td className="py-3 pr-8">Scan Documents</td>
                                    <td className="py-3 pr-8">✅</td>
                                    <td className="py-3 pr-8">✅</td>
                                    <td className="py-3">✅</td>
                                </tr>
                                <tr className="border-b border-border/50">
                                    <td className="py-3 pr-8">View All Vault</td>
                                    <td className="py-3 pr-8">✅</td>
                                    <td className="py-3 pr-8">✅</td>
                                    <td className="py-3">❌</td>
                                </tr>
                                <tr className="border-b border-border/50">
                                    <td className="py-3 pr-8">Manage Consents</td>
                                    <td className="py-3 pr-8">✅</td>
                                    <td className="py-3 pr-8">✅</td>
                                    <td className="py-3">❌</td>
                                </tr>
                                <tr className="border-b border-border/50">
                                    <td className="py-3 pr-8">Generate Reports</td>
                                    <td className="py-3 pr-8">✅</td>
                                    <td className="py-3 pr-8">✅</td>
                                    <td className="py-3">❌</td>
                                </tr>
                                <tr>
                                    <td className="py-3 pr-8">Manage Team</td>
                                    <td className="py-3 pr-8">✅</td>
                                    <td className="py-3 pr-8">❌</td>
                                    <td className="py-3">❌</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Invite Modal */}
            {showInviteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-surface-light p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-xl font-bold">
                                {inviteType === 'staff' ? 'Invite Staff Member' : 'Invite CA Partner'}
                            </h2>
                            <button
                                onClick={() => setShowInviteModal(false)}
                                className="rounded-lg p-1 text-gray-400 hover:bg-surface-lighter hover:text-white"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm text-gray-400">Full Name</label>
                                <input
                                    type="text"
                                    value={inviteForm.name}
                                    onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
                                    placeholder={inviteType === 'staff' ? 'Staff member name' : 'CA firm name'}
                                    className="w-full rounded-lg border border-border bg-surface-dark px-4 py-2 focus:border-primary-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm text-gray-400">Email</label>
                                <input
                                    type="email"
                                    value={inviteForm.email}
                                    onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                                    placeholder="email@example.com"
                                    className="w-full rounded-lg border border-border bg-surface-dark px-4 py-2 focus:border-primary-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm text-gray-400">WhatsApp Number</label>
                                <div className="flex">
                                    <span className="flex items-center rounded-l-lg border border-r-0 border-border bg-surface-dark px-3 text-gray-400">
                                        +91
                                    </span>
                                    <input
                                        type="tel"
                                        value={inviteForm.phone}
                                        onChange={(e) => setInviteForm({ ...inviteForm, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                                        placeholder="10 digit number"
                                        className="flex-1 rounded-r-lg border border-border bg-surface-dark px-4 py-2 focus:border-primary-500 focus:outline-none"
                                    />
                                </div>
                            </div>
                            {inviteType === 'staff' && (
                                <>
                                    <div>
                                        <label className="mb-1 block text-sm text-gray-400">Role</label>
                                        <select
                                            value={inviteForm.role}
                                            onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
                                            className="w-full rounded-lg border border-border bg-surface-dark px-4 py-2 focus:border-primary-500 focus:outline-none"
                                        >
                                            <option value="staff">Staff</option>
                                            <option value="manager">Manager</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-sm text-gray-400">Department</label>
                                        <select
                                            value={inviteForm.department}
                                            onChange={(e) => setInviteForm({ ...inviteForm, department: e.target.value })}
                                            className="w-full rounded-lg border border-border bg-surface-dark px-4 py-2 focus:border-primary-500 focus:outline-none"
                                        >
                                            <option value="">Select department</option>
                                            {departments.map(d => (
                                                <option key={d.id} value={d.name}>{d.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setShowInviteModal(false)}
                                className="flex-1 rounded-lg bg-surface-lighter py-2 font-medium text-gray-400 transition hover:text-white"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleInvite}
                                disabled={sending || !inviteForm.name || !inviteForm.phone}
                                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-500 py-2 font-medium text-white transition hover:bg-primary-600 disabled:opacity-50"
                            >
                                {sending ? (
                                    'Sending...'
                                ) : (
                                    <>
                                        <Send className="h-4 w-4" />
                                        Send Invite
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
