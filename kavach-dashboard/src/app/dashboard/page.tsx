import { Shield, FileStack, CheckCircle, AlertTriangle } from 'lucide-react'

export default function DashboardPage() {
    // TODO: Fetch real data
    const stats = {
        complianceScore: 85,
        vaultedDocs: 128,
        consentsCollected: 94,
        pendingConsents: 12,
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold">Dashboard</h1>
                <p className="mt-1 text-gray-400">
                    Overview of your DPDP compliance status
                </p>
            </div>

            {/* Compliance Score Card */}
            <div className="rounded-2xl bg-gradient-to-r from-primary-500/20 to-accent-500/20 p-6">
                <div className="flex items-center gap-6">
                    <div className="relative h-24 w-24">
                        <svg className="h-24 w-24 -rotate-90">
                            <circle
                                cx="48"
                                cy="48"
                                r="40"
                                fill="none"
                                stroke="rgba(255,255,255,0.1)"
                                strokeWidth="8"
                            />
                            <circle
                                cx="48"
                                cy="48"
                                r="40"
                                fill="none"
                                stroke="rgb(16 185 129)"
                                strokeWidth="8"
                                strokeDasharray={`${2 * Math.PI * 40 * (stats.complianceScore / 100)} ${2 * Math.PI * 40}`}
                                className="transition-all duration-500"
                            />
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-primary-400">
                            {stats.complianceScore}%
                        </span>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold">Compliance Score</h2>
                        <p className="text-gray-400">
                            Good! {stats.pendingConsents} items need attention
                        </p>
                        <button className="mt-3 rounded-lg bg-primary-500/20 px-4 py-2 text-sm font-medium text-primary-400 transition hover:bg-primary-500/30">
                            View Details →
                        </button>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    icon={<FileStack className="h-5 w-5" />}
                    iconBg="bg-primary-500/10"
                    iconColor="text-primary-400"
                    value={stats.vaultedDocs}
                    label="Documents Vaulted"
                />
                <StatCard
                    icon={<CheckCircle className="h-5 w-5" />}
                    iconBg="bg-emerald-500/10"
                    iconColor="text-emerald-400"
                    value={stats.consentsCollected}
                    label="Consents Collected"
                />
                <StatCard
                    icon={<AlertTriangle className="h-5 w-5" />}
                    iconBg="bg-amber-500/10"
                    iconColor="text-amber-400"
                    value={stats.pendingConsents}
                    label="Pending Consents"
                />
                <StatCard
                    icon={<Shield className="h-5 w-5" />}
                    iconBg="bg-indigo-500/10"
                    iconColor="text-indigo-400"
                    value="1"
                    label="Anomalies"
                />
            </div>

            {/* Recent Activity */}
            <div>
                <h2 className="mb-4 text-xl font-semibold">Recent Activity</h2>
                <div className="space-y-3">
                    <ActivityItem
                        icon="🔒"
                        title="Aadhaar Card vaulted"
                        subtitle="WhatsApp • 2 min ago"
                        status="Pending"
                        statusColor="amber"
                    />
                    <ActivityItem
                        icon="✅"
                        title="PAN Card consent received"
                        subtitle="Customer: +91 98***56789"
                        status="Granted"
                        statusColor="emerald"
                    />
                    <ActivityItem
                        icon="📄"
                        title="Bank Statement detected"
                        subtitle="Downloads • 15 min ago"
                        status="Processing"
                        statusColor="indigo"
                    />
                    <ActivityItem
                        icon="⚠️"
                        title="Screenshot attempt blocked"
                        subtitle="Security Event"
                        status="Resolved"
                        statusColor="gray"
                    />
                </div>
            </div>
        </div>
    )
}

function StatCard({
    icon,
    iconBg,
    iconColor,
    value,
    label,
}: {
    icon: React.ReactNode
    iconBg: string
    iconColor: string
    value: number | string
    label: string
}) {
    return (
        <div className="bento-card">
            <div className={`mb-4 inline-flex rounded-lg p-3 ${iconBg} ${iconColor}`}>
                {icon}
            </div>
            <p className="text-3xl font-bold">{value}</p>
            <p className="mt-1 text-sm text-gray-400">{label}</p>
        </div>
    )
}

function ActivityItem({
    icon,
    title,
    subtitle,
    status,
    statusColor,
}: {
    icon: string
    title: string
    subtitle: string
    status: string
    statusColor: string
}) {
    const colorClasses: Record<string, string> = {
        amber: 'bg-amber-500/10 text-amber-400',
        emerald: 'bg-emerald-500/10 text-emerald-400',
        indigo: 'bg-indigo-500/10 text-indigo-400',
        gray: 'bg-gray-500/10 text-gray-400',
    }

    return (
        <div className="flex items-center gap-4 rounded-xl border border-border bg-surface-light p-4">
            <span className="text-2xl">{icon}</span>
            <div className="flex-1">
                <p className="font-medium">{title}</p>
                <p className="text-sm text-gray-400">{subtitle}</p>
            </div>
            <span
                className={`rounded-lg px-3 py-1 text-xs font-medium ${colorClasses[statusColor]}`}
            >
                {status}
            </span>
        </div>
    )
}
