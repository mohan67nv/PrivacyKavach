'use client'

import { useRouter } from 'next/navigation'
import {
    FileStack,
    Users,
    CheckCircle,
    AlertTriangle,
    Trash2,
    TrendingUp,
    BarChart3,
    Send,
    Award
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function SoloDashboardPage() {
    const { colors } = useTheme()
    const router = useRouter()

    // Sample compliance data
    const complianceScore = 91

    const stats = {
        totalDocuments: 256,
        consentsCollected: 198,
        pendingConsents: 8,
        customers: 45,
        erasureRequests: 2
    }

    // Recent activity
    const recentActivity = [
        { id: '1', type: 'consent', description: 'Consent received from +91 98765 XXXXX', time: '5 mins ago', icon: '✅' },
        { id: '2', type: 'vault', description: 'Bank statement auto-vaulted', time: '1 hour ago', icon: '🔒' },
        { id: '3', type: 'erasure', description: 'Erasure request submitted', time: '3 hours ago', icon: '🗑️' },
        { id: '4', type: 'consent', description: 'Consent reminder sent', time: '1 day ago', icon: '📤' },
    ]

    // Pending actions
    const pendingActions = [
        { id: '1', type: 'consent', title: '8 pending consents', description: 'Documents awaiting customer consent', priority: 'medium' },
        { id: '2', type: 'erasure', title: '2 erasure requests', description: 'Pending data deletion approvals', priority: 'high' },
    ]

    const getScoreColor = (score: number) => {
        if (score >= 90) return colors.success
        if (score >= 70) return colors.warning
        return colors.error
    }

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 style={{ color: colors.textPrimary, fontSize: 20, fontWeight: 600 }}>
                        Solo Owner Dashboard
                    </h1>
                    <p style={{ color: colors.textSecondary, fontSize: 13, marginTop: 4 }}>
                        Complete DPDP compliance management for your business
                    </p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => router.push('/dashboard/solo/reports')}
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
                        <BarChart3 className="h-3.5 w-3.5" />
                        Reports
                    </button>
                    <button
                        onClick={() => router.push('/dashboard/certificates')}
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
                        <Award className="h-3.5 w-3.5" />
                        Get Certificate
                    </button>
                </div>
            </div>

            {/* Compliance Score */}
            <div style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: 8,
                padding: 20,
            }}>
                <div className="flex items-center gap-6">
                    <div style={{ position: 'relative', width: 80, height: 80 }}>
                        <svg className="h-20 w-20 -rotate-90">
                            <circle
                                cx="40"
                                cy="40"
                                r="32"
                                fill="none"
                                stroke={colors.border}
                                strokeWidth="6"
                            />
                            <circle
                                cx="40"
                                cy="40"
                                r="32"
                                fill="none"
                                stroke={getScoreColor(complianceScore)}
                                strokeWidth="6"
                                strokeDasharray={`${2 * Math.PI * 32 * (complianceScore / 100)} ${2 * Math.PI * 32}`}
                                className="transition-all duration-500"
                            />
                        </svg>
                        <span style={{
                            position: 'absolute',
                            inset: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 18,
                            fontWeight: 700,
                            color: getScoreColor(complianceScore),
                        }}>
                            {complianceScore}%
                        </span>
                    </div>
                    <div>
                        <h2 style={{ color: colors.textPrimary, fontSize: 16, fontWeight: 600 }}>Compliance Score</h2>
                        <p style={{ color: colors.textSecondary, fontSize: 13, marginTop: 2 }}>
                            Excellent! Your business is highly compliant with DPDP 2026.
                        </p>
                        <button
                            onClick={() => router.push('/dashboard/solo/compliance')}
                            style={{
                                marginTop: 10,
                                backgroundColor: `${colors.accent}15`,
                                border: `1px solid ${colors.accent}`,
                                borderRadius: 6,
                                padding: '6px 12px',
                                fontSize: 12,
                                color: colors.accent,
                            }}
                            className="hover:opacity-80 transition-opacity"
                        >
                            View Details →
                        </button>
                    </div>
                </div>
            </div>

            {/* Overview Stats */}
            <div className="grid gap-4 grid-cols-2 md:grid-cols-5">
                <StatCard colors={colors} icon={<FileStack className="h-4 w-4" />} value={stats.totalDocuments} label="Documents Vaulted" />
                <StatCard colors={colors} icon={<CheckCircle className="h-4 w-4" />} value={stats.consentsCollected} label="Consents Collected" />
                <StatCard colors={colors} icon={<AlertTriangle className="h-4 w-4" />} value={stats.pendingConsents} label="Pending Consents" warning />
                <StatCard colors={colors} icon={<Users className="h-4 w-4" />} value={stats.customers} label="Customers" />
                <StatCard colors={colors} icon={<Trash2 className="h-4 w-4" />} value={stats.erasureRequests} label="Erasure Requests" error />
            </div>

            {/* Pending Actions Alert */}
            {pendingActions.length > 0 && (
                <div style={{
                    backgroundColor: `${colors.warning}10`,
                    border: `1px solid ${colors.warning}30`,
                    borderRadius: 8,
                    padding: 14,
                }}>
                    <div className="flex items-start gap-3">
                        <AlertTriangle style={{ color: colors.warning }} className="h-4 w-4 mt-0.5" />
                        <div className="flex-1">
                            <p style={{ color: colors.textPrimary, fontSize: 13, fontWeight: 500 }}>Actions Required</p>
                            <div className="mt-3 space-y-2">
                                {pendingActions.map((action) => (
                                    <div key={action.id} className="flex items-center justify-between">
                                        <div>
                                            <p style={{ color: colors.textPrimary, fontSize: 12, fontWeight: 500 }}>{action.title}</p>
                                            <p style={{ color: colors.textSecondary, fontSize: 11 }}>{action.description}</p>
                                        </div>
                                        <button style={{
                                            backgroundColor: `${colors.warning}15`,
                                            border: `1px solid ${colors.warning}`,
                                            borderRadius: 6,
                                            padding: '4px 10px',
                                            fontSize: 11,
                                            color: colors.warning,
                                        }}
                                        className="hover:opacity-80 transition-opacity"
                                        >
                                            Review
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Quick Actions Grid */}
            <div className="grid gap-3 md:grid-cols-4">
                <QuickAction
                    colors={colors}
                    icon={<Users className="h-5 w-5" />}
                    title="Customers"
                    description="Manage customer data"
                    onClick={() => router.push('/dashboard/solo/customers')}
                />
                <QuickAction
                    colors={colors}
                    icon={<Send className="h-5 w-5" />}
                    title="Send Consent"
                    description="Request via WhatsApp"
                    onClick={() => router.push('/dashboard/solo/consent')}
                />
                <QuickAction
                    colors={colors}
                    icon={<Trash2 className="h-5 w-5" />}
                    title="Erasure Requests"
                    description="Handle deletion requests"
                    onClick={() => router.push('/dashboard/solo/erasure')}
                    warning
                />
                <QuickAction
                    colors={colors}
                    icon={<FileStack className="h-5 w-5" />}
                    title="Document Vault"
                    description="View secured files"
                    onClick={() => router.push('/dashboard/vault')}
                />
            </div>

            {/* Recent Activity */}
            <div style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 8 }}>
                <div style={{ borderBottom: `1px solid ${colors.border}`, padding: '12px 16px' }} className="flex items-center justify-between">
                    <h2 style={{ color: colors.textPrimary, fontSize: 14, fontWeight: 500 }}>Recent Activity</h2>
                    <button
                        onClick={() => router.push('/dashboard/solo/activity')}
                        style={{ color: colors.accent, fontSize: 12 }}
                        className="hover:opacity-80"
                    >
                        View All →
                    </button>
                </div>
                <div>
                    {recentActivity.map((activity, i) => (
                        <div 
                            key={activity.id} 
                            style={{ 
                                borderBottom: i < recentActivity.length - 1 ? `1px solid ${colors.border}` : 'none',
                                padding: '12px 16px',
                            }}
                            className="flex items-center justify-between"
                        >
                            <div className="flex items-center gap-3">
                                <span style={{ fontSize: 18 }}>{activity.icon}</span>
                                <p style={{ color: colors.textPrimary, fontSize: 13 }}>{activity.description}</p>
                            </div>
                            <span style={{ color: colors.textMuted, fontSize: 11 }}>{activity.time}</span>
                        </div>
                    ))}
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
