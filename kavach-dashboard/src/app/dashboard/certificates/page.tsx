'use client'

import { useState } from 'react'
import {
    Award,
    Download,
    FileText,
    Shield,
    Calendar,
    CheckCircle,
    Clock,
    RefreshCw,
    ExternalLink,
    FileSpreadsheet,
    Lock,
    Building2,
    QrCode,
    Smartphone,
    Store,
    Globe,
    AlertTriangle,
    Star,
    Crown
} from 'lucide-react'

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
    embedCode?: string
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
    const [downloading, setDownloading] = useState<string | null>(null)
    const [generating, setGenerating] = useState(false)
    const [activeTab, setActiveTab] = useState<'badges' | 'certificate' | 'audit'>('badges')
    const [showEmbedModal, setShowEmbedModal] = useState<string | null>(null)
    const [showCertificateModal, setShowCertificateModal] = useState(false)

    // Badge data with conditions
    const badges: Badge[] = [
        {
            id: 'standard',
            tier: 'standard',
            title: 'KAVACH SECURED',
            titleKannada: 'ಸುರಕ್ಷಿತ ಡೇಟಾ',
            description: 'Verified Secure Badge - Shows zero unsecured PII on staff devices',
            conditions: [
                'No PII documents in phone gallery',
                'All documents encrypted in vault',
                'Active consent management',
                'No pending erasure requests',
            ],
            isEarned: true,
            issuedDate: '2024-01-15',
            validUntil: '2025-01-15',
            qrCodeUrl: 'https://kavach.app/verify/abc123',
        },
        {
            id: 'enterprise',
            tier: 'enterprise',
            title: 'ENTERPRISE DATA VAULT',
            description: '24/7 Monitoring with bank-grade security for institutions',
            conditions: [
                'Enterprise subscription (₹9,999/mo)',
                'All staff devices enrolled',
                'Real-time threat monitoring active',
                'Zero security incidents in 30 days',
                'Complete audit trail enabled',
            ],
            isEarned: true,
            issuedDate: '2024-01-15',
            validUntil: '2025-01-15',
            qrCodeUrl: 'https://kavach.app/verify/enterprise/xyz789',
        },
        {
            id: 'ca_audited',
            tier: 'ca_audited',
            title: 'CA VERIFIED',
            description: 'Professionally audited by a Chartered Accountant for DPDP compliance',
            conditions: [
                'Assigned CA Partner',
                'Monthly compliance audit completed',
                'All recommendations addressed',
                'Valid audit certificate on file',
                'Consent logs reviewed by CA',
            ],
            isEarned: false, // Not earned yet
            issuedDate: undefined,
            validUntil: undefined,
        },
    ]

    // Audit reports
    const auditReports: AuditReport[] = [
        { id: '1', title: 'ROPA Report - Q4 2024', period: 'Oct - Dec 2024', generatedAt: '2024-12-31', recordCount: 2456, formats: ['pdf', 'excel'] },
        { id: '2', title: 'Consent Audit Log', period: 'Full Year 2024', generatedAt: '2024-12-31', recordCount: 4892, formats: ['pdf', 'excel', 'json'] },
        { id: '3', title: 'Data Processing Activities', period: 'Jan 2025', generatedAt: '2025-01-15', recordCount: 524, formats: ['pdf', 'excel'] },
        { id: '4', title: 'Security Incident Log', period: 'Full Year 2024', generatedAt: '2024-12-31', recordCount: 3, formats: ['pdf'] },
    ]

    const getTierStyles = (tier: string, isEarned: boolean) => {
        if (!isEarned) {
            return {
                border: 'border-gray-600/30',
                bg: 'bg-gray-800/50',
                iconBg: 'bg-gray-700',
                iconColor: 'text-gray-500',
                accent: 'text-gray-500',
            }
        }
        switch (tier) {
            case 'standard':
                return {
                    border: 'border-emerald-500/50',
                    bg: 'bg-gradient-to-br from-emerald-500/10 to-emerald-600/5',
                    iconBg: 'bg-emerald-500/20',
                    iconColor: 'text-emerald-400',
                    accent: 'text-emerald-400',
                }
            case 'enterprise':
                return {
                    border: 'border-amber-500/50',
                    bg: 'bg-gradient-to-br from-[#002366]/20 to-amber-500/10',
                    iconBg: 'bg-amber-500/20',
                    iconColor: 'text-amber-400',
                    accent: 'text-amber-400',
                }
            case 'ca_audited':
                return {
                    border: 'border-[#002366]/50',
                    bg: 'bg-gradient-to-br from-[#002366]/20 to-orange-500/10',
                    iconBg: 'bg-[#002366]/30',
                    iconColor: 'text-blue-300',
                    accent: 'text-blue-300',
                }
            default:
                return {
                    border: 'border-gray-600/30',
                    bg: 'bg-gray-800/50',
                    iconBg: 'bg-gray-700',
                    iconColor: 'text-gray-400',
                    accent: 'text-gray-400',
                }
        }
    }

    const getTierIcon = (tier: string) => {
        switch (tier) {
            case 'standard':
                return <Shield className="h-8 w-8" />
            case 'enterprise':
                return <Crown className="h-8 w-8" />
            case 'ca_audited':
                return <Award className="h-8 w-8" />
            default:
                return <Shield className="h-8 w-8" />
        }
    }

    const handleDownload = async (id: string, format: string) => {
        setDownloading(`${id}-${format}`)
        await new Promise((r) => setTimeout(r, 1500))
        setDownloading(null)
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold">Certificates & Trust Badges</h1>
                <p className="mt-1 text-gray-400">
                    Earn badges to build customer trust • Download audit reports for compliance
                </p>
            </div>

            {/* Tabs */}
            <div className="border-b border-border">
                <div className="flex gap-8">
                    <button
                        onClick={() => setActiveTab('badges')}
                        className={`border-b-2 pb-3 text-sm font-medium transition ${activeTab === 'badges'
                            ? 'border-primary-500 text-primary-400'
                            : 'border-transparent text-gray-400 hover:text-white'
                            }`}
                    >
                        <Award className="mr-2 inline h-4 w-4" />
                        Trust Badges
                    </button>
                    <button
                        onClick={() => setActiveTab('certificate')}
                        className={`border-b-2 pb-3 text-sm font-medium transition ${activeTab === 'certificate'
                            ? 'border-primary-500 text-primary-400'
                            : 'border-transparent text-gray-400 hover:text-white'
                            }`}
                    >
                        <FileText className="mr-2 inline h-4 w-4" />
                        Official Certificate
                    </button>
                    <button
                        onClick={() => setActiveTab('audit')}
                        className={`border-b-2 pb-3 text-sm font-medium transition ${activeTab === 'audit'
                            ? 'border-primary-500 text-primary-400'
                            : 'border-transparent text-gray-400 hover:text-white'
                            }`}
                    >
                        <FileSpreadsheet className="mr-2 inline h-4 w-4" />
                        Audit Trail
                    </button>
                </div>
            </div>

            {activeTab === 'badges' && (
                <>
                    {/* Badge Philosophy Info */}
                    <div className="rounded-xl border border-primary-500/30 bg-primary-500/5 p-4">
                        <div className="flex items-start gap-3">
                            <Star className="mt-1 h-5 w-5 text-primary-400" />
                            <div>
                                <h3 className="font-semibold text-primary-300">Why Badges Matter</h3>
                                <p className="mt-1 text-sm text-gray-400">
                                    Badges are your "Certificates of Trust" - like ISO stickers for data privacy.
                                    Display them on your WhatsApp profile, reception desk, and website to win customer trust instantly.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Three-Tier Badge System */}
                    <div className="grid gap-6 lg:grid-cols-3">
                        {badges.map((badge) => {
                            const styles = getTierStyles(badge.tier, badge.isEarned)
                            return (
                                <div
                                    key={badge.id}
                                    className={`relative rounded-2xl border-2 p-6 transition ${styles.border} ${styles.bg} ${!badge.isEarned ? 'opacity-75' : ''
                                        }`}
                                >
                                    {/* Tier Label */}
                                    <div className="absolute -top-3 left-4">
                                        <span className={`rounded-full border ${styles.border} ${styles.bg} px-3 py-1 text-xs font-bold uppercase ${styles.accent}`}>
                                            {badge.tier === 'standard' && 'Standard'}
                                            {badge.tier === 'enterprise' && 'Enterprise Gold'}
                                            {badge.tier === 'ca_audited' && 'CA Audited'}
                                        </span>
                                    </div>

                                    {/* Badge Icon */}
                                    <div className="mb-4 flex items-start justify-between pt-2">
                                        <div className={`rounded-xl p-4 ${styles.iconBg}`}>
                                            <span className={styles.iconColor}>
                                                {getTierIcon(badge.tier)}
                                            </span>
                                        </div>
                                        {badge.isEarned ? (
                                            <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
                                                <CheckCircle className="h-3 w-3" />
                                                Earned
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1 rounded-full bg-gray-500/10 px-3 py-1 text-xs font-medium text-gray-500">
                                                <Lock className="h-3 w-3" />
                                                Locked
                                            </span>
                                        )}
                                    </div>

                                    {/* Badge Title */}
                                    <h3 className="mb-1 text-lg font-bold">{badge.title}</h3>
                                    {badge.titleKannada && (
                                        <p className={`mb-2 text-sm ${styles.accent}`}>{badge.titleKannada}</p>
                                    )}
                                    <p className="mb-4 text-sm text-gray-400">{badge.description}</p>

                                    {/* Conditions */}
                                    <div className="mb-4 space-y-2">
                                        <p className="text-xs font-medium text-gray-500 uppercase">Requirements:</p>
                                        {badge.conditions.map((condition, i) => (
                                            <div key={i} className="flex items-center gap-2 text-sm">
                                                <CheckCircle className={`h-4 w-4 ${badge.isEarned ? 'text-emerald-400' : 'text-gray-600'}`} />
                                                <span className={badge.isEarned ? 'text-gray-300' : 'text-gray-500'}>{condition}</span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Validity */}
                                    {badge.isEarned && badge.issuedDate && (
                                        <div className="mb-4 flex items-center gap-4 text-xs text-gray-500">
                                            <span className="flex items-center gap-1">
                                                <Calendar className="h-3 w-3" />
                                                Valid: {badge.validUntil}
                                            </span>
                                        </div>
                                    )}

                                    {/* Actions */}
                                    {badge.isEarned ? (
                                        <div className="space-y-2">
                                            <button
                                                onClick={() => handleDownload(badge.id, 'png')}
                                                disabled={downloading === `${badge.id}-png`}
                                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary-500 py-2.5 text-sm font-medium text-white transition hover:bg-primary-600"
                                            >
                                                {downloading === `${badge.id}-png` ? (
                                                    <RefreshCw className="h-4 w-4 animate-spin" />
                                                ) : (
                                                    <Download className="h-4 w-4" />
                                                )}
                                                Download Badge
                                            </button>
                                            <div className="grid grid-cols-3 gap-2">
                                                <button className="flex flex-col items-center gap-1 rounded-lg bg-surface-light p-2 text-xs text-gray-400 transition hover:bg-surface-lighter hover:text-white">
                                                    <Smartphone className="h-4 w-4" />
                                                    WhatsApp
                                                </button>
                                                <button className="flex flex-col items-center gap-1 rounded-lg bg-surface-light p-2 text-xs text-gray-400 transition hover:bg-surface-lighter hover:text-white">
                                                    <Globe className="h-4 w-4" />
                                                    Website
                                                </button>
                                                <button className="flex flex-col items-center gap-1 rounded-lg bg-surface-light p-2 text-xs text-gray-400 transition hover:bg-surface-lighter hover:text-white">
                                                    <QrCode className="h-4 w-4" />
                                                    QR Code
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <button className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-600 py-2.5 text-sm font-medium text-gray-400">
                                            <AlertTriangle className="h-4 w-4" />
                                            Complete Requirements to Unlock
                                        </button>
                                    )}
                                </div>
                            )
                        })}
                    </div>

                    {/* Usage Guide */}
                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <h3 className="mb-4 text-lg font-semibold">Where to Display Your Badge</h3>
                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="flex items-start gap-3">
                                <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
                                    <Smartphone className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="font-medium">WhatsApp Profile</p>
                                    <p className="text-sm text-gray-400">Ring around your business logo - most visible in India</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="rounded-lg bg-amber-500/10 p-2 text-amber-400">
                                    <Store className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="font-medium">Reception Desk</p>
                                    <p className="text-sm text-gray-400">Acrylic standee where customers hand over ID proofs</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400">
                                    <QrCode className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="font-medium">QR Verification Sticker</p>
                                    <p className="text-sm text-gray-400">Customers scan to verify your live compliance status</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Whitelabel Bot Info */}
                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
                        <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-amber-500/10 p-2 text-amber-400">
                                <Smartphone className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-amber-300">Whitelabel WhatsApp Bot</h3>
                                <p className="mt-1 text-sm text-gray-400">
                                    With our Whitelabel Bot, customers see your business name instead of Kavach - building massive brand trust.
                                </p>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {activeTab === 'certificate' && (
                <>
                    {/* Certificate Info */}
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                        <div className="flex items-start gap-3">
                            <FileText className="mt-1 h-5 w-5 text-emerald-400" />
                            <div>
                                <h3 className="font-semibold text-emerald-300">Official DPDP Compliance Certificate</h3>
                                <p className="mt-1 text-sm text-gray-400">
                                    A legally-binding PDF document with your compliance status. Includes QR code for real-time verification.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Certificate Preview */}
                    <div className="rounded-2xl border border-border bg-surface-light p-8">
                        <div className="mx-auto max-w-2xl bg-white rounded-lg p-8 text-gray-900">
                            {/* Header */}
                            <div className="text-center mb-6 border-b-2 border-primary-500 pb-4">
                                <div className="flex justify-center mb-3">
                                    <div className="flex items-center gap-3 rounded-xl bg-[#002366] px-6 py-3">
                                        <Shield className="h-8 w-8 text-white" />
                                        <span className="text-2xl font-bold text-white tracking-wide">KAVACH</span>
                                    </div>
                                </div>
                                <h1 className="text-lg font-bold text-[#002366] tracking-wide">
                                    CERTIFICATE OF DIGITAL PERSONAL DATA PROTECTION COMPLIANCE
                                </h1>
                                <p className="mt-2 text-sm text-gray-500">
                                    Certificate No: <span className="font-mono font-bold">KAV-2026-0042-KA</span> | Issued: Jan 15, 2026
                                </p>
                            </div>

                            {/* Content */}
                            <div className="mb-6">
                                <p className="text-center text-gray-700 mb-4">This is to certify that:</p>
                                <div className="text-center mb-4">
                                    <h2 className="text-xl font-bold text-gray-900">Hassan City Diagnostics</h2>
                                    <p className="text-sm text-gray-600">GSTIN: 29AABCH1234P1Z5</p>
                                </div>
                                <p className="text-center text-sm text-gray-700 leading-relaxed">
                                    has implemented the <strong>Kavach Privacy Framework</strong> and is recognized as a
                                    <strong> Compliant Data Fiduciary</strong> under the <strong>DPDP Act 2026</strong>.
                                </p>
                            </div>

                            {/* Stats */}
                            <div className="flex justify-around mb-6 border-t border-b border-gray-200 py-4">
                                <div className="text-center">
                                    <p className="text-3xl font-bold text-emerald-500">95%</p>
                                    <p className="text-xs text-gray-500">Compliance Score</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-sm font-bold text-emerald-600">✓ ACTIVE</p>
                                    <p className="text-xs text-gray-500">Status</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-sm font-bold text-gray-900">Jan 2027</p>
                                    <p className="text-xs text-gray-500">Valid Until</p>
                                </div>
                            </div>

                            {/* QR and Signature */}
                            <div className="flex justify-between items-end">
                                <div className="text-center">
                                    <div className="inline-flex h-20 w-20 items-center justify-center rounded-lg border-2 border-gray-200 bg-white">
                                        <QrCode className="h-14 w-14 text-gray-400" />
                                    </div>
                                    <p className="mt-1 text-xs text-gray-500">Scan for Live Status</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg text-gray-700 italic">Kavach Compliance Officer</p>
                                    <div className="mt-1 border-t border-gray-300 pt-1">
                                        <p className="text-xs text-gray-500">Digitally Signed</p>
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="mt-6 pt-4 border-t border-gray-200 text-center">
                                <p className="text-xs text-gray-400">
                                    © 2026 Kavach Privacy Technologies Pvt. Ltd. | Patent Pending
                                </p>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="mt-6 flex justify-center gap-4">
                            <button
                                onClick={() => handleDownload('certificate', 'pdf')}
                                disabled={downloading === 'certificate-pdf'}
                                className="flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-3 font-medium text-white transition hover:bg-primary-600 disabled:opacity-50"
                            >
                                {downloading === 'certificate-pdf' ? (
                                    <><RefreshCw className="h-5 w-5 animate-spin" /> Generating PDF...</>
                                ) : (
                                    <><Download className="h-5 w-5" /> Download Certificate PDF</>
                                )}
                            </button>
                            <a
                                href="/verify/demo"
                                target="_blank"
                                className="flex items-center gap-2 rounded-xl bg-surface-dark px-6 py-3 font-medium text-gray-400 transition hover:text-white"
                            >
                                <ExternalLink className="h-5 w-5" /> View QR Verification Page
                            </a>
                        </div>
                    </div>

                    {/* QR Verification Explanation */}
                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <h3 className="mb-4 text-lg font-semibold flex items-center gap-2">
                            <QrCode className="h-5 w-5 text-primary-400" />
                            How QR Verification Works
                        </h3>
                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="flex items-start gap-3">
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-500/20 text-sm font-bold text-primary-400">1</div>
                                <div>
                                    <p className="font-medium">Customer Scans QR</p>
                                    <p className="text-sm text-gray-400">On your certificate, door sticker, or website</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-500/20 text-sm font-bold text-primary-400">2</div>
                                <div>
                                    <p className="font-medium">Real-Time Check</p>
                                    <p className="text-sm text-gray-400">System verifies staff devices and gallery status</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-500/20 text-sm font-bold text-primary-400">3</div>
                                <div>
                                    <p className="font-medium">Live Status Display</p>
                                    <p className="text-sm text-gray-400">GREEN = Compliant | RED = Issues detected</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {activeTab === 'audit' && (
                <>
                    {/* Audit Info */}
                    <div className="rounded-xl border border-primary-500/30 bg-primary-500/5 p-4">
                        <div className="flex items-start gap-3">
                            <Lock className="mt-1 h-5 w-5 text-primary-400" />
                            <div>
                                <h3 className="font-semibold text-primary-300">About Audit Trail</h3>
                                <p className="mt-1 text-sm text-gray-400">
                                    Under DPDP Act 2023, you must maintain complete audit trails. These reports are your
                                    "shield" - proof for government audits. Badges are your "sword" - marketing that brings customers.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Generate Button */}
                    <div className="flex justify-end">
                        <button
                            onClick={() => setGenerating(true)}
                            disabled={generating}
                            className="flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-600 disabled:opacity-50"
                        >
                            {generating ? (
                                <>
                                    <RefreshCw className="h-4 w-4 animate-spin" />
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <FileText className="h-4 w-4" />
                                    Generate New Report
                                </>
                            )}
                        </button>
                    </div>

                    {/* Reports Table */}
                    <div className="rounded-xl border border-border bg-surface-light">
                        <div className="grid grid-cols-12 gap-4 border-b border-border px-6 py-4 text-sm font-medium text-gray-400">
                            <div className="col-span-4">Report</div>
                            <div className="col-span-2">Period</div>
                            <div className="col-span-2">Generated</div>
                            <div className="col-span-2">Records</div>
                            <div className="col-span-2">Download</div>
                        </div>

                        {auditReports.map((report, index) => (
                            <div
                                key={report.id}
                                className={`grid grid-cols-12 items-center gap-4 px-6 py-4 ${index < auditReports.length - 1 ? 'border-b border-border/50' : ''
                                    }`}
                            >
                                <div className="col-span-4">
                                    <div className="flex items-center gap-3">
                                        <div className="rounded-lg bg-primary-500/10 p-2 text-primary-400">
                                            <FileText className="h-5 w-5" />
                                        </div>
                                        <span className="font-medium">{report.title}</span>
                                    </div>
                                </div>
                                <div className="col-span-2 text-sm text-gray-400">{report.period}</div>
                                <div className="col-span-2 text-sm text-gray-400">{report.generatedAt}</div>
                                <div className="col-span-2 text-sm text-gray-400">{report.recordCount.toLocaleString()} entries</div>
                                <div className="col-span-2 flex gap-2">
                                    {report.formats.includes('pdf') && (
                                        <button
                                            onClick={() => handleDownload(report.id, 'pdf')}
                                            disabled={downloading === `${report.id}-pdf`}
                                            className="flex items-center gap-1 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 transition hover:bg-red-500/20"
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
                                            className="flex items-center gap-1 rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-400 transition hover:bg-emerald-500/20"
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
                </>
            )}
        </div>
    )
}
