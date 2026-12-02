'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
    User, Mail, Phone, Building2, MapPin, Shield, Award, 
    Calendar, CheckCircle, Clock, FileText, ArrowLeft,
    FileStack, TrendingUp, BarChart3, AlertCircle,
    BadgeCheck, Lock, Download, Eye
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

/**
 * CLIENT PROFILE PAGE
 * View client details (CA's perspective - limited personal info)
 */

interface ConsentRecord {
    id: string
    type: string
    status: 'active' | 'pending' | 'expired' | 'revoked'
    grantedDate: string
    expiryDate?: string
}

interface DocumentSummary {
    type: string
    count: number
    lastUpdated: string
}

export default function ClientProfilePage() {
    const { colors } = useTheme()
    const params = useParams()
    const clientId = params?.id || '1'
    const [activeTab, setActiveTab] = useState<'overview' | 'documents' | 'consents'>('overview')

    // Client Profile Data (sanitized - no complete personal info)
    const client = {
        id: clientId,
        name: 'Rajesh Sharma',
        businessName: 'Sharma Electronics Pvt Ltd',
        email: 'raj***@sharmaelectronics.in', // Masked
        phone: '+91 98***43210', // Masked
        gstin: '29AABCS****D1Z5', // Masked
        address: 'Koramangala, Bangalore', // General area only
        category: 'Electronics Retail',
        onboardedDate: 'March 15, 2024',
        avatar: 'RS',
        status: 'active' as const,
        complianceScore: 88,
    }

    // Stats
    const stats = [
        { label: 'Documents', value: 47, icon: <FileStack className="h-4 w-4" />, color: colors.accent },
        { label: 'Active Consents', value: 12, icon: <CheckCircle className="h-4 w-4" />, color: colors.success },
        { label: 'Pending Actions', value: 3, icon: <Clock className="h-4 w-4" />, color: colors.warning },
        { label: 'Certificates', value: 2, icon: <Award className="h-4 w-4" />, color: colors.info },
    ]

    // Document Summary
    const documents: DocumentSummary[] = [
        { type: 'Aadhaar Card', count: 5, lastUpdated: 'Jan 15, 2026' },
        { type: 'PAN Card', count: 3, lastUpdated: 'Jan 10, 2026' },
        { type: 'Bank Statements', count: 12, lastUpdated: 'Jan 12, 2026' },
        { type: 'GST Returns', count: 24, lastUpdated: 'Jan 08, 2026' },
        { type: 'Other Documents', count: 3, lastUpdated: 'Dec 28, 2025' },
    ]

    // Consent Records
    const consents: ConsentRecord[] = [
        { id: '1', type: 'Document Processing', status: 'active', grantedDate: 'Jan 15, 2024', expiryDate: 'Jan 15, 2025' },
        { id: '2', type: 'Data Storage', status: 'active', grantedDate: 'Jan 15, 2024', expiryDate: 'Jan 15, 2025' },
        { id: '3', type: 'Third-party Sharing', status: 'pending', grantedDate: '-', expiryDate: '-' },
        { id: '4', type: 'Marketing Communications', status: 'revoked', grantedDate: 'Jan 15, 2024' },
    ]

    // Compliance Timeline
    const complianceEvents = [
        { date: 'Jan 15, 2026', event: 'Monthly audit completed', type: 'success' },
        { date: 'Jan 10, 2026', event: 'New document uploaded', type: 'info' },
        { date: 'Jan 05, 2026', event: 'Consent reminder sent', type: 'warning' },
        { date: 'Dec 28, 2025', event: 'Certificate issued', type: 'success' },
    ]

    const tabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'documents', label: 'Documents' },
        { id: 'consents', label: 'Consents' },
    ]

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active': return colors.success
            case 'pending': return colors.warning
            case 'expired': 
            case 'revoked': return colors.error
            default: return colors.textMuted
        }
    }

    const getEventColor = (type: string) => {
        switch (type) {
            case 'success': return colors.success
            case 'warning': return colors.warning
            case 'info': return colors.info
            default: return colors.textMuted
        }
    }

    return (
        <div className="space-y-5">
            {/* Back Link */}
            <Link 
                href="/dashboard/ca/clients"
                style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 12,
                    color: colors.textMuted,
                }}
                className="hover:opacity-80 transition-opacity"
            >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Clients
            </Link>

            {/* Profile Header */}
            <div 
                style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 8,
                    padding: 20,
                }}
            >
                <div className="flex flex-col md:flex-row md:items-start gap-5">
                    {/* Avatar & Basic Info */}
                    <div className="flex items-start gap-4">
                        <div 
                            style={{
                                width: 72,
                                height: 72,
                                borderRadius: 12,
                                backgroundColor: colors.accent,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: colors.accentContrast,
                                fontSize: 24,
                                fontWeight: 600,
                            }}
                        >
                            {client.avatar}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 style={{ fontSize: 18, fontWeight: 600, color: colors.textPrimary }}>
                                    {client.businessName}
                                </h1>
                                <span 
                                    style={{
                                        backgroundColor: `${colors.success}15`,
                                        color: colors.success,
                                        fontSize: 10,
                                        padding: '2px 8px',
                                        borderRadius: 4,
                                        fontWeight: 500,
                                    }}
                                >
                                    Active
                                </span>
                            </div>
                            <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>
                                {client.name} • {client.category}
                            </p>
                            <div className="flex flex-wrap items-center gap-4 mt-3">
                                <span style={{ fontSize: 11, color: colors.textMuted, display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <Mail className="h-3 w-3" />
                                    {client.email}
                                </span>
                                <span style={{ fontSize: 11, color: colors.textMuted, display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <Phone className="h-3 w-3" />
                                    {client.phone}
                                </span>
                            </div>
                            <p style={{ fontSize: 10, color: colors.textMuted, marginTop: 8 }}>
                                <Lock className="h-3 w-3 inline mr-1" />
                                Contact details are masked for privacy
                            </p>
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
                            minWidth: 140,
                        }}
                    >
                        <p style={{ fontSize: 10, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                            Compliance
                        </p>
                        <div 
                            style={{ 
                                fontSize: 32, 
                                fontWeight: 700, 
                                color: client.complianceScore >= 80 ? colors.success : colors.warning,
                                lineHeight: 1.2,
                                marginTop: 4,
                            }}
                        >
                            {client.complianceScore}%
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
                            Good standing
                        </div>
                    </div>
                </div>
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
                            padding: 14,
                        }}
                    >
                        <div className="flex items-center gap-2 mb-2">
                            <div 
                                style={{
                                    width: 28,
                                    height: 28,
                                    borderRadius: 6,
                                    backgroundColor: `${stat.color}15`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: stat.color,
                                }}
                            >
                                {stat.icon}
                            </div>
                        </div>
                        <p style={{ fontSize: 22, fontWeight: 600, color: colors.textPrimary }}>{stat.value}</p>
                        <p style={{ fontSize: 11, color: colors.textMuted }}>{stat.label}</p>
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
                    {/* Business Details */}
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
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <Building2 style={{ color: colors.textMuted }} className="h-4 w-4 mt-0.5" />
                                <div>
                                    <p style={{ fontSize: 10, color: colors.textMuted, textTransform: 'uppercase' }}>Business Name</p>
                                    <p style={{ fontSize: 13, color: colors.textPrimary }}>{client.businessName}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Shield style={{ color: colors.textMuted }} className="h-4 w-4 mt-0.5" />
                                <div>
                                    <p style={{ fontSize: 10, color: colors.textMuted, textTransform: 'uppercase' }}>GSTIN</p>
                                    <p style={{ fontSize: 13, color: colors.textPrimary }}>{client.gstin}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <MapPin style={{ color: colors.textMuted }} className="h-4 w-4 mt-0.5" />
                                <div>
                                    <p style={{ fontSize: 10, color: colors.textMuted, textTransform: 'uppercase' }}>Location</p>
                                    <p style={{ fontSize: 13, color: colors.textPrimary }}>{client.address}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Calendar style={{ color: colors.textMuted }} className="h-4 w-4 mt-0.5" />
                                <div>
                                    <p style={{ fontSize: 10, color: colors.textMuted, textTransform: 'uppercase' }}>Client Since</p>
                                    <p style={{ fontSize: 13, color: colors.textPrimary }}>{client.onboardedDate}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Compliance Timeline */}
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
                            {complianceEvents.map((event, i) => (
                                <div 
                                    key={i}
                                    className="flex items-start gap-3"
                                >
                                    <div 
                                        style={{
                                            width: 8,
                                            height: 8,
                                            borderRadius: 4,
                                            backgroundColor: getEventColor(event.type),
                                            marginTop: 5,
                                            flexShrink: 0,
                                        }}
                                    />
                                    <div>
                                        <p style={{ fontSize: 12, color: colors.textPrimary }}>{event.event}</p>
                                        <p style={{ fontSize: 10, color: colors.textMuted, marginTop: 2 }}>{event.date}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'documents' && (
                <div
                    style={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 8,
                        padding: 16,
                    }}
                >
                    <div className="flex items-center justify-between mb-4">
                        <h3 style={{ fontSize: 14, fontWeight: 500, color: colors.textPrimary }}>
                            Document Summary
                        </h3>
                        <button
                            type="button"
                            style={{
                                backgroundColor: colors.surfaceAlt,
                                border: `1px solid ${colors.border}`,
                                borderRadius: 6,
                                padding: '6px 12px',
                                fontSize: 11,
                                color: colors.textSecondary,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                cursor: 'pointer',
                            }}
                            className="hover:opacity-80 transition-opacity"
                        >
                            <Download className="h-3.5 w-3.5" />
                            Export Report
                        </button>
                    </div>
                    <div className="space-y-2">
                        {documents.map((doc, i) => (
                            <div 
                                key={i}
                                style={{
                                    backgroundColor: colors.surfaceAlt,
                                    borderRadius: 6,
                                    padding: 12,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                }}
                            >
                                <div className="flex items-center gap-3">
                                    <div 
                                        style={{
                                            width: 36,
                                            height: 36,
                                            borderRadius: 6,
                                            backgroundColor: colors.surface,
                                            border: `1px solid ${colors.border}`,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: colors.accent,
                                        }}
                                    >
                                        <FileText className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p style={{ fontSize: 12, fontWeight: 500, color: colors.textPrimary }}>{doc.type}</p>
                                        <p style={{ fontSize: 10, color: colors.textMuted }}>Last updated: {doc.lastUpdated}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span 
                                        style={{
                                            backgroundColor: `${colors.accent}15`,
                                            color: colors.accent,
                                            fontSize: 11,
                                            fontWeight: 500,
                                            padding: '2px 8px',
                                            borderRadius: 4,
                                        }}
                                    >
                                        {doc.count}
                                    </span>
                                    <button
                                        type="button"
                                        style={{
                                            padding: 6,
                                            borderRadius: 4,
                                            backgroundColor: 'transparent',
                                            color: colors.textMuted,
                                            cursor: 'pointer',
                                        }}
                                        className="hover:opacity-80 transition-opacity"
                                    >
                                        <Eye className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'consents' && (
                <div
                    style={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 8,
                        padding: 16,
                    }}
                >
                    <h3 style={{ fontSize: 14, fontWeight: 500, color: colors.textPrimary, marginBottom: 16 }}>
                        Consent Records
                    </h3>
                    <div className="space-y-2">
                        {consents.map((consent) => (
                            <div 
                                key={consent.id}
                                style={{
                                    backgroundColor: colors.surfaceAlt,
                                    borderRadius: 6,
                                    padding: 14,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                }}
                            >
                                <div>
                                    <p style={{ fontSize: 13, fontWeight: 500, color: colors.textPrimary }}>{consent.type}</p>
                                    <p style={{ fontSize: 10, color: colors.textMuted, marginTop: 4 }}>
                                        {consent.status === 'pending' ? 'Awaiting consent' : `Granted: ${consent.grantedDate}`}
                                        {consent.expiryDate && consent.status === 'active' && ` • Expires: ${consent.expiryDate}`}
                                    </p>
                                </div>
                                <span 
                                    style={{
                                        backgroundColor: `${getStatusColor(consent.status)}15`,
                                        color: getStatusColor(consent.status),
                                        fontSize: 10,
                                        fontWeight: 500,
                                        padding: '4px 10px',
                                        borderRadius: 4,
                                        textTransform: 'capitalize',
                                    }}
                                >
                                    {consent.status}
                                </span>
                            </div>
                        ))}
                    </div>
                    <div 
                        style={{
                            marginTop: 16,
                            padding: 12,
                            backgroundColor: `${colors.info}10`,
                            border: `1px solid ${colors.info}30`,
                            borderRadius: 6,
                        }}
                    >
                        <div className="flex items-start gap-2">
                            <AlertCircle style={{ color: colors.info }} className="h-4 w-4 mt-0.5" />
                            <p style={{ fontSize: 11, color: colors.info }}>
                                Consent records are immutable and timestamped for regulatory compliance. 
                                Any changes are logged in the audit trail.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
