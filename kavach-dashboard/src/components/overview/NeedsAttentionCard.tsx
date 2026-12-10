'use client'

// "Needs Attention" -- the quick-glance / action-to-take card. Each row is a
// real, actionable item derived from portfolio counts (pending consents, open
// erasure requests, ...) that links straight to the relevant module.

import { useRouter } from 'next/navigation'
import { ChevronRight, type LucideIcon } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { OverviewCard } from './OverviewCard'

export interface AttentionItem {
    icon: LucideIcon
    label: string
    count: number
    tone: 'accent' | 'warning' | 'error'
    href: string
}

export function NeedsAttentionCard({ items, noWrapper = false }: { items: AttentionItem[], noWrapper?: boolean }) {
    const { colors } = useTheme()
    const router = useRouter()

    const toneColor = (tone: AttentionItem['tone']) =>
        tone === 'warning' ? colors.warning : tone === 'error' ? colors.error : colors.accent

    const content = (
        <>
            {items.length === 0 ? (
                <p style={{ fontSize: 13, color: colors.textSecondary }}>You&apos;re all caught up — nothing needs action.</p>
            ) : (
                <ul style={{ display: 'flex', flexDirection: 'column', listStyle: 'none', margin: 0, padding: 0 }}>
                    {items.map((item, i) => {
                        const Icon = item.icon
                        const color = toneColor(item.tone)
                        return (
                            <li key={item.label} style={{ borderTop: i > 0 && !noWrapper ? `1px solid ${colors.border}` : 'none', marginTop: noWrapper ? 8 : 0 }}>
                                <button
                                    type="button"
                                    onClick={() => router.push(item.href)}
                                    style={{
                                        width: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8,
                                        padding: noWrapper ? '8px' : '6px 4px',
                                        border: noWrapper ? `1px solid ${colors.border}` : 'none',
                                        borderRadius: 10,
                                        backgroundColor: noWrapper ? colors.surfaceAlt : 'transparent',
                                        cursor: 'pointer',
                                        textAlign: 'left',
                                    }}
                                    className="hover:opacity-80 transition-opacity focus-visible:ring-2"
                                >
                                    <span
                                        style={{
                                            width: 24,
                                            height: 24,
                                            borderRadius: 999,
                                            backgroundColor: `${color}1A`,
                                            color,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0,
                                        }}
                                    >
                                        <Icon className="h-3.5 w-3.5" aria-hidden />
                                    </span>
                                    <span style={{ flex: 1, minWidth: 0 }}>
                                        <span style={{ fontSize: 12.5, color: colors.textPrimary, fontWeight: 500 }}>
                                            {item.label}
                                        </span>
                                    </span>
                                    <span style={{ fontSize: 14, fontWeight: 700, color }}>{item.count}</span>
                                    <ChevronRight className="h-3.5 w-3.5" style={{ color: colors.textMuted }} aria-hidden />
                                </button>
                            </li>
                        )
                    })}
                </ul>
            )}
        </>
    )

    if (noWrapper) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, color: colors.textPrimary, marginBottom: 12, marginLeft: 4 }}>Needs Attention</h2>
                {content}
            </div>
        )
    }

    return (
        <OverviewCard title="Needs Attention">
            {content}
        </OverviewCard>
    )
}
