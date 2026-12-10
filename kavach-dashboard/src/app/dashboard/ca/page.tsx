'use client'

// CA Partner Overview -- redesigned around the "Meridian" reference layout.
// The client LIST that used to live here now lives on /dashboard/ca/clients
// (real data, search + filters); this page keeps the portfolio stats, the
// "Data Access as CA Partner" section, and adds the new card set. Portfolio
// aggregates below are still demo values (matching the prior page) until the
// aggregate query is wired -- see KNOWN_GAPS.

import {
    FileStack,
    FileCheck,
    Trash2,
    Link as LinkIcon,
    Users,
    ShieldCheck,
    Lock,
    Building2,
    TrendingUp,
    AlertTriangle,
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { useAuth } from '@/lib/auth/auth-context'
import { HeroGreeting } from '@/components/overview/HeroGreeting'
import { SuretyScoreCard } from '@/components/overview/SuretyScoreCard'
import { NeedsAttentionCard } from '@/components/overview/NeedsAttentionCard'
import { ClientChannelsCard } from '@/components/overview/ClientChannelsCard'
import { QuickActionsCard } from '@/components/overview/QuickActionsCard'
import { DataDeletionCard } from '@/components/overview/DataDeletionCard'
import { RecentActivityCard } from '@/components/overview/RecentActivityCard'
import { UpcomingComplianceCard } from '@/components/overview/UpcomingComplianceCard'
import { VaultSearchBar } from '@/components/overview/VaultSearchBar'
import { OverviewCard } from '@/components/overview/OverviewCard'

// Portfolio aggregates -- same demo figures the previous overview showed.
const STATS = {
    activeClients: 4,
    appClients: 2,
    webClients: 2,
    avgCompliance: 83,
    totalConsents: 450,
    totalVaulted: 524,
    totalPending: 44,
    clientsAwaitingPermission: 1,
    erasureOpen: 5,
    erasureResolved: 12,
}

export default function CADashboardPage() {
    const { colors } = useTheme()
    const { profile } = useAuth()
    const name = profile?.fullName || 'there'

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Unified Top Section & Card Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-2">
                <div className="lg:col-span-8">
                    <SuretyScoreCard
                        greetingName={name}
                        greetingSubtitle="Here's the DPDP compliance picture across your client portfolio."
                        greetingPrimaryLabel="Open Compliance Center"
                        greetingPrimaryHref="/dashboard/readiness"
                        score={STATS.avgCompliance}
                        contributors={[
                            { label: 'Active Clients', value: STATS.activeClients },
                            { label: 'Compliance', value: `${STATS.avgCompliance}%` },
                            { label: 'Pending', value: STATS.totalPending },
                            { label: 'Open Erasure', value: STATS.erasureOpen },
                            { label: 'Consents captured', value: STATS.totalConsents },
                            { label: 'Documents vaulted', value: STATS.totalVaulted },
                        ]}
                    />
                </div>

                <div className="lg:col-span-4">
                    <NeedsAttentionCard
                        items={[
                            {
                                icon: FileCheck,
                                label: 'Consents pending review',
                                count: STATS.totalPending,
                                tone: 'warning',
                                href: '/dashboard/consent',
                            },
                            {
                                icon: Trash2,
                                label: 'Open erasure requests',
                                count: STATS.erasureOpen,
                                tone: 'error',
                                href: '/dashboard/ca/erasure-requests',
                            },
                            {
                                icon: Users,
                                label: 'Clients awaiting permission',
                                count: STATS.clientsAwaitingPermission,
                                tone: 'accent',
                                href: '/dashboard/ca/clients',
                            },
                        ]}
                    />
                </div>

                <div className="lg:col-span-4">
                    <ClientChannelsCard
                        appClients={STATS.appClients}
                        webClients={STATS.webClients}
                        manageHref="/dashboard/ca/clients"
                    />
                </div>
                <div className="lg:col-span-4">
                    <QuickActionsCard
                        actions={[
                            { icon: FileStack, label: 'Vault', href: '/dashboard/vault' },
                            { icon: FileCheck, label: 'Consent', href: '/dashboard/consent' },
                            { icon: Trash2, label: 'Erasure', href: '/dashboard/ca/erasure-requests' },
                            { icon: LinkIcon, label: 'Upload Links', href: '/dashboard/ca/upload-links' },
                        ]}
                        addHref="/dashboard/ca/invite"
                    />
                </div>
                <div className="lg:col-span-4">
                    <DataDeletionCard
                        open={STATS.erasureOpen}
                        resolved={STATS.erasureResolved}
                        href="/dashboard/ca/erasure-requests"
                        timeline={[
                            { label: 'PII permanently removed', when: '3 min ago', tone: 'accent' },
                            { label: 'Data anonymized', when: '18 min ago', tone: 'accent' },
                            { label: 'Request received', when: '1 hr ago', tone: 'warning' },
                        ]}
                    />
                </div>

                <div className="lg:col-span-4">
                    <RecentActivityCard
                        viewAllHref="/dashboard/alerts"
                        items={[
                            {
                                icon: FileCheck,
                                title: 'Consent captured',
                                source: 'Web upload portal',
                                time: '20 min ago',
                                tone: 'accent',
                                href: '/dashboard/consent',
                            },
                            {
                                icon: FileStack,
                                title: 'Document vaulted',
                                source: 'Surety App',
                                time: '1 hr ago',
                                tone: 'info',
                                href: '/dashboard/vault',
                            },
                            {
                                icon: Trash2,
                                title: 'Erasure request resolved',
                                source: 'Erasure queue',
                                time: '3 hr ago',
                                tone: 'warning',
                                href: '/dashboard/ca/erasure-requests',
                            },
                            {
                                icon: Users,
                                title: 'New client onboarded',
                                source: 'Onboarding link',
                                time: 'Yesterday',
                                tone: 'accent',
                                href: '/dashboard/ca/clients',
                            },
                        ]}
                    />
                </div>                <div className="lg:col-span-4">
                    <UpcomingComplianceCard />
                </div>
                <div className="lg:col-span-8">
                    {/* Intentionally left blank, or can be filled with something else later. */}
                </div>

                {/* Kept as requested: the CA-Partner data-access section. */}
                <div className="lg:col-span-12">
                    <OverviewCard title="Your Data Access as CA Partner">
                        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                            <AccessCard colors={colors} title="PII Inventory" access="Read-only" description="View all vaulted documents" />
                            <AccessCard colors={colors} title="Consent Logs" access="Read-only" description="View consent history" />
                            <AccessCard colors={colors} title="Compliance Reports" access="Generate" description="Create ROPA reports" />
                            <AccessCard colors={colors} title="Erasure Requests" access="View & Approve" description="Review data deletion" />
                            <AccessCard colors={colors} title="Staff Members" access="No access" description="Client manages staff" locked />
                            <AccessCard colors={colors} title="Billing & Payments" access="No access" description="Client handles directly" locked />
                        </div>
                    </OverviewCard>
                </div>
            </div>

            {/* Vault document search -- CA/admin entry point (audit-logged view/download in the vault). */}
            <VaultSearchBar vaultHref="/dashboard/vault" />
        </div>
    )
}

function AccessCard({
    colors,
    title,
    access,
    description,
    locked = false,
}: {
    colors: any
    title: string
    access: string
    description: string
    locked?: boolean
}) {
    return (
        <div
            style={{
                backgroundColor: locked ? `${colors.error}0D` : `${colors.success}0D`,
                border: `1px solid ${locked ? `${colors.error}33` : `${colors.success}33`}`,
                borderRadius: 12,
                padding: 11,
            }}
        >
            <div className="flex items-center justify-between">
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 500, color: colors.textPrimary }}>
                    {locked ? (
                        <Lock className="h-3.5 w-3.5" style={{ color: colors.error }} aria-hidden />
                    ) : (
                        <ShieldCheck className="h-3.5 w-3.5" style={{ color: colors.success }} aria-hidden />
                    )}
                    {title}
                </span>
                <span style={{ fontSize: 11, fontWeight: 600, color: locked ? colors.error : colors.success }}>
                    {access}
                </span>
            </div>
            <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 6 }}>{description}</p>
        </div>
    )
}
