'use client'

// Repurposed from the reference's "Systems & Apps" tile grid. Instead of
// third-party app tiles (AWS/Azure/Slack), these are quick launches into the
// real Surety modules the CA uses most. "Manage" already lives on Client
// Channels' header and "Add Client" on the Hero/Clients page, so this card
// doesn't duplicate them as a bottom button row -- that extra row was both
// an unexplained accent-colored "Add Client" button (nothing else in this
// card justified giving it primary-CTA treatment) and what made this card
// taller than its Client Channels / Data Deletion Status row-neighbors.
// "Add Client" stays reachable here as a plain header link, same weight as
// every other card's header action.

import { useRouter } from 'next/navigation'
import { type LucideIcon } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { OverviewCard, CardLink } from './OverviewCard'

export interface QuickAction {
    icon: LucideIcon
    label: string
    href: string
}

interface QuickActionsCardProps {
    actions: QuickAction[]
    addHref: string
}

export function QuickActionsCard({ actions, addHref }: QuickActionsCardProps) {
    const { colors } = useTheme()
    const router = useRouter()

    return (
        <OverviewCard title="Quick Actions" action={<CardLink label="Add Client" onClick={() => router.push(addHref)} />}>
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
        </OverviewCard>
    )
}
