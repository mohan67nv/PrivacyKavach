'use client'

// "Upcoming Compliance" priority list. There's no compliance-deadline feed
// wired yet, so per the product decision this is a clearly-labeled stub: it
// shows the intended structure with an honest "not tracked yet" empty state
// instead of fabricated deadlines. Kept as a compact left-aligned row rather
// than a large centered placeholder -- this is a stub, not a focal card, and
// shouldn't claim more visual weight than the real cards around it.

import { CalendarClock } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { OverviewCard } from './OverviewCard'

export function UpcomingComplianceCard() {
    const { colors } = useTheme()

    return (
        <OverviewCard
            title="Upcoming Compliance"
            action={
                <span
                    style={{
                        fontSize: 9.5,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: 0.6,
                        color: colors.textMuted,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 999,
                        padding: '2px 8px',
                    }}
                >
                    Preview
                </span>
            }
        >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <span
                    style={{
                        width: 32,
                        height: 32,
                        borderRadius: 9,
                        backgroundColor: colors.surfaceAlt,
                        color: colors.textSecondary,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                    }}
                >
                    <CalendarClock className="h-4 w-4" aria-hidden />
                </span>
                <div>
                    <p style={{ fontSize: 13, fontWeight: 500, color: colors.textPrimary }}>No deadlines tracked yet</p>
                    <p style={{ fontSize: 11.5, color: colors.textMuted, lineHeight: 1.4, marginTop: 2 }}>
                        Consent renewals and DPDP filings will appear here once the scheduler is wired in a later sprint.
                    </p>
                </div>
            </div>
        </OverviewCard>
    )
}
