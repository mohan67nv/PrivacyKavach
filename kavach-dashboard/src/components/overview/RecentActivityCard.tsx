'use client'

// "Recent Activity" row list: icon + title + source + timestamp + chevron.
// Rendered as a proper list. When there's no activity feed wired yet, it
// shows a clear empty state rather than fabricated rows.

import { useRouter } from 'next/navigation'
import { ChevronRight, type LucideIcon } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { OverviewCard, CardLink } from './OverviewCard'

export interface ActivityItem {
    icon: LucideIcon
    title: string
    source: string
    time: string
    tone: 'accent' | 'warning' | 'info' | 'muted'
    href?: string
}

export function RecentActivityCard({ items, viewAllHref }: { items: ActivityItem[]; viewAllHref?: string }) {
    const { colors } = useTheme()
    const router = useRouter()

    const toneColor = (tone: ActivityItem['tone']) => {
        switch (tone) {
            case 'warning':
                return colors.warning
            case 'info':
                return colors.info
            case 'muted':
                return colors.textMuted
            default:
                return colors.accent
        }
    }

    return (
        <OverviewCard
            title="Recent Activity"
            action={viewAllHref ? <CardLink label="View all" onClick={() => router.push(viewAllHref)} /> : undefined}
        >
            {items.length === 0 ? (
                <p style={{ fontSize: 13, color: colors.textSecondary }}>No recent activity to show yet.</p>
            ) : (
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column' }}>
                    {items.map((item, i) => {
                        const Icon = item.icon
                        const color = toneColor(item.tone)
                        const clickable = Boolean(item.href)
                        return (
                            <li
                                key={i}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 12,
                                    padding: '9px 4px',
                                    borderTop: i > 0 ? `1px solid ${colors.border}` : 'none',
                                    cursor: clickable ? 'pointer' : 'default',
                                }}
                                onClick={clickable ? () => router.push(item.href!) : undefined}
                            >
                                <span
                                    style={{
                                        width: 28,
                                        height: 28,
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
                                {/* Title/source/time run on one left-aligned line rather than
                                    anchoring title-left + time-right -- that space-between
                                    pattern is what left a wide empty gap down the middle of
                                    each row once this card sits at its (now narrower) width. */}
                                <span style={{ flex: 1, minWidth: 0, fontSize: 12.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    <span style={{ fontWeight: 500, color: colors.textPrimary }}>{item.title}</span>
                                    <span style={{ color: colors.textMuted }}> · {item.source} · {item.time}</span>
                                </span>
                                {clickable && <ChevronRight className="h-3.5 w-3.5" style={{ color: colors.textMuted, flexShrink: 0 }} aria-hidden />}
                            </li>
                        )
                    })}
                </ul>
            )}
        </OverviewCard>
    )
}
