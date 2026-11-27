'use client'

// Repurposed from the reference's "Systems & Apps" tile grid. Instead of
// third-party app tiles (AWS/Azure/Slack), these are quick launches into the
// real Surety modules the CA uses most, plus primary Manage / Add actions.

import { useRouter } from 'next/navigation'
import { type LucideIcon } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { OverviewCard } from './OverviewCard'

export interface QuickAction {
    icon: LucideIcon
    label: string
    href: string
}

interface QuickActionsCardProps {
    actions: QuickAction[]
    manageHref: string
    addHref: string
}

export function QuickActionsCard({ actions, manageHref, addHref }: QuickActionsCardProps) {
    const { colors } = useTheme()
    const router = useRouter()

    return (
        <OverviewCard title="Quick Actions">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {actions.map((action) => {
                    const Icon = action.icon
                    return (
                        <button
                            key={action.label}
                            type="button"
                            onClick={() => router.push(action.href)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 10,
                                padding: '12px 12px',
                                borderRadius: 12,
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface,
                                cursor: 'pointer',
                                textAlign: 'left',
                            }}
                            className="hover:opacity-90 transition-opacity focus-visible:ring-2"
                        >
                            <Icon className="h-4 w-4" style={{ color: colors.accent, flexShrink: 0 }} aria-hidden />
                            <span style={{ fontSize: 12.5, fontWeight: 500, color: colors.textPrimary }}>{action.label}</span>
                        </button>
                    )
                })}
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                <button
                    type="button"
                    onClick={() => router.push(manageHref)}
                    style={{
                        flex: 1,
                        padding: '10px 12px',
                        borderRadius: 10,
                        border: `1px solid ${colors.border}`,
                        backgroundColor: colors.surface,
                        color: colors.textSecondary,
                        fontSize: 12.5,
                        fontWeight: 500,
                        cursor: 'pointer',
                    }}
                    className="hover:opacity-90 transition-opacity focus-visible:ring-2"
                >
                    Manage
                </button>
                <button
                    type="button"
                    onClick={() => router.push(addHref)}
                    style={{
                        flex: 1,
                        padding: '10px 12px',
                        borderRadius: 10,
                        border: 'none',
                        backgroundColor: colors.accent,
                        color: colors.accentContrast,
                        fontSize: 12.5,
                        fontWeight: 600,
                        cursor: 'pointer',
                    }}
                    className="hover:opacity-90 transition-opacity focus-visible:ring-2"
                >
                    Add Client
                </button>
            </div>
        </OverviewCard>
    )
}
