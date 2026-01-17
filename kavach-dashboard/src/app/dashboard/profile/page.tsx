'use client'

import { useState } from 'react'
import {
    User, Mail, Phone, Building2, MapPin, Shield, Award, 
    Calendar, CheckCircle, Clock, FileText,
    Users, FileStack, TrendingUp, BarChart3, Edit3,
    BadgeCheck, GraduationCap
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

/**
 * CA PARTNER PROFILE PAGE
 * Displays comprehensive profile with compliance score
 */

interface ComplianceMetric {
    label: string
    value: number
    max: number
    status: 'good' | 'warning' | 'critical'
}

interface ActivityItem {
    id: string
    action: string
    target: string
    time: string
    type: 'audit' | 'client' | 'document' | 'certificate'
}

export default function ProfilePage() {
    const { colors } = useTheme()
    const [activeTab, setActiveTab] = useState<'overview' | 'activity' | 'credentials'>('overview')

    // CA Partner Profile Data
    const profile = {
        name: 'Anil Sharma',
        role: 'CA Partner',
        email: 'anil.sharma@kavach.in',
        phone: '+91 98765 43210',
        firmName: 'Sharma & Associates',
        firmAddress: '123 MG Road, Koramangala, Bangalore 560034',
        membershipNumber: 'MRN/CA/2018/12345',
        registrationDate: 'March 15, 2023',
        avatar: 'AS',
        verified: true,
    }

    // Compliance Score Breakdown
    const complianceScore = 92
    const complianceMetrics: ComplianceMetric[] = [
        { label: 'Client Data Security', value: 98, max: 100, status: 'good' },
        { label: 'Consent Compliance', value: 94, max: 100, status: 'good' },
        { label: 'Audit Frequency', value: 88, max: 100, status: 'good' },
        { label: 'Response Time', value: 85, max: 100, status: 'warning' },
        { label: 'Documentation', value: 95, max: 100, status: 'good' },
    ]

    // Stats
    const stats = [
        { label: 'Active Clients', value: 47, icon: <Users className="h-4 w-4" />, trend: '+5 this month' },
        { label: 'Documents Secured', value: 2458, icon: <FileStack className="h-4 w-4" />, trend: '+128 this week' },
        { label: 'Audits Completed', value: 156, icon: <BarChart3 className="h-4 w-4" />, trend: '12 this quarter' },
        { label: 'Certificates Issued', value: 89, icon: <Award className="h-4 w-4" />, trend: '3 pending' },
    ]

    // Recent Activity
    const activities: ActivityItem[] = [
        { id: '1', action: 'Completed audit for', target: 'Patel Steel Works', time: '2 hours ago', type: 'audit' },
        { id: '2', action: 'Issued certificate to', target: 'Kumar Traders', time: '5 hours ago', type: 'certificate' },
        { id: '3', action: 'Onboarded new client', target: 'Sharma Electronics', time: 'Yesterday', type: 'client' },
        { id: '4', action: 'Reviewed consent for', target: 'Gupta Healthcare', time: 'Yesterday', type: 'document' },
        { id: '5', action: 'Generated ROPA for', target: 'Singh Motors', time: '2 days ago', type: 'document' },
    ]

    // Credentials
    const credentials = [
        { title: 'Chartered Accountant', issuer: 'ICAI', year: '2015', verified: true },
        { title: 'DPDP Compliance Specialist', issuer: 'Privacy Kavach Academy', year: '2023', verified: true },
        { title: 'Information Security Auditor', issuer: 'ISACA', year: '2020', verified: true },
    ]

    const tabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'activity', label: 'Activity' },
        { id: 'credentials', label: 'Credentials' },
    ]

    const getScoreColor = (score: number) => {
        if (score >= 90) return colors.success
        if (score >= 70) return colors.warning
        return colors.error
    }

    const getStatusColor = (status: 'good' | 'warning' | 'critical') => {
        switch (status) {
            case 'good': return colors.success
            case 'warning': return colors.warning
            case 'critical': return colors.error
        }
    }

    const getActivityIcon = (type: string) => {
        switch (type) {
            case 'audit': return <BarChart3 className="h-3.5 w-3.5" />
            case 'certificate': return <Award className="h-3.5 w-3.5" />
            case 'client': return <Users className="h-3.5 w-3.5" />
            case 'document': return <FileText className="h-3.5 w-3.5" />
            default: return <Clock className="h-3.5 w-3.5" />
        }
    }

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
                                color: '#fff',
                                fontSize: 28,
                                fontWeight: 600,
                            }}
                        >
                            {profile.avatar}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 style={{ fontSize: 20, fontWeight: 600, color: colors.textPrimary }}>
                                    {profile.name}
                                </h1>
                                {profile.verified && (
                                    <BadgeCheck style={{ color: colors.accent }} className="h-5 w-5" />
                                )}
                            </div>
                            <p style={{ fontSize: 13, color: colors.accent, marginTop: 2 }}>{profile.role}</p>
                            <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4 }}>
                                {profile.firmName}
                            </p>
                            <div className="flex flex-wrap items-center gap-4 mt-3">
                                <span style={{ fontSize: 11, color: colors.textMuted, display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <Mail className="h-3 w-3" />
                                    {profile.email}
                                </span>
                                <span style={{ fontSize: 11, color: colors.textMuted, display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <Phone className="h-3 w-3" />
                                    {profile.phone}
                                </span>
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
                            {complianceScore}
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
                                color: colors.success,
                            }}
                        >
                            <TrendingUp className="h-3 w-3" />
                            +3 from last month
                        </div>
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
                        <p style={{ fontSize: 24, fontWeight: 600, color: colors.textPrimary }}>{stat.value.toLocaleString()}</p>
                        <p style={{ fontSize: 10, color: colors.textMuted, marginTop: 2 }}>{stat.trend}</p>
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
                <div className="grid gap-5 lg:grid-cols-2">
                    {/* Compliance Breakdown */}
                    <div
                        style={{
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 8,
                            padding: 16,
                        }}
                    >
                        <h3 style={{ fontSize: 14, fontWeight: 500, color: colors.textPrimary, marginBottom: 16 }}>
                            Compliance Breakdown
                        </h3>
                        <div className="space-y-4">
                            {complianceMetrics.map((metric, i) => (
                                <div key={i}>
                                    <div className="flex items-center justify-between mb-1">
                                        <span style={{ fontSize: 12, color: colors.textSecondary }}>{metric.label}</span>
                                        <span style={{ fontSize: 12, fontWeight: 500, color: getStatusColor(metric.status) }}>
                                            {metric.value}%
                                        </span>
                                    </div>
                                    <div 
                                        style={{
                                            width: '100%',
                                            height: 6,
                                            backgroundColor: colors.surfaceAlt,
                                            borderRadius: 3,
                                            overflow: 'hidden',
                                        }}
                                    >
                                        <div 
                                            style={{
                                                width: `${metric.value}%`,
                                                height: '100%',
                                                backgroundColor: getStatusColor(metric.status),
                                                borderRadius: 3,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Firm Details */}
                    <div
                        style={{
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 8,
                            padding: 16,
                        }}
                    >
                        <h3 style={{ fontSize: 14, fontWeight: 500, color: colors.textPrimary, marginBottom: 16 }}>
                            Firm Details
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <Building2 style={{ color: colors.textMuted }} className="h-4 w-4 mt-0.5" />
                                <div>
                                    <p style={{ fontSize: 10, color: colors.textMuted, textTransform: 'uppercase' }}>Firm Name</p>
                                    <p style={{ fontSize: 13, color: colors.textPrimary }}>{profile.firmName}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <MapPin style={{ color: colors.textMuted }} className="h-4 w-4 mt-0.5" />
                                <div>
                                    <p style={{ fontSize: 10, color: colors.textMuted, textTransform: 'uppercase' }}>Address</p>
                                    <p style={{ fontSize: 13, color: colors.textPrimary }}>{profile.firmAddress}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Shield style={{ color: colors.textMuted }} className="h-4 w-4 mt-0.5" />
                                <div>
                                    <p style={{ fontSize: 10, color: colors.textMuted, textTransform: 'uppercase' }}>Membership Number</p>
                                    <p style={{ fontSize: 13, color: colors.textPrimary }}>{profile.membershipNumber}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Calendar style={{ color: colors.textMuted }} className="h-4 w-4 mt-0.5" />
                                <div>
                                    <p style={{ fontSize: 10, color: colors.textMuted, textTransform: 'uppercase' }}>Registered Since</p>
                                    <p style={{ fontSize: 13, color: colors.textPrimary }}>{profile.registrationDate}</p>
                                </div>
                            </div>
                        </div>
                    </div>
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
                        {activities.map((activity) => (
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
                                    <p style={{ fontSize: 12, color: colors.textPrimary }}>
                                        {activity.action} <strong>{activity.target}</strong>
                                    </p>
                                    <p style={{ fontSize: 10, color: colors.textMuted, marginTop: 2 }}>{activity.time}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'credentials' && (
                <div
                    style={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 8,
                        padding: 16,
                    }}
                >
                    <h3 style={{ fontSize: 14, fontWeight: 500, color: colors.textPrimary, marginBottom: 16 }}>
                        Professional Credentials
                    </h3>
                    <div className="space-y-3">
                        {credentials.map((cred, i) => (
                            <div 
                                key={i}
                                style={{
                                    backgroundColor: colors.surfaceAlt,
                                    borderRadius: 6,
                                    padding: 14,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                }}
                            >
                                <div className="flex items-center gap-3">
                                    <div 
                                        style={{
                                            width: 40,
                                            height: 40,
                                            borderRadius: 8,
                                            backgroundColor: colors.surface,
                                            border: `1px solid ${colors.border}`,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: colors.accent,
                                        }}
                                    >
                                        <GraduationCap className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p style={{ fontSize: 13, fontWeight: 500, color: colors.textPrimary }}>{cred.title}</p>
                                        <p style={{ fontSize: 11, color: colors.textMuted }}>{cred.issuer} • {cred.year}</p>
                                    </div>
                                </div>
                                {cred.verified && (
                                    <span 
                                        style={{
                                            backgroundColor: `${colors.success}15`,
                                            color: colors.success,
                                            fontSize: 10,
                                            padding: '4px 8px',
                                            borderRadius: 4,
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 4,
                                        }}
                                    >
                                        <CheckCircle className="h-3 w-3" />
                                        Verified
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
