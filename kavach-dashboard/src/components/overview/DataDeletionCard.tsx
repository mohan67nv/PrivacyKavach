'use client'

// Consolidated "Data Deletion Status" card (the reference mistakenly shows it
// twice -- we render ONE). Maps to the real Erasure Requests module: a ring
// for resolution rate plus a short timeline of process states (not personal
// records), with a link into the full erasure queue.

import { useRouter } from 'next/navigation'
import { useTheme } from '@/lib/theme-context'
import { OverviewCard, CardLink } from './OverviewCard'
import { RingProgress } from './charts'
import type { TimelineEntry } from './types'

interface DataDeletionCardProps {
    open: number
    resolved: number
    timeline: TimelineEntry[]
    href: string
}

export function DataDeletionCard({ open, resolved, timeline, href }: DataDeletionCardProps) {
    const { colors } = useTheme()
    const router = useRouter()
    const total = open + resolved
    const pct = total === 0 ? 0 : Math.round((resolved / total) * 100)

    const toneColor = (tone: TimelineEntry['tone']) =>
        tone === 'warning' ? colors.warning : tone === 'muted' ? colors.textMuted : colors.accent

    return (
        <OverviewCard
            title="Data Deletion Status"
            action={<CardLink label="View requests" onClick={() => router.push(href)} />}
        >
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <RingProgress value={pct} size={76} stroke={8}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: colors.textPrimary }}>{pct}%</span>
                    <span style={{ fontSize: 8.5, color: colors.textMuted }}>resolved</span>
                </RingProgress>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 12, marginBottom: 4 }}>
                        <div>
                            <p style={{ fontSize: 16, fontWeight: 700, color: colors.warning }}>{open}</p>
                            <p style={{ fontSize: 11, color: colors.textSecondary }}>Open</p>
                        </div>
                        <div>
                            <p style={{ fontSize: 16, fontWeight: 700, color: colors.success }}>{resolved}</p>
                            <p style={{ fontSize: 11, color: colors.textSecondary }}>Resolved</p>
                        </div>
                    </div>
                    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {timeline.map((entry, i) => (
                            <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <span
                                    aria-hidden
                                    style={{
                                        width: 6,
                                        height: 6,
                                        borderRadius: 999,
                                        backgroundColor: toneColor(entry.tone),
                                        flexShrink: 0,
                                    }}
                                />
                                <span style={{ fontSize: 12, color: colors.textPrimary, flex: 1, minWidth: 0 }}>
                                    {entry.label}
                                </span>
                                <span style={{ fontSize: 11, color: colors.textMuted }}>{entry.when}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </OverviewCard>
    )
}
