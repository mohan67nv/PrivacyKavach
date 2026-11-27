'use client'

// "Upcoming Compliance" priority list. There's no compliance-deadline feed
// wired yet, so per the product decision this is a clearly-labeled stub: it
// shows the intended structure with an honest "not tracked yet" empty state
// instead of fabricated deadlines.

import { CalendarClock } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { OverviewCard } from './OverviewCard'

export function UpcomingComplianceCard() {
    const { colors } = useTheme()

    return (
        <OverviewCard title="Upcoming Compliance">
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    padding: '18px 8px',
                    gap: 10,
                }}
            >
                <span
                    style={{
                        width: 40,
                        height: 40,
                        borderRadius: 11,
                        backgroundColor: colors.surfaceAlt,
                        color: colors.textSecondary,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <CalendarClock className="h-5 w-5" aria-hidden />
                </span>
                <p style={{ fontSize: 13, fontWeight: 500, color: colors.textPrimary }}>No deadlines tracked yet</p>
                <p style={{ fontSize: 12, color: colors.textMuted, lineHeight: 1.5, maxWidth: 240 }}>
                    Compliance deadline tracking (consent renewals, DPDP filings) will appear here once the scheduler is
                    wired in a later sprint.
                </p>
                <span
                    style={{
                        fontSize: 10,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: 0.6,
                        color: colors.textMuted,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 999,
                        padding: '3px 10px',
                    }}
                >
                    Preview
                </span>
            </div>
        </OverviewCard>
    )
}
