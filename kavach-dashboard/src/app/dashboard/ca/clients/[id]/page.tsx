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

export default function ClientDetailPage() {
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

    const getRiskColor = (level: string) => {
        switch (level) {
            case 'low': return 'text-emerald-400 bg-emerald-500/10'
            case 'medium': return 'text-amber-400 bg-amber-500/10'
            case 'high': return 'text-red-400 bg-red-500/10'
            default: return 'text-gray-400 bg-gray-500/10'
        }
    }

    return (
        <div className="space-y-6">
            {/* Header with Timer */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.back()}
                        className="rounded-lg p-2 text-gray-400 hover:bg-surface-light hover:text-white"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold">{client.name}</h1>
                        <p className="text-gray-400">{client.gstin} • {client.industry}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {hasAuditAccess && accessExpiresAt && (
                        <AccessTimer expiresAt={accessExpiresAt} onExpired={handleAccessExpired} />
                    )}
                    <button
                        onClick={() => setShowAuditLog(true)}
                        className="flex items-center gap-2 rounded-xl bg-surface-light px-4 py-2 font-medium transition hover:bg-surface-lighter"
                    >
                        <History className="h-4 w-4" />
                        Audit Log
                    </button>
                    <button className="flex items-center gap-2 rounded-xl bg-surface-light px-4 py-2 font-medium transition hover:bg-surface-lighter">
                        <Download className="h-4 w-4" />
                        Generate ROPA
                    </button>
                </div>
            </div>

            {/* Compliance Score (Always Visible) */}
            <div className="rounded-2xl bg-gradient-to-r from-primary-500/20 to-accent-500/20 p-6">
                <div className="flex items-center gap-6">
                    <div className="relative h-24 w-24">
                        <svg className="h-24 w-24 -rotate-90">
                            <circle cx="48" cy="48" r="40" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                            <circle
                                cx="48" cy="48" r="40" fill="none"
                                stroke="rgb(16 185 129)"
                                strokeWidth="8"
                                strokeDasharray={`${2 * Math.PI * 40 * (client.compliance / 100)} ${2 * Math.PI * 40}`}
                            />
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-primary-400">
                            {client.compliance}%
                        </span>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold">Compliance Score</h2>
                        <p className="text-gray-400">
                            {client.stats.consentsPending} pending consents need attention
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Contact Info (Always Visible) */}
                <div className="bento-card">
                    <h3 className="mb-4 text-lg font-semibold">Contact Information</h3>
                    <div className="space-y-3">
                        <div className="flex items-center gap-3 text-gray-300">
                            <Building2 className="h-4 w-4 text-gray-400" />
                            {client.primaryContact.name}
                        </div>
                        <div className="flex items-center gap-3 text-gray-300">
                            <Phone className="h-4 w-4 text-gray-400" />
                            {client.primaryContact.phone}
                        </div>
                        <div className="flex items-center gap-3 text-gray-300">
                            <Mail className="h-4 w-4 text-gray-400" />
                            {client.primaryContact.email}
                        </div>
                        <div className="flex items-start gap-3 text-gray-300">
                            <MapPin className="h-4 w-4 text-gray-400" />
                            <span>
                                {client.address.line1}, {client.address.city},<br />
                                {client.address.state} - {client.address.pincode}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Document Stats (Always Visible - Counts Only) */}
                <div className="bento-card">
                    <h3 className="mb-4 text-lg font-semibold">Document Inventory</h3>
                    <div className="space-y-2">
                        <StatRow label="Aadhaar Cards" value={client.stats.aadhaar} icon="🪪" />
                        <StatRow label="PAN Cards" value={client.stats.pan} icon="💳" />
                        <StatRow label="Passports" value={client.stats.passport} icon="📕" />
                        <StatRow label="Bank Statements" value={client.stats.bankStatement} icon="🏦" />
                        <StatRow label="Other Documents" value={client.stats.other} icon="📄" />
                        <div className="border-t border-border pt-2">
                            <StatRow label="Total Vaulted" value={client.stats.totalVaulted} bold />
                        </div>
                    </div>
                </div>

                {/* Consent Stats (Always Visible) */}
                <div className="bento-card">
                    <h3 className="mb-4 text-lg font-semibold">Consent Status</h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <CheckCircle className="h-4 w-4 text-emerald-400" />
                                <span className="text-gray-300">Granted</span>
                            </div>
                            <span className="font-bold text-emerald-400">{client.stats.consentsGranted}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-amber-400" />
                                <span className="text-gray-300">Pending</span>
                            </div>
                            <span className="font-bold text-amber-400">{client.stats.consentsPending}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <AlertTriangle className="h-4 w-4 text-red-400" />
                                <span className="text-gray-300">Revoked</span>
                            </div>
                            <span className="font-bold text-red-400">{client.stats.consentsRevoked}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Staff Risk Heatmap (Always Visible) */}
            <div className="bento-card">
                <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Staff Risk Heatmap</h3>
                    <span className="flex items-center gap-2 text-sm text-gray-400">
                        <Activity className="h-4 w-4" />
                        Real-time monitoring
                    </span>
                </div>
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                    {staffRiskData.map((staff) => (
                        <div key={staff.name} className="rounded-lg border border-border bg-surface-lighter p-4">
                            <div className="mb-2 flex items-center justify-between">
                                <span className="flex items-center gap-2">
                                    <Users className="h-4 w-4 text-gray-400" />
                                    {staff.name}
                                </span>
                                <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${getRiskColor(staff.riskLevel)}`}>
                                    {staff.riskLevel}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-400">Compliant: {staff.compliantScans}</span>
                                <span className={staff.violations > 0 ? 'text-red-400' : 'text-gray-400'}>
                                    Violations: {staff.violations}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recent PII (Protected by Access) */}
            <div className="relative">
                <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold">
                    Recent Documents
                    {hasAuditAccess ? (
                        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-400">
                            <Eye className="h-3 w-3" />
                            Audit Access Active
                        </span>
                    ) : (
                        <span className="flex items-center gap-1 rounded-full bg-gray-500/10 px-2 py-0.5 text-xs text-gray-400">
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
                                    className="flex items-center justify-between rounded-xl border border-border bg-surface-light p-4"
                                >
                                    <div className="flex items-center gap-4">
                                        <span className="text-2xl">{getTypeIcon(pii.type)}</span>
                                        <div>
                                            <p className="font-medium">{getTypeName(pii.type)}</p>
                                            <p className="text-sm text-gray-400">{pii.maskedId}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-sm text-gray-400">{pii.date}</span>
                                        <span className={`rounded-lg px-2 py-1 text-xs font-medium ${pii.status === 'consented'
                                                ? 'bg-emerald-500/10 text-emerald-400'
                                                : 'bg-amber-500/10 text-amber-400'
                                            }`}>
                                            {pii.status}
                                        </span>
                                        <Lock className="h-4 w-4 text-primary-400" />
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
            <div className="rounded-xl border border-primary-500/30 bg-primary-500/5 p-4">
                <div className="flex items-start gap-3">
                    <Shield className="mt-1 h-5 w-5 text-primary-400" />
                    <div>
                        <h4 className="font-semibold text-primary-300">DPDP 2026 Compliant Access</h4>
                        <p className="mt-1 text-sm text-gray-400">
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
    bold = false
}: {
    label: string
    value: number
    icon?: string
    bold?: boolean
}) {
    return (
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                {icon && <span>{icon}</span>}
                <span className={bold ? 'font-medium text-white' : 'text-gray-400'}>{label}</span>
            </div>
            <span className={bold ? 'text-lg font-bold' : 'font-medium'}>{value}</span>
        </div>
    )
}
