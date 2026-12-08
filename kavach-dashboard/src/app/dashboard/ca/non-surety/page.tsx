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
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

interface NonSuretyClient {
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

export default function NonSuretyClientsPage() {
    const { colors } = useTheme()
    const [searchQuery, setSearchQuery] = useState('')
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [copiedLink, setCopiedLink] = useState<string | null>(null)

    const clients: NonSuretyClient[] = [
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

    const getStatusStyle = (status: 'active' | 'expired' | 'completed') => {
        switch (status) {
            case 'active': return { bg: `${colors.success}15`, text: colors.success }
            case 'completed': return { bg: `${colors.info}15`, text: colors.info }
            case 'expired': return { bg: `${colors.error}15`, text: colors.error }
        }
    }

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 style={{ color: colors.textPrimary, fontSize: 22, fontWeight: 700 }}>Non-Surety Clients</h1>
                    <p style={{ color: colors.textSecondary, fontSize: 13, marginTop: 4 }}>
                        Manage clients who upload via web links instead of the app
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    style={{
                        backgroundColor: `${colors.accent}15`,
                        border: `2px solid ${colors.accent}`,
                        borderRadius: 8,
                        padding: '10px 16px',
                        fontSize: 13,
                        color: colors.accent,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                    }}
                    className="hover:opacity-80 transition-opacity"
                >
                    <Plus className="h-4 w-4" />
                    Generate Upload Link
                </button>
            </div>

            {/* Stats */}
            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard colors={colors} icon={<Users className="h-5 w-5" />} value="12" label="Non-App Clients" />
                <StatCard colors={colors} icon={<Link2 className="h-5 w-5" />} value="8" label="Active Links" color={colors.success} />
                <StatCard colors={colors} icon={<FileText className="h-5 w-5" />} value="47" label="Documents Uploaded" color={colors.info} />
            </div>

            {/* Search */}
            <div className="flex items-center gap-4">
                <div className="relative flex-1">
                    <Search style={{ color: colors.textMuted }} className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Search clients..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            width: '100%',
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 8,
                            padding: '10px 12px 10px 38px',
                            color: colors.textPrimary,
                            fontSize: 13,
                        }}
                        className="focus:outline-none"
                    />
                </div>
                <select
                    style={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 8,
                        padding: '10px 14px',
                        color: colors.textPrimary,
                        fontSize: 13,
                    }}
                    className="focus:outline-none"
                >
                    <option>All Status</option>
                    <option>Active</option>
                    <option>Completed</option>
                    <option>Expired</option>
                </select>
            </div>

            {/* Client List */}
            <div className="space-y-4">
                {filteredClients.map((client) => {
                    const statusStyle = getStatusStyle(client.status)
                    return (
                        <div
                            key={client.id}
                            style={{
                                backgroundColor: colors.surface,
                                border: `1px solid ${colors.border}`,
                                borderRadius: 10,
                                padding: 20,
                            }}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3">
                                        <h3 style={{ color: colors.textPrimary, fontSize: 16, fontWeight: 600 }}>
                                            {client.name}
                                        </h3>
                                        <span style={{
                                            backgroundColor: statusStyle.bg,
                                            color: statusStyle.text,
                                            padding: '4px 10px',
                                            borderRadius: 12,
                                            fontSize: 11,
                                            fontWeight: 500,
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 4,
                                        }}>
                                            {client.status === 'active' && <div style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.success }} />}
                                            {client.status === 'completed' && <CheckCircle className="h-3 w-3" />}
                                            {client.status === 'expired' && <AlertCircle className="h-3 w-3" />}
                                            {client.status.charAt(0).toUpperCase() + client.status.slice(1)}
                                        </span>
                                    </div>
                                    <p style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>{client.purpose}</p>
                                </div>
                                <button style={{ color: colors.textMuted, padding: 4 }} className="hover:opacity-70">
                                    <MoreVertical className="h-5 w-5" />
                                </button>
                            </div>

                            <div className="mt-4 grid gap-4 sm:grid-cols-4">
                                <div>
                                    <span style={{ color: colors.textMuted, fontSize: 10 }}>Phone</span>
                                    <p style={{ color: colors.textPrimary, fontSize: 13 }}>{client.phone}</p>
                                </div>
                                <div>
                                    <span style={{ color: colors.textMuted, fontSize: 10 }}>Email</span>
                                    <p style={{ color: colors.textPrimary, fontSize: 13 }}>{client.email}</p>
                                </div>
                                <div>
                                    <span style={{ color: colors.textMuted, fontSize: 10 }}>Documents</span>
                                    <p style={{ color: colors.textPrimary, fontSize: 13 }}>
                                        {client.documentsUploaded} / {client.maxUploads}
                                    </p>
                                </div>
                                <div>
                                    <span style={{ color: colors.textMuted, fontSize: 10 }}>Last Activity</span>
                                    <p style={{ color: colors.textPrimary, fontSize: 13 }}>{client.lastActivity}</p>
                                </div>
                            </div>

                            {/* Upload Link Section */}
                            <div style={{
                                marginTop: 16,
                                backgroundColor: colors.surfaceAlt,
                                borderRadius: 8,
                                padding: 12,
                            }}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2" style={{ color: colors.textSecondary, fontSize: 12 }}>
                                        <Link2 className="h-4 w-4" />
                                        <span style={{ fontFamily: 'monospace' }}>{client.linkCode}</span>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleCopyLink(client.uploadLink, client.id)}
                                            style={{
                                                backgroundColor: colors.surface,
                                                border: `1px solid ${colors.border}`,
                                                borderRadius: 6,
                                                padding: '6px 12px',
                                                fontSize: 12,
                                                color: colors.textPrimary,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 4,
                                            }}
                                            className="hover:opacity-80"
                                        >
                                            {copiedLink === client.id ? (
                                                <>
                                                    <CheckCircle className="h-4 w-4" style={{ color: colors.success }} />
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
                                            style={{
                                                backgroundColor: colors.surface,
                                                border: `1px solid ${colors.border}`,
                                                borderRadius: 6,
                                                padding: '6px 12px',
                                                fontSize: 12,
                                                color: colors.textPrimary,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 4,
                                            }}
                                            className="hover:opacity-80"
                                        >
                                            <ExternalLink className="h-4 w-4" />
                                            Open
                                        </a>
                                    </div>
                                </div>
                                {client.status === 'active' && (
                                    <div className="mt-2 flex items-center gap-1" style={{ color: colors.textMuted, fontSize: 11 }}>
                                        <Clock className="h-3 w-3" />
                                        Expires: {client.expiresAt}
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Empty State */}
            {filteredClients.length === 0 && (
                <div style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 10,
                    padding: 64,
                    textAlign: 'center',
                }}>
                    <Users style={{ color: colors.textMuted }} className="mx-auto h-12 w-12" />
                    <h3 style={{ color: colors.textPrimary, fontSize: 16, fontWeight: 500, marginTop: 16 }}>No clients found</h3>
                    <p style={{ color: colors.textSecondary, fontSize: 13 }}>
                        Generate an upload link for clients without the Surety app
                    </p>
                </div>
            )}
        </div>
    )
}

function StatCard({ colors, icon, value, label, color }: { colors: any; icon: React.ReactNode; value: string; label: string; color?: string }) {
    const iconColor = color || colors.accent
    return (
        <div style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            borderRadius: 10,
            padding: 16,
        }}>
            <div style={{
                display: 'inline-flex',
                backgroundColor: `${iconColor}15`,
                borderRadius: 8,
                padding: 10,
                color: iconColor,
                marginBottom: 10,
            }}>
                {icon}
            </div>
            <p style={{ color: colors.textPrimary, fontSize: 22, fontWeight: 700 }}>{value}</p>
            <p style={{ color: colors.textMuted, fontSize: 12 }}>{label}</p>
        </div>
    )
}
