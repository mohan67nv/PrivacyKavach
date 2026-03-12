'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
    ArrowLeft,
    Building2,
    Phone,
    Mail,
    MapPin,
    FileText,
    Lock,
    CheckCircle,
    Clock,
    Download,
    TrendingUp,
    AlertTriangle,
    Eye,
    EyeOff,
    History,
    Shield,
    Users,
    Activity
} from 'lucide-react'
import { AccessTimer } from '@/components/ca/access-timer'
import { PrivacyOverlay, BlurOverlay } from '@/components/ca/privacy-overlay'
import { AuditLogModal } from '@/components/ca/audit-log-modal'
import { useTheme } from '@/lib/theme-context'

interface ThemeColors {
    bg: string
    surface: string
    surfaceAlt: string
    border: string
    textPrimary: string
    textSecondary: string
    textMuted: string
    accent: string
    success: string
    warning: string
    error: string
    info: string
}

export default function ClientDetailPage() {
    const { colors } = useTheme()
    const params = useParams()
    const router = useRouter()
    const clientId = params.id as string

    // Access state
    const [hasAuditAccess, setHasAuditAccess] = useState(false)
    const [accessExpiresAt, setAccessExpiresAt] = useState<Date | null>(null)
    const [requestingAccess, setRequestingAccess] = useState(false)
    const [showAuditLog, setShowAuditLog] = useState(false)

    // Sample client data
    const client = {
        id: clientId,
        name: 'Sharma Electronics Pvt Ltd',
        gstin: '27AABCS1234B1Z5',
        industry: 'Retail',
        status: 'active',
        joinedAt: '2024-01-15',
        compliance: 92,
        primaryContact: {
            name: 'Rajesh Sharma',
            phone: '+91 98765 43210',
            email: 'rajesh@sharmaelectronics.in',
        },
        address: {
            line1: '123 MG Road',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400001',
        },
        stats: {
            totalVaulted: 156,
            aadhaar: 45,
            pan: 38,
            passport: 12,
            bankStatement: 34,
            other: 27,
            consentsGranted: 148,
            consentsPending: 3,
            consentsRevoked: 5,
        },
    }

    // Sample staff risk data (always visible)
    const staffRiskData = [
        { name: 'Amit Verma', riskLevel: 'low', compliantScans: 45, violations: 0 },
        { name: 'Priya Kumar', riskLevel: 'low', compliantScans: 38, violations: 1 },
        { name: 'Ravi Patel', riskLevel: 'medium', compliantScans: 22, violations: 5 },
        { name: 'Sunita Devi', riskLevel: 'high', compliantScans: 12, violations: 12 },
    ]

    // Sample audit logs
    const auditLogs = [
        { id: '1', timestamp: '2024-01-20 14:30', actorName: 'Anil Sharma', actorRole: 'CA Partner', actionType: 'VIEW_DASHBOARD', clientName: 'Sharma Electronics', outcome: 'SUCCESS' as const },
        { id: '2', timestamp: '2024-01-20 14:35', actorName: 'Anil Sharma', actorRole: 'CA Partner', actionType: 'REQUEST_AUDIT_ACCESS', clientName: 'Sharma Electronics', outcome: 'PENDING' as const },
        { id: '3', timestamp: '2024-01-20 14:36', actorName: 'Rajesh Sharma', actorRole: 'Owner', actionType: 'AUDIT_ACCESS_GRANTED', clientName: 'Sharma Electronics', outcome: 'SUCCESS' as const },
        { id: '4', timestamp: '2024-01-20 15:30', actorName: 'System', actorRole: 'Automated', actionType: 'AUDIT_ACCESS_EXPIRED', clientName: 'Sharma Electronics', outcome: 'EXPIRED' as const },
    ]

    // Sample PII inventory (protected by access)
    const recentPii = [
        { id: '1', type: 'aadhaar', maskedId: 'XXXX XXXX 4567', date: '2024-01-20', status: 'consented' },
        { id: '2', type: 'pan', maskedId: 'XXXXX1234X', date: '2024-01-19', status: 'consented' },
        { id: '3', type: 'bank_statement', maskedId: 'HDFC ****9876', date: '2024-01-18', status: 'pending' },
        { id: '4', type: 'passport', maskedId: 'X1234567', date: '2024-01-17', status: 'consented' },
    ]

    const handleRequestAccess = async () => {
        setRequestingAccess(true)
        // Simulate API call - in reality this would:
        // 1. Create access_request in Supabase
        // 2. Trigger WhatsApp notification to owner
        await new Promise((r) => setTimeout(r, 2000))

        // For demo, auto-approve after request
        setAccessExpiresAt(new Date(Date.now() + 60 * 60 * 1000)) // 60 minutes
        setHasAuditAccess(true)
        setRequestingAccess(false)
    }

    const handleAccessExpired = () => {
        setHasAuditAccess(false)
        setAccessExpiresAt(null)
    }

    const getTypeIcon = (type: string) => {
        const icons: Record<string, string> = {
            aadhaar: '🪪',
            pan: '💳',
            passport: '📕',
            bank_statement: '🏦',
        }
        return icons[type] || '📄'
    }

    const getTypeName = (type: string) => {
        const names: Record<string, string> = {
            aadhaar: 'Aadhaar',
            pan: 'PAN Card',
            passport: 'Passport',
            bank_statement: 'Bank Statement',
        }
        return names[type] || 'Document'
    }

    const getRiskStyles = (level: string) => {
        switch (level) {
            case 'low': return { color: colors.success, backgroundColor: `${colors.success}1a` }
            case 'medium': return { color: colors.warning, backgroundColor: `${colors.warning}1a` }
            case 'high': return { color: colors.error, backgroundColor: `${colors.error}1a` }
            default: return { color: colors.textMuted, backgroundColor: `${colors.textMuted}1a` }
        }
    }

    return (
        <div className="space-y-6">
            {/* Header with Timer */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.back()}
                        className="rounded-lg p-2 transition-colors"
                        style={{ color: colors.textSecondary }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = colors.surface
                            e.currentTarget.style.color = colors.textPrimary
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent'
                            e.currentTarget.style.color = colors.textSecondary
                        }}
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold" style={{ color: colors.textPrimary }}>{client.name}</h1>
                        <p style={{ color: colors.textSecondary }}>{client.gstin} • {client.industry}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {hasAuditAccess && accessExpiresAt && (
                        <AccessTimer expiresAt={accessExpiresAt} onExpired={handleAccessExpired} />
                    )}
                    <button
                        onClick={() => setShowAuditLog(true)}
                        className="flex items-center gap-2 rounded-xl px-4 py-2 font-medium transition-colors"
                        style={{ backgroundColor: colors.surface, color: colors.textPrimary }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.surfaceAlt}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.surface}
                    >
                        <History className="h-4 w-4" />
                        Audit Log
                    </button>
                    <button
                        className="flex items-center gap-2 rounded-xl px-4 py-2 font-medium transition-colors"
                        style={{ backgroundColor: colors.surface, color: colors.textPrimary }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.surfaceAlt}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.surface}
                    >
                        <Download className="h-4 w-4" />
                        Generate ROPA
                    </button>
                </div>
            </div>

            {/* Compliance Score (Always Visible) */}
            <div 
                className="rounded-2xl p-6"
                style={{ 
                    background: `linear-gradient(to right, ${colors.accent}33, ${colors.info}33)` 
                }}
            >
                <div className="flex items-center gap-6">
                    <div className="relative h-24 w-24">
                        <svg className="h-24 w-24 -rotate-90">
                            <circle cx="48" cy="48" r="40" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                            <circle
                                cx="48" cy="48" r="40" fill="none"
                                stroke={colors.success}
                                strokeWidth="8"
                                strokeDasharray={`${2 * Math.PI * 40 * (client.compliance / 100)} ${2 * Math.PI * 40}`}
                            />
                        </svg>
                        <span 
                            className="absolute inset-0 flex items-center justify-center text-2xl font-bold"
                            style={{ color: colors.accent }}
                        >
                            {client.compliance}%
                        </span>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold" style={{ color: colors.textPrimary }}>Compliance Score</h2>
                        <p style={{ color: colors.textSecondary }}>
                            {client.stats.consentsPending} pending consents need attention
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Contact Info (Always Visible) */}
                <div 
                    className="rounded-2xl p-6"
                    style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                >
                    <h3 className="mb-4 text-lg font-semibold" style={{ color: colors.textPrimary }}>Contact Information</h3>
                    <div className="space-y-3">
                        <div className="flex items-center gap-3" style={{ color: colors.textSecondary }}>
                            <Building2 className="h-4 w-4" style={{ color: colors.textMuted }} />
                            {client.primaryContact.name}
                        </div>
                        <div className="flex items-center gap-3" style={{ color: colors.textSecondary }}>
                            <Phone className="h-4 w-4" style={{ color: colors.textMuted }} />
                            {client.primaryContact.phone}
                        </div>
                        <div className="flex items-center gap-3" style={{ color: colors.textSecondary }}>
                            <Mail className="h-4 w-4" style={{ color: colors.textMuted }} />
                            {client.primaryContact.email}
                        </div>
                        <div className="flex items-start gap-3" style={{ color: colors.textSecondary }}>
                            <MapPin className="h-4 w-4" style={{ color: colors.textMuted }} />
                            <span>
                                {client.address.line1}, {client.address.city},<br />
                                {client.address.state} - {client.address.pincode}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Document Stats (Always Visible - Counts Only) */}
                <div 
                    className="rounded-2xl p-6"
                    style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                >
                    <h3 className="mb-4 text-lg font-semibold" style={{ color: colors.textPrimary }}>Document Inventory</h3>
                    <div className="space-y-2">
                        <StatRow label="Aadhaar Cards" value={client.stats.aadhaar} icon="🪪" colors={colors} />
                        <StatRow label="PAN Cards" value={client.stats.pan} icon="💳" colors={colors} />
                        <StatRow label="Passports" value={client.stats.passport} icon="📕" colors={colors} />
                        <StatRow label="Bank Statements" value={client.stats.bankStatement} icon="🏦" colors={colors} />
                        <StatRow label="Other Documents" value={client.stats.other} icon="📄" colors={colors} />
                        <div className="pt-2" style={{ borderTop: `1px solid ${colors.border}` }}>
                            <StatRow label="Total Vaulted" value={client.stats.totalVaulted} bold colors={colors} />
                        </div>
                    </div>
                </div>

                {/* Consent Stats (Always Visible) */}
                <div 
                    className="rounded-2xl p-6"
                    style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                >
                    <h3 className="mb-4 text-lg font-semibold" style={{ color: colors.textPrimary }}>Consent Status</h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <CheckCircle className="h-4 w-4" style={{ color: colors.success }} />
                                <span style={{ color: colors.textSecondary }}>Granted</span>
                            </div>
                            <span className="font-bold" style={{ color: colors.success }}>{client.stats.consentsGranted}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4" style={{ color: colors.warning }} />
                                <span style={{ color: colors.textSecondary }}>Pending</span>
                            </div>
                            <span className="font-bold" style={{ color: colors.warning }}>{client.stats.consentsPending}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <AlertTriangle className="h-4 w-4" style={{ color: colors.error }} />
                                <span style={{ color: colors.textSecondary }}>Revoked</span>
                            </div>
                            <span className="font-bold" style={{ color: colors.error }}>{client.stats.consentsRevoked}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Staff Risk Heatmap (Always Visible) */}
            <div 
                className="rounded-2xl p-6"
                style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
            >
                <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>Staff Risk Heatmap</h3>
                    <span className="flex items-center gap-2 text-sm" style={{ color: colors.textSecondary }}>
                        <Activity className="h-4 w-4" />
                        Real-time monitoring
                    </span>
                </div>
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                    {staffRiskData.map((staff) => (
                        <div 
                            key={staff.name} 
                            className="rounded-lg p-4"
                            style={{ backgroundColor: colors.surfaceAlt, border: `1px solid ${colors.border}` }}
                        >
                            <div className="mb-2 flex items-center justify-between">
                                <span className="flex items-center gap-2" style={{ color: colors.textPrimary }}>
                                    <Users className="h-4 w-4" style={{ color: colors.textMuted }} />
                                    {staff.name}
                                </span>
                                <span 
                                    className="rounded-full px-2 py-0.5 text-xs font-medium capitalize"
                                    style={getRiskStyles(staff.riskLevel)}
                                >
                                    {staff.riskLevel}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span style={{ color: colors.textMuted }}>Compliant: {staff.compliantScans}</span>
                                <span style={{ color: staff.violations > 0 ? colors.error : colors.textMuted }}>
                                    Violations: {staff.violations}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recent PII (Protected by Access) */}
            <div className="relative">
                <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold" style={{ color: colors.textPrimary }}>
                    Recent Documents
                    {hasAuditAccess ? (
                        <span 
                            className="flex items-center gap-1 rounded-full px-2 py-0.5 text-xs"
                            style={{ color: colors.success, backgroundColor: `${colors.success}1a` }}
                        >
                            <Eye className="h-3 w-3" />
                            Audit Access Active
                        </span>
                    ) : (
                        <span 
                            className="flex items-center gap-1 rounded-full px-2 py-0.5 text-xs"
                            style={{ color: colors.textMuted, backgroundColor: `${colors.textMuted}1a` }}
                        >
                            <Lock className="h-3 w-3" />
                            Protected
                        </span>
                    )}
                </h3>

                <div className="relative">
                    <BlurOverlay isBlurred={!hasAuditAccess}>
                        <div className="space-y-3">
                            {recentPii.map((pii) => (
                                <div
                                    key={pii.id}
                                    className="flex items-center justify-between rounded-xl p-4"
                                    style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                                >
                                    <div className="flex items-center gap-4">
                                        <span className="text-2xl">{getTypeIcon(pii.type)}</span>
                                        <div>
                                            <p className="font-medium" style={{ color: colors.textPrimary }}>{getTypeName(pii.type)}</p>
                                            <p className="text-sm" style={{ color: colors.textSecondary }}>{pii.maskedId}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-sm" style={{ color: colors.textMuted }}>{pii.date}</span>
                                        <span 
                                            className="rounded-lg px-2 py-1 text-xs font-medium"
                                            style={pii.status === 'consented'
                                                ? { backgroundColor: `${colors.success}1a`, color: colors.success }
                                                : { backgroundColor: `${colors.warning}1a`, color: colors.warning }
                                            }
                                        >
                                            {pii.status}
                                        </span>
                                        <Lock className="h-4 w-4" style={{ color: colors.accent }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </BlurOverlay>

                    <PrivacyOverlay
                        isLocked={!hasAuditAccess}
                        onRequestAccess={handleRequestAccess}
                        requesting={requestingAccess}
                        message="Document details require biometric approval from the business owner"
                    />
                </div>
            </div>

            {/* CA Access Notice */}
            <div 
                className="rounded-xl p-4"
                style={{ backgroundColor: `${colors.accent}0d`, border: `1px solid ${colors.accent}4d` }}
            >
                <div className="flex items-start gap-3">
                    <Shield className="mt-1 h-5 w-5" style={{ color: colors.accent }} />
                    <div>
                        <h4 className="font-semibold" style={{ color: colors.accent }}>DPDP 2026 Compliant Access</h4>
                        <p className="mt-1 text-sm" style={{ color: colors.textSecondary }}>
                            As CA Partner, you have permanent access to compliance scores, consent logs, audit trails, and risk heatmaps.
                            Document details (masked IDs) require time-limited approval from the business owner. All access is logged.
                        </p>
                    </div>
                </div>
            </div>

            {/* Audit Log Modal */}
            <AuditLogModal
                isOpen={showAuditLog}
                onClose={() => setShowAuditLog(false)}
                logs={auditLogs}
            />
        </div>
    )
}

function StatRow({
    label,
    value,
    icon,
    bold = false,
    colors
}: {
    label: string
    value: number
    icon?: string
    bold?: boolean
    colors: ThemeColors
}) {
    return (
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                {icon && <span>{icon}</span>}
                <span style={{ color: bold ? colors.textPrimary : colors.textMuted, fontWeight: bold ? 500 : 400 }}>{label}</span>
            </div>
            <span style={{ color: colors.textPrimary, fontSize: bold ? '1.125rem' : '1rem', fontWeight: bold ? 700 : 500 }}>{value}</span>
        </div>
    )
}
