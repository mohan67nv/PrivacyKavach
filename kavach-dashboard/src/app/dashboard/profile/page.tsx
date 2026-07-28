'use client'

import { useEffect, useState } from 'react'
import {
    Mail, Phone, Building2, MapPin, Shield,
    Calendar, FileText,
    Users, FileStack, TrendingUp, Award, Edit3,
    BadgeCheck, Clock
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { createClient } from '@/lib/supabase/client'
import { ComplianceScoreBreakdown } from '@/components/ComplianceScoreBreakdown'

/**
 * PROFILE PAGE
 * Displays the real signed-in profile, tenant details, and real
 * compliance/activity numbers -- no fabricated identity, credentials,
 * or metrics.
 */

interface ActivityItem {
    id: string
    action: string
    time: string
    type: 'consent' | 'erasure' | 'vault' | 'access'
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

const ACTION_TYPE: Record<string, ActivityItem['type']> = {
    pii_detected_and_vaulted: 'vault',
    erasure_requested: 'erasure',
    erasure_completed: 'erasure',
    data_deleted: 'erasure',
    audit_access_granted: 'access',
    audit_access_denied: 'access',
    data_accessed: 'access',
}

const ROLE_LABEL: Record<string, string> = {
    ca: 'CA Partner',
    staff: 'Staff Member',
    business_owner: 'Business Owner',
    solo: 'Solo Owner',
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

export default function ProfilePage() {
    const { colors } = useTheme()
    const [activeTab, setActiveTab] = useState<'overview' | 'activity'>('overview')
    const [loading, setLoading] = useState(true)

    const [profile, setProfile] = useState<{
        name: string
        email: string
        phone: string
        role: string
    } | null>(null)
    const [tenant, setTenant] = useState<{
        businessName: string
        address: string
        gstin: string | null
        registeredSince: string
        complianceScore: number
        totalPiiVaulted: number
        totalConsentsCollected: number
    } | null>(null)
    const [tenantId, setTenantId] = useState<string | null>(null)
    const [activeClients, setActiveClients] = useState(0)
    const [certificatesIssued, setCertificatesIssued] = useState(0)
    const [activities, setActivities] = useState<ActivityItem[]>([])

    useEffect(() => {
        const supabase = createClient()

        async function load() {
            const { data: userData } = await supabase.auth.getUser()
            const user = userData?.user
            if (!user) {
                setLoading(false)
                return
            }

            const { data: profileRow } = await supabase
                .from('profiles')
                .select('full_name, email, phone, user_type, tenant_id')
                .eq('id', user.id)
                .single()

            if (!profileRow) {
                setLoading(false)
                return
            }

            setProfile({
                name: profileRow.full_name || user.email || 'Kavach User',
                email: profileRow.email || user.email || '',
                phone: profileRow.phone || '',
                role: profileRow.user_type || 'solo',
            })

            const tenantId = profileRow.tenant_id
            setTenantId(tenantId)
            if (tenantId) {
                const [tenantRes, clientsRes, certsRes, activityRes] = await Promise.all([
                    supabase.from('tenants').select('business_name, city, state, pincode, gstin, compliance_score, total_pii_vaulted, total_consents_collected, created_at').eq('id', tenantId).single(),
                    supabase.from('ca_partnerships').select('id', { count: 'exact', head: true }).eq('ca_profile_id', user.id).eq('status', 'active'),
                    supabase.from('compliance_reports').select('id', { count: 'exact', head: true }).eq('tenant_id', tenantId),
                    supabase.from('consent_logs').select('action, created_at').eq('tenant_id', tenantId).order('created_at', { ascending: false }).limit(8),
                ])

                if (tenantRes.data) {
                    const t = tenantRes.data as any
                    setTenant({
                        businessName: t.business_name,
                        address: [t.city, t.state, t.pincode].filter(Boolean).join(', ') || 'Not specified',
                        gstin: t.gstin,
                        registeredSince: new Date(t.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }),
                        complianceScore: Number(t.compliance_score) || 0,
                        totalPiiVaulted: t.total_pii_vaulted || 0,
                        totalConsentsCollected: t.total_consents_collected || 0,
                    })
                }
                setActiveClients(clientsRes.count || 0)
                setCertificatesIssued(certsRes.count || 0)
                setActivities(
                    (activityRes.data || []).map((row: any, i: number) => ({
                        id: String(i),
                        action: ACTION_LABEL[row.action] || row.action,
                        time: timeAgo(row.created_at),
                        type: ACTION_TYPE[row.action] || 'vault',
                    }))
                )
            }

            setLoading(false)
        }

        load()
    }, [])

    const getScoreColor = (score: number) => {
        if (score >= 90) return colors.success
        if (score >= 70) return colors.warning
        return colors.error
    }

    const getActivityIcon = (type: ActivityItem['type']) => {
        switch (type) {
            case 'erasure': return <FileText className="h-3.5 w-3.5" />
            case 'access': return <Shield className="h-3.5 w-3.5" />
            case 'vault': return <FileStack className="h-3.5 w-3.5" />
            default: return <Clock className="h-3.5 w-3.5" />
        }
    }

    const tabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'activity', label: 'Activity' },
    ]

    const initials = (profile?.name || '?').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    const complianceScore = tenant?.complianceScore ?? 0

    const stats = [
        { label: 'Client Partnerships', value: activeClients, icon: <Users className="h-4 w-4" /> },
        { label: 'Documents Vaulted', value: tenant?.totalPiiVaulted ?? 0, icon: <FileStack className="h-4 w-4" /> },
        { label: 'Consents Collected', value: tenant?.totalConsentsCollected ?? 0, icon: <BadgeCheck className="h-4 w-4" /> },
        { label: 'Certificates Issued', value: certificatesIssued, icon: <Award className="h-4 w-4" /> },
    ]

    return (
        <div className="space-y-5">
            {/* Profile Header */}
            <div
                style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 8,
                    padding: 20,
                    position: 'relative',
                }}
            >
                <div className="flex flex-col md:flex-row md:items-start gap-5">
                    {/* Avatar & Basic Info */}
                    <div className="flex items-start gap-4">
                        <div
                            style={{
                                width: 80,
                                height: 80,
                                borderRadius: 12,
                                backgroundColor: colors.accent,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: colors.accentContrast,
                                fontSize: 28,
                                fontWeight: 600,
                            }}
                        >
                            {loading ? '…' : initials}
                        </div>
                        <div>
                            <h1 style={{ fontSize: 20, fontWeight: 600, color: colors.textPrimary }}>
                                {loading ? 'Loading…' : profile?.name}
                            </h1>
                            <p style={{ fontSize: 13, color: colors.accent, marginTop: 2 }}>
                                {profile ? ROLE_LABEL[profile.role] || profile.role : ''}
                            </p>
                            {tenant && (
                                <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4 }}>
                                    {tenant.businessName}
                                </p>
                            )}
                            <div className="flex flex-wrap items-center gap-4 mt-3">
                                {profile?.email && (
                                    <span style={{ fontSize: 11, color: colors.textMuted, display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <Mail className="h-3 w-3" />
                                        {profile.email}
                                    </span>
                                )}
                                {profile?.phone && (
                                    <span style={{ fontSize: 11, color: colors.textMuted, display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <Phone className="h-3 w-3" />
                                        {profile.phone}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Compliance Score */}
                    <div
                        className="md:ml-auto"
                        style={{
                            backgroundColor: colors.surfaceAlt,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 8,
                            padding: 16,
                            textAlign: 'center',
                            minWidth: 160,
                        }}
                    >
                        <p style={{ fontSize: 10, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                            Compliance Score
                        </p>
                        <div
                            style={{
                                fontSize: 36,
                                fontWeight: 700,
                                color: getScoreColor(complianceScore),
                                lineHeight: 1.2,
                                marginTop: 4,
                            }}
                        >
                            {loading ? '…' : complianceScore.toFixed(0)}
                            <span style={{ fontSize: 14, color: colors.textMuted }}>/100</span>
                        </div>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 4,
                                marginTop: 6,
                                fontSize: 10,
                                color: colors.textMuted,
                            }}
                        >
                            <TrendingUp className="h-3 w-3" />
                            Live score
                        </div>
                        {!loading && tenantId && <ComplianceScoreBreakdown tenantId={tenantId} />}
                    </div>
                </div>

                {/* Edit Button */}
                <button
                    type="button"
                    style={{
                        position: 'absolute',
                        top: 20,
                        right: 20,
                        backgroundColor: colors.surfaceAlt,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 6,
                        padding: '6px 12px',
                        fontSize: 12,
                        color: colors.textSecondary,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        cursor: 'pointer',
                    }}
                    className="hover:opacity-80 transition-opacity hidden md:flex"
                    onClick={() => { window.location.href = '/dashboard/settings' }}
                >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit Profile
                </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, i) => (
                    <div
                        key={i}
                        style={{
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 8,
                            padding: 16,
                        }}
                    >
                        <div className="flex items-center gap-2 mb-2">
                            <div
                                style={{
                                    width: 28,
                                    height: 28,
                                    borderRadius: 6,
                                    backgroundColor: colors.surfaceAlt,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: colors.accent,
                                }}
                            >
                                {stat.icon}
                            </div>
                            <span style={{ fontSize: 11, color: colors.textMuted }}>{stat.label}</span>
                        </div>
                        <p style={{ fontSize: 24, fontWeight: 600, color: colors.textPrimary }}>
                            {loading ? '…' : stat.value.toLocaleString()}
                        </p>
                    </div>
                ))}
            </div>

            {/* Tabs */}
            <div style={{ borderBottom: `1px solid ${colors.border}` }}>
                <div className="flex gap-6">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id as typeof activeTab)}
                            style={{
                                borderBottom: activeTab === tab.id ? `2px solid ${colors.accent}` : '2px solid transparent',
                                paddingBottom: 10,
                                fontSize: 13,
                                fontWeight: 500,
                                color: activeTab === tab.id ? colors.textPrimary : colors.textMuted,
                                cursor: 'pointer',
                                background: 'none',
                            }}
                            className="transition-colors"
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
                <div
                    style={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 8,
                        padding: 16,
                    }}
                >
                    <h3 style={{ fontSize: 14, fontWeight: 500, color: colors.textPrimary, marginBottom: 16 }}>
                        Business Details
                    </h3>
                    {tenant ? (
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <Building2 style={{ color: colors.textMuted }} className="h-4 w-4 mt-0.5" />
                                <div>
                                    <p style={{ fontSize: 10, color: colors.textMuted, textTransform: 'uppercase' }}>Business Name</p>
                                    <p style={{ fontSize: 13, color: colors.textPrimary }}>{tenant.businessName}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <MapPin style={{ color: colors.textMuted }} className="h-4 w-4 mt-0.5" />
                                <div>
                                    <p style={{ fontSize: 10, color: colors.textMuted, textTransform: 'uppercase' }}>Location</p>
                                    <p style={{ fontSize: 13, color: colors.textPrimary }}>{tenant.address}</p>
                                </div>
                            </div>
                            {tenant.gstin && (
                                <div className="flex items-start gap-3">
                                    <Shield style={{ color: colors.textMuted }} className="h-4 w-4 mt-0.5" />
                                    <div>
                                        <p style={{ fontSize: 10, color: colors.textMuted, textTransform: 'uppercase' }}>GSTIN</p>
                                        <p style={{ fontSize: 13, color: colors.textPrimary }}>{tenant.gstin}</p>
                                    </div>
                                </div>
                            )}
                            <div className="flex items-start gap-3">
                                <Calendar style={{ color: colors.textMuted }} className="h-4 w-4 mt-0.5" />
                                <div>
                                    <p style={{ fontSize: 10, color: colors.textMuted, textTransform: 'uppercase' }}>Registered Since</p>
                                    <p style={{ fontSize: 13, color: colors.textPrimary }}>{tenant.registeredSince}</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <p style={{ fontSize: 12, color: colors.textMuted }}>{loading ? 'Loading…' : 'No business profile found.'}</p>
                    )}
                </div>
            )}

            {activeTab === 'activity' && (
                <div
                    style={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 8,
                        padding: 16,
                    }}
                >
                    <h3 style={{ fontSize: 14, fontWeight: 500, color: colors.textPrimary, marginBottom: 16 }}>
                        Recent Activity
                    </h3>
                    <div className="space-y-3">
                        {loading ? (
                            <p style={{ fontSize: 12, color: colors.textMuted }}>Loading…</p>
                        ) : activities.length === 0 ? (
                            <p style={{ fontSize: 12, color: colors.textMuted }}>No recent activity yet.</p>
                        ) : (
                            activities.map((activity) => (
                                <div
                                    key={activity.id}
                                    style={{
                                        backgroundColor: colors.surfaceAlt,
                                        borderRadius: 6,
                                        padding: 12,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 12,
                                    }}
                                >
                                    <div
                                        style={{
                                            width: 32,
                                            height: 32,
                                            borderRadius: 6,
                                            backgroundColor: colors.surface,
                                            border: `1px solid ${colors.border}`,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: colors.accent,
                                        }}
                                    >
                                        {getActivityIcon(activity.type)}
                                    </div>
                                    <div className="flex-1">
                                        <p style={{ fontSize: 12, color: colors.textPrimary }}>{activity.action}</p>
                                        <p style={{ fontSize: 10, color: colors.textMuted, marginTop: 2 }}>{activity.time}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
