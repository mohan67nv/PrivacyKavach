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
    Eye,
    Send
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function StaffDashboardPage() {
    const { colors } = useTheme()
    const router = useRouter()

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
        <div className="space-y-5">
            {/* Header */}
            <div>
                <h1 style={{ color: colors.textPrimary, fontSize: 20, fontWeight: 600 }}>
                    Staff Dashboard
                </h1>
                <p style={{ color: colors.textSecondary, fontSize: 13, marginTop: 4 }}>
                    Manage your assigned clients and document uploads
                </p>
            </div>

            {/* Overview Stats */}
            <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
                <StatCard colors={colors} icon={<Users className="h-4 w-4" />} value={stats.assignedClients} label="Assigned Clients" />
                <StatCard colors={colors} icon={<FileStack className="h-4 w-4" />} value={stats.totalUploads} label="Total Uploads" />
                <StatCard colors={colors} icon={<Clock className="h-4 w-4" />} value={stats.pendingConsents} label="Pending Consents" warning />
                <StatCard colors={colors} icon={<CheckCircle className="h-4 w-4" />} value={stats.completedToday} label="Completed Today" />
            </div>

            {/* Quick Actions */}
            <div className="grid gap-3 md:grid-cols-3">
                <button
                    onClick={() => router.push('/dashboard/staff/upload')}
                    style={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 8,
                        padding: 16,
                        textAlign: 'left',
                    }}
                    className="hover:opacity-80 transition-opacity flex items-center gap-4"
                >
                    <div style={{ backgroundColor: `${colors.accent}15`, padding: 10, borderRadius: 8 }}>
                        <Upload style={{ color: colors.accent }} className="h-5 w-5" />
                    </div>
                    <div>
                        <p style={{ color: colors.textPrimary, fontSize: 13, fontWeight: 500 }}>Upload Document</p>
                        <p style={{ color: colors.textMuted, fontSize: 11 }}>Add new PII document for a client</p>
                    </div>
                </button>
                <button
                    onClick={() => router.push('/dashboard/staff/consent')}
                    style={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 8,
                        padding: 16,
                        textAlign: 'left',
                    }}
                    className="hover:opacity-80 transition-opacity flex items-center gap-4"
                >
                    <div style={{ backgroundColor: `${colors.info}15`, padding: 10, borderRadius: 8 }}>
                        <Send style={{ color: colors.info }} className="h-5 w-5" />
                    </div>
                    <div>
                        <p style={{ color: colors.textPrimary, fontSize: 13, fontWeight: 500 }}>Send Consent Request</p>
                        <p style={{ color: colors.textMuted, fontSize: 11 }}>Request consent via WhatsApp</p>
                    </div>
                </button>
                <button
                    onClick={() => router.push('/dashboard/vault')}
                    style={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 8,
                        padding: 16,
                        textAlign: 'left',
                    }}
                    className="hover:opacity-80 transition-opacity flex items-center gap-4"
                >
                    <div style={{ backgroundColor: `${colors.warning}15`, padding: 10, borderRadius: 8 }}>
                        <Eye style={{ color: colors.warning }} className="h-5 w-5" />
                    </div>
                    <div>
                        <p style={{ color: colors.textPrimary, fontSize: 13, fontWeight: 500 }}>View Vault</p>
                        <p style={{ color: colors.textMuted, fontSize: 11 }}>Access document vault</p>
                    </div>
                </button>
            </div>

            {/* Two Column Layout */}
            <div className="grid gap-4 lg:grid-cols-2">
                {/* Assigned Clients */}
                <div style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 8 }}>
                    <div style={{ borderBottom: `1px solid ${colors.border}`, padding: '12px 16px' }} className="flex items-center justify-between">
                        <h2 style={{ color: colors.textPrimary, fontSize: 14, fontWeight: 500 }}>My Assigned Clients</h2>
                        <button
                            onClick={() => router.push('/dashboard/staff/clients')}
                            style={{ color: colors.accent, fontSize: 12 }}
                            className="hover:opacity-80"
                        >
                            View All →
                        </button>
                    </div>
                    <div>
                        {assignedClients.map((client, i) => (
                            <div 
                                key={client.id} 
                                style={{ 
                                    borderBottom: i < assignedClients.length - 1 ? `1px solid ${colors.border}` : 'none',
                                    padding: '12px 16px',
                                }}
                                className="flex items-center justify-between hover:opacity-80 transition-opacity cursor-pointer"
                            >
                                <div className="flex items-center gap-3">
                                    <div style={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: 8,
                                        backgroundColor: `${colors.accent}15`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: colors.accent,
                                        fontSize: 13,
                                        fontWeight: 600,
                                    }}>
                                        {client.name[0]}
                                    </div>
                                    <div>
                                        <p style={{ color: colors.textPrimary, fontSize: 13, fontWeight: 500 }}>{client.name}</p>
                                        <p style={{ color: colors.textMuted, fontSize: 11 }}>Last action: {client.lastAction}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="text-right">
                                        <p style={{ color: colors.textPrimary, fontSize: 13, fontWeight: 500 }}>{client.vaulted}</p>
                                        <p style={{ color: colors.textMuted, fontSize: 10 }}>Vaulted</p>
                                    </div>
                                    {client.pending > 0 && (
                                        <span style={{
                                            backgroundColor: `${colors.warning}15`,
                                            color: colors.warning,
                                            padding: '4px 8px',
                                            borderRadius: 12,
                                            fontSize: 10,
                                            fontWeight: 500,
                                        }}>
                                            {client.pending} pending
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* My Recent Uploads */}
                <div style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 8 }}>
                    <div style={{ borderBottom: `1px solid ${colors.border}`, padding: '12px 16px' }} className="flex items-center justify-between">
                        <h2 style={{ color: colors.textPrimary, fontSize: 14, fontWeight: 500 }}>My Recent Uploads</h2>
                        <button
                            onClick={() => router.push('/dashboard/staff/my-uploads')}
                            style={{ color: colors.accent, fontSize: 12 }}
                            className="hover:opacity-80"
                        >
                            View All →
                        </button>
                    </div>
                    <div>
                        {myUploads.map((upload, i) => (
                            <div 
                                key={upload.id} 
                                style={{ 
                                    borderBottom: i < myUploads.length - 1 ? `1px solid ${colors.border}` : 'none',
                                    padding: '12px 16px',
                                }}
                                className="flex items-center justify-between hover:opacity-80 transition-opacity cursor-pointer"
                            >
                                <div className="flex items-center gap-3">
                                    <div style={{
                                        padding: 8,
                                        borderRadius: 6,
                                        backgroundColor: colors.surfaceAlt,
                                    }}>
                                        <FileStack style={{ color: colors.textSecondary }} className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p style={{ color: colors.textPrimary, fontSize: 13, fontWeight: 500 }}>{upload.filename}</p>
                                        <p style={{ color: colors.textMuted, fontSize: 11 }}>{upload.client} • {upload.uploadedAt}</p>
                                    </div>
                                </div>
                                <span style={{
                                    backgroundColor: upload.status === 'consent_granted' ? `${colors.success}15` : `${colors.warning}15`,
                                    color: upload.status === 'consent_granted' ? colors.success : colors.warning,
                                    padding: '4px 8px',
                                    borderRadius: 12,
                                    fontSize: 10,
                                    fontWeight: 500,
                                }}>
                                    {upload.status === 'consent_granted' ? 'Consented' : 'Pending'}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Notice */}
            <div style={{
                backgroundColor: `${colors.info}10`,
                border: `1px solid ${colors.info}30`,
                borderRadius: 8,
                padding: 14,
            }}>
                <div className="flex items-start gap-3">
                    <AlertTriangle style={{ color: colors.info }} className="h-4 w-4 mt-0.5" />
                    <div>
                        <p style={{ color: colors.textPrimary, fontSize: 13, fontWeight: 500 }}>Limited Access</p>
                        <p style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2 }}>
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
    colors,
    icon,
    value,
    label,
    warning,
}: {
    colors: any
    icon: React.ReactNode
    value: number | string
    label: string
    warning?: boolean
}) {
    return (
        <div style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            borderRadius: 8,
            padding: 14,
        }}>
            <div style={{
                width: 32,
                height: 32,
                borderRadius: 6,
                backgroundColor: warning ? `${colors.warning}15` : `${colors.accent}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: warning ? colors.warning : colors.accent,
                marginBottom: 10,
            }}>
                {icon}
            </div>
            <p style={{ fontSize: 20, fontWeight: 600, color: colors.textPrimary }}>{value}</p>
            <p style={{ fontSize: 11, color: colors.textMuted, marginTop: 2 }}>{label}</p>
        </div>
    )
}
