'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
    FileStack,
    Users,
    CheckCircle,
    AlertTriangle,
    Trash2,
    BarChart3,
    Send,
    Award
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { createClient } from '@/lib/supabase/client'
import { ComplianceScoreBreakdown } from '@/components/ComplianceScoreBreakdown'

interface ActivityItem {
    id: string
    description: string
    time: string
    icon: string
}

const ACTION_ICON: Record<string, string> = {
    pii_detected_and_vaulted: '🔒',
    consent_requested: '📤',
    consent_granted: '✅',
    consent_denied: '❌',
    consent_withdrawn: '↩️',
    data_accessed: '👁️',
    data_deleted: '🗑️',
    erasure_requested: '🗑️',
    erasure_completed: '🗑️',
    audit_access_granted: '🔎',
    audit_access_denied: '🚫',
}

const ACTION_LABEL: Record<string, string> = {
    pii_detected_and_vaulted: 'Document auto-vaulted',
    consent_requested: 'Consent request sent',
    consent_granted: 'Consent received',
    consent_denied: 'Consent denied',
    consent_withdrawn: 'Consent withdrawn',
    data_accessed: 'Data accessed',
    data_deleted: 'Data deleted',
    erasure_requested: 'Erasure request submitted',
    erasure_completed: 'Erasure completed',
    audit_access_granted: 'Audit access granted',
    audit_access_denied: 'Audit access denied',
}

function timeAgo(isoDate: string): string {
    const seconds = Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000)
    if (seconds < 60) return 'just now'
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes} min${minutes === 1 ? '' : 's'} ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`
    const days = Math.floor(hours / 24)
    return `${days} day${days === 1 ? '' : 's'} ago`
}

export default function SoloDashboardPage() {
    const { colors } = useTheme()
    const router = useRouter()

    const [loading, setLoading] = useState(true)
    const [tenantId, setTenantId] = useState<string | null>(null)
    const [complianceScore, setComplianceScore] = useState(0)
    const [stats, setStats] = useState({
        totalDocuments: 0,
        consentsCollected: 0,
        pendingConsents: 0,
        customers: 0,
        erasureRequests: 0,
    })
    const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([])

    useEffect(() => {
        const supabase = createClient()

        async function load() {
            try {
                const { data: userData, error } = await supabase.auth.getUser()
                if (error && error.name !== 'AuthSessionMissingError') {
                    console.warn('Auth check error in solo dashboard:', error.message)
                }

                const user = userData?.user
                if (!user) {
                    return
                }

                const { data: profile } = await supabase
                    .from('profiles')
                    .select('tenant_id')
                    .eq('id', user.id)
                    .single()

                const tenantId = profile?.tenant_id
                if (!tenantId) {
                    return
                }

                const [
                    tenantRes,
                    totalDocsRes,
                    grantedRes,
                    pendingRes,
                    erasureRes,
                    allPhonesRes,
                    activityRes,
                ] = await Promise.all([
                    supabase.from('tenants').select('compliance_score').eq('id', tenantId).single(),
                    supabase.from('pii_inventory').select('id', { count: 'exact', head: true }).eq('tenant_id', tenantId).is('deleted_at', null),
                    supabase.from('pii_inventory').select('id', { count: 'exact', head: true }).eq('tenant_id', tenantId).is('deleted_at', null).eq('consent_status', 'granted'),
                    supabase.from('pii_inventory').select('id', { count: 'exact', head: true }).eq('tenant_id', tenantId).is('deleted_at', null).eq('consent_status', 'pending'),
                    supabase.from('rights_requests').select('id', { count: 'exact', head: true }).eq('tenant_id', tenantId).eq('right_type', 'erasure').not('status', 'in', '(completed,rejected)'),
                    supabase.from('pii_inventory').select('data_principal_phone').eq('tenant_id', tenantId).is('deleted_at', null),
                    supabase.from('consent_logs').select('action, created_at').eq('tenant_id', tenantId).order('created_at', { ascending: false }).limit(6),
                ])

                setTenantId(tenantId)
                setComplianceScore(Number(tenantRes.data?.compliance_score) || 0)
                setStats({
                    totalDocuments: totalDocsRes.count || 0,
                    consentsCollected: grantedRes.count || 0,
                    pendingConsents: pendingRes.count || 0,
                    customers: new Set((allPhonesRes.data || []).map((r: any) => r.data_principal_phone).filter(Boolean)).size,
                    erasureRequests: erasureRes.count || 0,
                })
                setRecentActivity(
                    (activityRes.data || []).map((row: any, i: number) => ({
                        id: String(i),
                        description: ACTION_LABEL[row.action] || row.action,
                        time: timeAgo(row.created_at),
                        icon: ACTION_ICON[row.action] || 'ℹ️',
                    }))
                )
            } catch (err: any) {
                if (err?.name === 'AbortError' || err?.message?.includes('aborted')) return
                console.error('Solo dashboard load error:', err)
            } finally {
                setLoading(false)
            }
        }

        load()
    }, [])

    const pendingActions = [
        stats.pendingConsents > 0 && { id: 'consents', title: `${stats.pendingConsents} pending consent${stats.pendingConsents === 1 ? '' : 's'}`, description: 'Documents awaiting customer consent', href: '/dashboard/solo/consent' },
        stats.erasureRequests > 0 && { id: 'erasure', title: `${stats.erasureRequests} erasure request${stats.erasureRequests === 1 ? '' : 's'}`, description: 'Pending data deletion approvals', href: '/dashboard/rights' },
    ].filter(Boolean) as { id: string; title: string; description: string; href: string }[]

    const getScoreColor = (score: number) => {
        if (score >= 90) return colors.success
        if (score >= 70) return colors.warning
        return colors.error
    }

    const scoreMessage = complianceScore >= 90
        ? 'Excellent! Your business is highly compliant with DPDP 2023.'
        : complianceScore >= 70
        ? 'Good progress -- a few items still need attention.'
        : 'Your compliance score needs attention -- review pending items below.'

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
                            <circle cx="40" cy="40" r="32" fill="none" stroke={colors.border} strokeWidth="6" />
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
                            {loading ? '…' : `${complianceScore.toFixed(0)}%`}
                        </span>
                    </div>
                    <div>
                        <h2 style={{ color: colors.textPrimary, fontSize: 16, fontWeight: 600 }}>Compliance Score</h2>
                        <p style={{ color: colors.textSecondary, fontSize: 13, marginTop: 2 }}>
                            {loading ? 'Loading…' : scoreMessage}
                        </p>
                    </div>
                </div>
                {!loading && tenantId && <ComplianceScoreBreakdown tenantId={tenantId} />}
            </div>

            {/* Overview Stats */}
            <div className="grid gap-4 grid-cols-2 md:grid-cols-5">
                <StatCard colors={colors} icon={<FileStack className="h-4 w-4" />} value={loading ? '…' : stats.totalDocuments} label="Documents Vaulted" />
                <StatCard colors={colors} icon={<CheckCircle className="h-4 w-4" />} value={loading ? '…' : stats.consentsCollected} label="Consents Collected" />
                <StatCard colors={colors} icon={<AlertTriangle className="h-4 w-4" />} value={loading ? '…' : stats.pendingConsents} label="Pending Consents" warning />
                <StatCard colors={colors} icon={<Users className="h-4 w-4" />} value={loading ? '…' : stats.customers} label="Customers" />
                <StatCard colors={colors} icon={<Trash2 className="h-4 w-4" />} value={loading ? '…' : stats.erasureRequests} label="Erasure Requests" error />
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
                                        <button
                                            onClick={() => router.push(action.href)}
                                            style={{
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
                    onClick={() => router.push('/dashboard/rights')}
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
                        onClick={() => router.push('/dashboard/timeline')}
                        style={{ color: colors.accent, fontSize: 12 }}
                        className="hover:opacity-80"
                    >
                        View All →
                    </button>
                </div>
                <div>
                    {loading ? (
                        <div style={{ padding: '12px 16px', fontSize: 12, color: colors.textMuted }}>Loading…</div>
                    ) : recentActivity.length === 0 ? (
                        <div style={{ padding: '12px 16px', fontSize: 12, color: colors.textMuted }}>No recent activity yet.</div>
                    ) : (
                        recentActivity.map((activity, i) => (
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
                        ))
                    )}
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
