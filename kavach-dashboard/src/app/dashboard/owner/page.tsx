'use client'

import { useRouter } from 'next/navigation'
import {
    FileStack,
    Eye,
    Shield,
    Lock,
    Trash2,
    Download,
    CheckCircle,
    AlertTriangle,
    TrendingUp,
    Users,
    Building2
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function OwnerDashboardPage() {
    const { colors } = useTheme()
    const router = useRouter()

    // Sample data
    const vaultStats = {
        totalDocuments: 156,
        pendingConsents: 3,
        caAccesses: 28,
        erasureRequests: 1,
    }

    const recentAccesses = [
        { id: '1', caName: 'ABC & Associates', document: 'PAN Card', time: '2 hours ago', purpose: 'ITR Filing' },
        { id: '2', caName: 'ABC & Associates', document: 'Form 16', time: '1 day ago', purpose: 'ITR Filing' },
        { id: '3', caName: 'ABC & Associates', document: 'Bank Statement', time: '3 days ago', purpose: 'Loan Application' },
    ]

    const linkedCAs = [
        { id: '1', name: 'ABC & Associates', documentsShared: 45, lastAccess: '2 hours ago', status: 'active' },
    ]

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 style={{ color: colors.textPrimary, fontSize: 20, fontWeight: 600 }}>
                        Business Owner Dashboard
                    </h1>
                    <p style={{ color: colors.textSecondary, fontSize: 13, marginTop: 4 }}>
                        Manage your documents and control CA access transparently
                    </p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => router.push('/dashboard/owner/ca-access')}
                        style={{
                            backgroundColor: `${colors.accent}15`,
                            border: `2px solid ${colors.accent}`,
                            borderRadius: 6,
                            padding: '8px 14px',
                            fontSize: 12,
                            color: colors.accent,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                        }}
                        className="hover:opacity-80 transition-opacity"
                    >
                        <Eye className="h-3.5 w-3.5" />
                        View CA Activity
                    </button>
                </div>
            </div>

            {/* Vault Summary */}
            <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
                <StatCard colors={colors} icon={<FileStack className="h-4 w-4" />} value={vaultStats.totalDocuments} label="Documents in Vault" />
                <StatCard colors={colors} icon={<Eye className="h-4 w-4" />} value={vaultStats.caAccesses} label="CA Accesses (30d)" />
                <StatCard colors={colors} icon={<AlertTriangle className="h-4 w-4" />} value={vaultStats.pendingConsents} label="Pending Consents" warning />
                <StatCard colors={colors} icon={<Trash2 className="h-4 w-4" />} value={vaultStats.erasureRequests} label="Erasure Requests" error />
            </div>

            {/* Linked CAs - Transparency Section */}
            <div style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: 8,
            }}>
                <div style={{ borderBottom: `1px solid ${colors.border}`, padding: '12px 16px' }} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Building2 style={{ color: colors.accent }} className="h-4 w-4" />
                        <h2 style={{ color: colors.textPrimary, fontSize: 14, fontWeight: 500 }}>Linked CA Partners</h2>
                    </div>
                    <button
                        onClick={() => router.push('/dashboard/owner/link-ca')}
                        style={{ color: colors.accent, fontSize: 12 }}
                        className="hover:opacity-80"
                    >
                        + Link New CA
                    </button>
                </div>
                <div>
                    {linkedCAs.map((ca) => (
                        <div key={ca.id} style={{ padding: '14px 16px' }} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 8,
                                    backgroundColor: `${colors.accent}15`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: colors.accent,
                                }}>
                                    <Building2 className="h-5 w-5" />
                                </div>
                                <div>
                                    <p style={{ color: colors.textPrimary, fontSize: 13, fontWeight: 500 }}>{ca.name}</p>
                                    <p style={{ color: colors.textMuted, fontSize: 11 }}>
                                        {ca.documentsShared} documents shared • Last access: {ca.lastAccess}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <span style={{
                                    backgroundColor: `${colors.success}15`,
                                    color: colors.success,
                                    fontSize: 10,
                                    padding: '3px 8px',
                                    borderRadius: 10,
                                    fontWeight: 500,
                                }}>Active</span>
                                <button
                                    onClick={() => router.push(`/dashboard/owner/ca/${ca.id}`)}
                                    style={{
                                        backgroundColor: colors.surfaceAlt,
                                        border: `1px solid ${colors.border}`,
                                        borderRadius: 6,
                                        padding: '6px 12px',
                                        fontSize: 11,
                                        color: colors.textSecondary,
                                    }}
                                    className="hover:opacity-80 transition-opacity"
                                >
                                    Manage
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* CA Access Log - Transparency */}
            <div style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: 8,
            }}>
                <div style={{ borderBottom: `1px solid ${colors.border}`, padding: '12px 16px' }} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Eye style={{ color: colors.accent }} className="h-4 w-4" />
                        <h2 style={{ color: colors.textPrimary, fontSize: 14, fontWeight: 500 }}>Recent CA Access</h2>
                        <span style={{
                            backgroundColor: `${colors.info}15`,
                            color: colors.info,
                            fontSize: 9,
                            padding: '2px 6px',
                            borderRadius: 8,
                            fontWeight: 500,
                        }}>TRANSPARENCY</span>
                    </div>
                    <button
                        onClick={() => router.push('/dashboard/owner/ca-access')}
                        style={{ color: colors.accent, fontSize: 12 }}
                        className="hover:opacity-80"
                    >
                        View All →
                    </button>
                </div>
                <div>
                    {recentAccesses.map((access, i) => (
                        <div 
                            key={access.id} 
                            style={{ 
                                borderBottom: i < recentAccesses.length - 1 ? `1px solid ${colors.border}` : 'none',
                                padding: '12px 16px',
                            }}
                            className="flex items-center justify-between"
                        >
                            <div className="flex items-center gap-3">
                                <div style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: 6,
                                    backgroundColor: `${colors.info}15`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: colors.info,
                                }}>
                                    <Eye className="h-4 w-4" />
                                </div>
                                <div>
                                    <p style={{ color: colors.textPrimary, fontSize: 13 }}>
                                        <span style={{ fontWeight: 500 }}>{access.caName}</span> accessed <span style={{ fontWeight: 500 }}>{access.document}</span>
                                    </p>
                                    <p style={{ color: colors.textMuted, fontSize: 11 }}>Purpose: {access.purpose}</p>
                                </div>
                            </div>
                            <span style={{ color: colors.textMuted, fontSize: 11 }}>{access.time}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid gap-3 md:grid-cols-4">
                <QuickAction
                    colors={colors}
                    icon={<FileStack className="h-5 w-5" />}
                    title="My Vault"
                    description="View all documents"
                    onClick={() => router.push('/dashboard/vault')}
                />
                <QuickAction
                    colors={colors}
                    icon={<Shield className="h-5 w-5" />}
                    title="Permissions"
                    description="Manage document access"
                    onClick={() => router.push('/dashboard/owner/permissions')}
                />
                <QuickAction
                    colors={colors}
                    icon={<Download className="h-5 w-5" />}
                    title="Data Export"
                    description="Download your data"
                    onClick={() => router.push('/dashboard/owner/export')}
                />
                <QuickAction
                    colors={colors}
                    icon={<Trash2 className="h-5 w-5" />}
                    title="Erasure Request"
                    description="Request data deletion"
                    onClick={() => router.push('/dashboard/owner/erasure')}
                    warning
                />
            </div>

            {/* DPDP Rights Notice */}
            <div style={{
                backgroundColor: `${colors.info}10`,
                border: `1px solid ${colors.info}30`,
                borderRadius: 8,
                padding: 14,
            }}>
                <div className="flex items-start gap-3">
                    <Shield style={{ color: colors.info }} className="h-4 w-4 mt-0.5" />
                    <div>
                        <p style={{ color: colors.textPrimary, fontSize: 13, fontWeight: 500 }}>Your Data Rights under DPDP 2026</p>
                        <p style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>
                            You have the right to access, correct, and delete your personal data. All CA access to your documents is logged for full transparency.
                        </p>
                        <button
                            onClick={() => router.push('/dashboard/owner/rights')}
                            style={{
                                marginTop: 10,
                                backgroundColor: `${colors.info}15`,
                                border: `1px solid ${colors.info}`,
                                borderRadius: 6,
                                padding: '6px 12px',
                                fontSize: 12,
                                color: colors.info,
                            }}
                            className="hover:opacity-80 transition-opacity"
                        >
                            Learn About Your Rights →
                        </button>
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
    error,
}: {
    colors: any
    icon: React.ReactNode
    value: number | string
    label: string
    warning?: boolean
    error?: boolean
}) {
    const iconColor = error ? colors.error : warning ? colors.warning : colors.accent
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
                backgroundColor: `${iconColor}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: iconColor,
                marginBottom: 10,
            }}>
                {icon}
            </div>
            <p style={{ fontSize: 20, fontWeight: 600, color: colors.textPrimary }}>{value}</p>
            <p style={{ fontSize: 11, color: colors.textMuted, marginTop: 2 }}>{label}</p>
        </div>
    )
}

function QuickAction({
    colors,
    icon,
    title,
    description,
    onClick,
    warning,
}: {
    colors: any
    icon: React.ReactNode
    title: string
    description: string
    onClick: () => void
    warning?: boolean
}) {
    const iconColor = warning ? colors.error : colors.accent
    return (
        <button
            onClick={onClick}
            style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: 8,
                padding: 16,
                textAlign: 'left',
            }}
            className="hover:opacity-80 transition-opacity"
        >
            <div style={{
                width: 40,
                height: 40,
                borderRadius: 8,
                backgroundColor: `${iconColor}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: iconColor,
                marginBottom: 12,
            }}>
                {icon}
            </div>
            <p style={{ color: colors.textPrimary, fontSize: 13, fontWeight: 500 }}>{title}</p>
            <p style={{ color: colors.textMuted, fontSize: 11, marginTop: 2 }}>{description}</p>
        </button>
    )
}
