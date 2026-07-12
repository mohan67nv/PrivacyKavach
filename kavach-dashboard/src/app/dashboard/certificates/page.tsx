'use client'

import { useState } from 'react'
import {
    Award,
    Download,
    FileText,
    Shield,
    Calendar,
    CheckCircle,
    Lock,
    RefreshCw,
    ExternalLink,
    FileSpreadsheet,
    QrCode,
    Smartphone,
    Store,
    Globe,
    AlertTriangle,
    Star,
    Crown
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

// Badge types with conditions
interface Badge {
    id: string
    tier: 'standard' | 'enterprise' | 'ca_audited'
    title: string
    titleKannada?: string
    description: string
    conditions: string[]
    isEarned: boolean
    issuedDate?: string
    validUntil?: string
    qrCodeUrl?: string
}

interface AuditReport {
    id: string
    title: string
    period: string
    generatedAt: string
    recordCount: number
    formats: ('pdf' | 'excel' | 'json')[]
}

export default function CertificatesPage() {
    const { colors } = useTheme()
    const [downloading, setDownloading] = useState<string | null>(null)
    const [generating, setGenerating] = useState(false)
    const [activeTab, setActiveTab] = useState<'badges' | 'certificate' | 'audit'>('badges')

    // Badge data
    const badges: Badge[] = [
        {
            id: 'standard',
            tier: 'standard',
            title: 'KAVACH SECURED',
            titleKannada: 'ಸುರಕ್ಷಿತ ಡೇಟಾ',
            description: 'Verified Secure Badge - Shows zero unsecured PII on staff devices',
            conditions: ['No PII in phone gallery', 'Documents encrypted in vault', 'Active consent management', 'No pending erasure requests'],
            isEarned: true,
            issuedDate: '2024-01-15',
            validUntil: '2025-01-15',
        },
        {
            id: 'enterprise',
            tier: 'enterprise',
            title: 'ENTERPRISE DATA VAULT',
            description: 'Continuous monitoring with documented security controls for institutions',
            conditions: ['Enterprise subscription', 'All staff devices enrolled', 'Real-time monitoring active', 'Zero incidents in 30 days'],
            isEarned: true,
            issuedDate: '2024-01-15',
            validUntil: '2025-01-15',
        },
        {
            id: 'ca_audited',
            tier: 'ca_audited',
            title: 'CA VERIFIED',
            description: 'Professionally audited by a Chartered Accountant for DPDP compliance',
            conditions: ['Assigned CA Partner', 'Monthly compliance audit', 'All recommendations addressed', 'Valid audit certificate'],
            isEarned: false,
        },
    ]

    // Audit reports
    const auditReports: AuditReport[] = [
        { id: '1', title: 'ROPA Report - Q4 2024', period: 'Oct - Dec 2024', generatedAt: '2024-12-31', recordCount: 2456, formats: ['pdf', 'excel'] },
        { id: '2', title: 'Consent Audit Log', period: 'Full Year 2024', generatedAt: '2024-12-31', recordCount: 4892, formats: ['pdf', 'excel', 'json'] },
        { id: '3', title: 'Data Processing Activities', period: 'Jan 2025', generatedAt: '2025-01-15', recordCount: 524, formats: ['pdf', 'excel'] },
        { id: '4', title: 'Security Incident Log', period: 'Full Year 2024', generatedAt: '2024-12-31', recordCount: 3, formats: ['pdf'] },
    ]

    const getTierStyle = (tier: string, isEarned: boolean) => {
        if (!isEarned) return { color: colors.textMuted, bg: colors.surfaceAlt }
        switch (tier) {
            case 'standard': return { color: colors.success, bg: `${colors.success}15` }
            case 'enterprise': return { color: colors.warning, bg: `${colors.warning}15` }
            case 'ca_audited': return { color: colors.info, bg: `${colors.info}15` }
            default: return { color: colors.textMuted, bg: colors.surfaceAlt }
        }
    }

    const getTierIcon = (tier: string) => {
        switch (tier) {
            case 'standard': return <Shield className="h-6 w-6" />
            case 'enterprise': return <Crown className="h-6 w-6" />
            case 'ca_audited': return <Award className="h-6 w-6" />
            default: return <Shield className="h-6 w-6" />
        }
    }

    const handleDownload = async (id: string, format: string) => {
        setDownloading(`${id}-${format}`)
        await new Promise((r) => setTimeout(r, 1500))
        setDownloading(null)
    }

    const tabs = [
        { id: 'badges', label: 'Trust Badges', icon: <Award className="h-3.5 w-3.5" /> },
        { id: 'certificate', label: 'Official Certificate', icon: <FileText className="h-3.5 w-3.5" /> },
        { id: 'audit', label: 'Audit Trail', icon: <FileSpreadsheet className="h-3.5 w-3.5" /> },
    ]

    return (
        <div className="space-y-5">
            {/* Header */}
            <div>
                <h1 style={{ color: colors.textPrimary, fontSize: 20, fontWeight: 600 }}>
                    Certificates & Trust Badges
                </h1>
                <p style={{ color: colors.textSecondary, fontSize: 13, marginTop: 4 }}>
                    Earn badges to build customer trust • Download audit reports for compliance
                </p>
            </div>

            {/* Tabs */}
            <div style={{ borderBottom: `1px solid ${colors.border}` }}>
                <div className="flex gap-6">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            style={{
                                borderBottom: activeTab === tab.id ? `2px solid ${colors.accent}` : '2px solid transparent',
                                paddingBottom: 10,
                                fontSize: 13,
                                fontWeight: 500,
                                color: activeTab === tab.id ? colors.textPrimary : colors.textMuted,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                            }}
                            className="transition-colors"
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {activeTab === 'badges' && (
                <div className="space-y-5">
                    {/* Badge Philosophy */}
                    <div 
                        style={{
                            backgroundColor: `${colors.accent}10`,
                            border: `1px solid ${colors.accent}30`,
                            borderRadius: 8,
                            padding: 14,
                        }}
                    >
                        <div className="flex items-start gap-3">
                            <Star style={{ color: colors.accent }} className="h-4 w-4 mt-0.5" />
                            <div>
                                <h3 style={{ fontSize: 13, fontWeight: 500, color: colors.accent }}>Why Badges Matter</h3>
                                <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4 }}>
                                    Badges are your "Certificates of Trust" - like ISO stickers for data privacy. Display them on WhatsApp, reception desk, and website to win customer trust.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Badge Grid */}
                    <div className="grid gap-4 lg:grid-cols-3">
                        {badges.map((badge) => {
                            const tierStyle = getTierStyle(badge.tier, badge.isEarned)
                            return (
                                <div
                                    key={badge.id}
                                    style={{
                                        backgroundColor: colors.surface,
                                        border: `1px solid ${badge.isEarned ? tierStyle.color : colors.border}`,
                                        borderRadius: 8,
                                        padding: 16,
                                        opacity: badge.isEarned ? 1 : 0.7,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        minHeight: 420,
                                    }}
                                >
                                    {/* Tier Label */}
                                    <div 
                                        style={{ 
                                            display: 'inline-flex',
                                            backgroundColor: tierStyle.bg,
                                            color: tierStyle.color,
                                            fontSize: 10,
                                            fontWeight: 600,
                                            textTransform: 'uppercase',
                                            padding: '3px 8px',
                                            borderRadius: 4,
                                            marginBottom: 12,
                                        }}
                                    >
                                        {badge.tier.replace('_', ' ')}
                                    </div>

                                    {/* Badge Icon & Status */}
                                    <div className="flex items-start justify-between mb-3">
                                        <div 
                                            style={{ 
                                                width: 44,
                                                height: 44,
                                                borderRadius: 8,
                                                backgroundColor: tierStyle.bg,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: tierStyle.color,
                                            }}
                                        >
                                            {getTierIcon(badge.tier)}
                                        </div>
                                        {badge.isEarned ? (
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
                                                Earned
                                            </span>
                                        ) : (
                                            <span 
                                                style={{ 
                                                    backgroundColor: colors.surfaceAlt,
                                                    color: colors.textMuted,
                                                    fontSize: 10,
                                                    padding: '4px 8px',
                                                    borderRadius: 4,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 4,
                                                }}
                                            >
                                                <Lock className="h-3 w-3" />
                                                Locked
                                            </span>
                                        )}
                                    </div>

                                    {/* Title & Description */}
                                    <h3 style={{ fontSize: 14, fontWeight: 600, color: colors.textPrimary, marginBottom: 4 }}>
                                        {badge.title}
                                    </h3>
                                    {badge.titleKannada && (
                                        <p style={{ fontSize: 11, color: tierStyle.color, marginBottom: 8 }}>{badge.titleKannada}</p>
                                    )}
                                    <p style={{ fontSize: 11, color: colors.textSecondary, marginBottom: 12 }}>{badge.description}</p>

                                    {/* Conditions */}
                                    <div style={{ marginBottom: 12 }}>
                                        <p style={{ fontSize: 10, color: colors.textMuted, textTransform: 'uppercase', marginBottom: 8 }}>Requirements:</p>
                                        {badge.conditions.map((condition, i) => (
                                            <div key={i} className="flex items-center gap-2 mb-1.5">
                                                <CheckCircle style={{ color: badge.isEarned ? colors.success : colors.textMuted }} className="h-3 w-3" />
                                                <span style={{ fontSize: 11, color: badge.isEarned ? colors.textSecondary : colors.textMuted }}>{condition}</span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Validity */}
                                    {badge.isEarned && badge.validUntil && (
                                        <div style={{ fontSize: 10, color: colors.textMuted, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                                            <Calendar className="h-3 w-3" />
                                            Valid until: {badge.validUntil}
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div style={{ marginTop: 'auto' }}>
                                    {badge.isEarned ? (
                                        <div className="space-y-2">
                                            <button
                                                onClick={() => handleDownload(badge.id, 'png')}
                                                disabled={downloading === `${badge.id}-png`}
                                                style={{
                                                    width: '100%',
                                                    backgroundColor: colors.accent,
                                                    color: colors.accentContrast,
                                                    borderRadius: 6,
                                                    padding: '8px 12px',
                                                    fontSize: 12,
                                                    fontWeight: 500,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    gap: 6,
                                                    opacity: downloading === `${badge.id}-png` ? 0.5 : 1,
                                                }}
                                                className="hover:opacity-90 transition-opacity"
                                            >
                                                {downloading === `${badge.id}-png` ? (
                                                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                                ) : (
                                                    <Download className="h-3.5 w-3.5" />
                                                )}
                                                Download Badge
                                            </button>
                                            <div className="grid grid-cols-3 gap-2">
                                                {[
                                                    { icon: <Smartphone className="h-3.5 w-3.5" />, label: 'WhatsApp' },
                                                    { icon: <Globe className="h-3.5 w-3.5" />, label: 'Website' },
                                                    { icon: <QrCode className="h-3.5 w-3.5" />, label: 'QR Code' },
                                                ].map((item) => (
                                                    <button 
                                                        key={item.label}
                                                        style={{
                                                            backgroundColor: colors.surfaceAlt,
                                                            borderRadius: 6,
                                                            padding: 8,
                                                            color: colors.textSecondary,
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            alignItems: 'center',
                                                            gap: 4,
                                                            fontSize: 10,
                                                        }}
                                                        className="hover:opacity-80 transition-opacity"
                                                    >
                                                        {item.icon}
                                                        {item.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <button 
                                            style={{
                                                width: '100%',
                                                border: `1px solid ${colors.border}`,
                                                borderRadius: 6,
                                                padding: '8px 12px',
                                                fontSize: 12,
                                                color: colors.textMuted,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: 6,
                                            }}
                                        >
                                            <AlertTriangle className="h-3.5 w-3.5" />
                                            Complete Requirements
                                        </button>
                                    )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>

                    {/* Usage Guide */}
                    <div 
                        style={{
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 8,
                            padding: 16,
                        }}
                    >
                        <h3 style={{ fontSize: 14, fontWeight: 500, color: colors.textPrimary, marginBottom: 12 }}>
                            Where to Display Your Badge
                        </h3>
                        <div className="grid gap-4 md:grid-cols-3">
                            {[
                                { icon: <Smartphone className="h-4 w-4" />, title: 'WhatsApp Profile', desc: 'Ring around your business logo' },
                                { icon: <Store className="h-4 w-4" />, title: 'Reception Desk', desc: 'Acrylic standee for customers' },
                                { icon: <QrCode className="h-4 w-4" />, title: 'QR Verification', desc: 'Scan to verify live status' },
                            ].map((item) => (
                                <div key={item.title} className="flex items-start gap-3">
                                    <div style={{ 
                                        backgroundColor: `${colors.accent}15`, 
                                        borderRadius: 6, 
                                        padding: 8,
                                        color: colors.accent,
                                    }}>
                                        {item.icon}
                                    </div>
                                    <div>
                                        <p style={{ fontSize: 12, fontWeight: 500, color: colors.textPrimary }}>{item.title}</p>
                                        <p style={{ fontSize: 11, color: colors.textSecondary }}>{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'certificate' && (
                <div className="space-y-5">
                    {/* Certificate Info */}
                    <div 
                        style={{
                            backgroundColor: `${colors.success}10`,
                            border: `1px solid ${colors.success}30`,
                            borderRadius: 8,
                            padding: 14,
                        }}
                    >
                        <div className="flex items-start gap-3">
                            <FileText style={{ color: colors.success }} className="h-4 w-4 mt-0.5" />
                            <div>
                                <h3 style={{ fontSize: 13, fontWeight: 500, color: colors.success }}>Official DPDP Compliance Certificate</h3>
                                <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4 }}>
                                    A legally-binding PDF document with your compliance status. Includes QR code for real-time verification.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Certificate Preview */}
                    <div 
                        style={{
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 8,
                            padding: 24,
                        }}
                    >
                        <div className="mx-auto max-w-2xl bg-white rounded-lg p-6 text-gray-900">
                            {/* Certificate Header */}
                            <div className="text-center mb-4 border-b-2 border-emerald-500 pb-3">
                                <div className="flex justify-center mb-2">
                                    <div className="flex items-center gap-2 rounded-lg bg-[#002366] px-5 py-2">
                                        <Shield className="h-6 w-6 text-white" />
                                        <span className="text-xl font-bold text-white">KAVACH</span>
                                    </div>
                                </div>
                                <h1 className="text-sm font-bold text-[#002366] tracking-wide">
                                    CERTIFICATE OF DPDP COMPLIANCE
                                </h1>
                                <p className="mt-1 text-xs text-gray-500">
                                    Certificate No: KAV-2026-0042-KA | Issued: Jan 15, 2026
                                </p>
                            </div>

                            {/* Content */}
                            <div className="mb-4 text-center">
                                <p className="text-xs text-gray-600 mb-2">This is to certify that:</p>
                                <h2 className="text-lg font-bold">Hassan City Diagnostics</h2>
                                <p className="text-xs text-gray-500">GSTIN: 29AABCH1234P1Z5</p>
                            </div>

                            {/* Stats */}
                            <div className="flex justify-around mb-4 border-t border-b border-gray-200 py-3">
                                <div className="text-center">
                                    <p className="text-xl font-bold text-emerald-500">95%</p>
                                    <p className="text-xs text-gray-500">Compliance</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-sm font-bold text-emerald-600">✓ ACTIVE</p>
                                    <p className="text-xs text-gray-500">Status</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-sm font-bold">Jan 2027</p>
                                    <p className="text-xs text-gray-500">Valid Until</p>
                                </div>
                            </div>

                            {/* QR and Signature */}
                            <div className="flex justify-between items-end">
                                <div className="text-center">
                                    <div className="inline-flex h-14 w-14 items-center justify-center rounded border border-gray-200">
                                        <QrCode className="h-10 w-10 text-gray-400" />
                                    </div>
                                    <p className="mt-1 text-[10px] text-gray-500">Scan to Verify</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-gray-600 italic">Kavach Compliance Officer</p>
                                    <p className="text-[10px] text-gray-400 border-t pt-1">Digitally Signed</p>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="mt-4 flex justify-center gap-3">
                            <button
                                onClick={() => handleDownload('certificate', 'pdf')}
                                disabled={downloading === 'certificate-pdf'}
                                style={{
                                    backgroundColor: colors.accent,
                                    color: colors.accentContrast,
                                    borderRadius: 6,
                                    padding: '10px 20px',
                                    fontSize: 12,
                                    fontWeight: 500,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    opacity: downloading === 'certificate-pdf' ? 0.5 : 1,
                                }}
                                className="hover:opacity-90 transition-opacity"
                            >
                                {downloading === 'certificate-pdf' ? (
                                    <><RefreshCw className="h-4 w-4 animate-spin" /> Generating...</>
                                ) : (
                                    <><Download className="h-4 w-4" /> Download PDF</>
                                )}
                            </button>
                            <button
                                style={{
                                    backgroundColor: colors.surfaceAlt,
                                    border: `1px solid ${colors.border}`,
                                    color: colors.textSecondary,
                                    borderRadius: 6,
                                    padding: '10px 20px',
                                    fontSize: 12,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 6,
                                }}
                                className="hover:opacity-80 transition-opacity"
                            >
                                <ExternalLink className="h-4 w-4" /> View Verification
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'audit' && (
                <div className="space-y-5">
                    {/* Audit Info */}
                    <div 
                        style={{
                            backgroundColor: `${colors.accent}10`,
                            border: `1px solid ${colors.accent}30`,
                            borderRadius: 8,
                            padding: 14,
                        }}
                    >
                        <div className="flex items-start gap-3">
                            <Lock style={{ color: colors.accent }} className="h-4 w-4 mt-0.5" />
                            <div>
                                <h3 style={{ fontSize: 13, fontWeight: 500, color: colors.accent }}>About Audit Trail</h3>
                                <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4 }}>
                                    Under DPDP Act 2023, you must maintain complete audit trails. These reports are your proof for government audits.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Generate Button */}
                    <div className="flex justify-end">
                        <button
                            onClick={() => setGenerating(true)}
                            disabled={generating}
                            style={{
                                backgroundColor: colors.accent,
                                color: colors.accentContrast,
                                borderRadius: 6,
                                padding: '8px 14px',
                                fontSize: 12,
                                fontWeight: 500,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                opacity: generating ? 0.5 : 1,
                            }}
                            className="hover:opacity-90 transition-opacity"
                        >
                            {generating ? (
                                <><RefreshCw className="h-3.5 w-3.5 animate-spin" /> Generating...</>
                            ) : (
                                <><FileText className="h-3.5 w-3.5" /> Generate New Report</>
                            )}
                        </button>
                    </div>

                    {/* Reports Table */}
                    <div 
                        style={{
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 8,
                            overflow: 'hidden',
                        }}
                    >
                        {/* Header */}
                        <div 
                            style={{
                                display: 'grid',
                                gridTemplateColumns: '3fr 2fr 2fr 2fr 2fr',
                                gap: 16,
                                padding: '12px 16px',
                                borderBottom: `1px solid ${colors.border}`,
                                fontSize: 11,
                                fontWeight: 500,
                                color: colors.textMuted,
                            }}
                        >
                            <div>Report</div>
                            <div>Period</div>
                            <div>Generated</div>
                            <div>Records</div>
                            <div>Download</div>
                        </div>

                        {/* Rows */}
                        {auditReports.map((report, index) => (
                            <div
                                key={report.id}
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: '3fr 2fr 2fr 2fr 2fr',
                                    gap: 16,
                                    padding: '12px 16px',
                                    borderBottom: index < auditReports.length - 1 ? `1px solid ${colors.border}` : 'none',
                                    alignItems: 'center',
                                }}
                            >
                                <div className="flex items-center gap-3">
                                    <div 
                                        style={{ 
                                            backgroundColor: `${colors.accent}15`,
                                            borderRadius: 6,
                                            padding: 8,
                                            color: colors.accent,
                                        }}
                                    >
                                        <FileText className="h-4 w-4" />
                                    </div>
                                    <span style={{ fontSize: 12, fontWeight: 500, color: colors.textPrimary }}>{report.title}</span>
                                </div>
                                <div style={{ fontSize: 11, color: colors.textSecondary }}>{report.period}</div>
                                <div style={{ fontSize: 11, color: colors.textSecondary }}>{report.generatedAt}</div>
                                <div style={{ fontSize: 11, color: colors.textSecondary }}>{report.recordCount.toLocaleString()}</div>
                                <div className="flex gap-2">
                                    {report.formats.includes('pdf') && (
                                        <button
                                            onClick={() => handleDownload(report.id, 'pdf')}
                                            disabled={downloading === `${report.id}-pdf`}
                                            style={{
                                                backgroundColor: `${colors.error}15`,
                                                color: colors.error,
                                                borderRadius: 4,
                                                padding: '4px 8px',
                                                fontSize: 10,
                                                fontWeight: 500,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 4,
                                            }}
                                            className="hover:opacity-80"
                                        >
                                            {downloading === `${report.id}-pdf` ? (
                                                <RefreshCw className="h-3 w-3 animate-spin" />
                                            ) : (
                                                <FileText className="h-3 w-3" />
                                            )}
                                            PDF
                                        </button>
                                    )}
                                    {report.formats.includes('excel') && (
                                        <button
                                            onClick={() => handleDownload(report.id, 'excel')}
                                            disabled={downloading === `${report.id}-excel`}
                                            style={{
                                                backgroundColor: `${colors.success}15`,
                                                color: colors.success,
                                                borderRadius: 4,
                                                padding: '4px 8px',
                                                fontSize: 10,
                                                fontWeight: 500,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 4,
                                            }}
                                            className="hover:opacity-80"
                                        >
                                            {downloading === `${report.id}-excel` ? (
                                                <RefreshCw className="h-3 w-3 animate-spin" />
                                            ) : (
                                                <FileSpreadsheet className="h-3 w-3" />
                                            )}
                                            Excel
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
