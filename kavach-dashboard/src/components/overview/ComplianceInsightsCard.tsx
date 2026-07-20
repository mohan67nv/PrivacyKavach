'use client'

// "Compliance Insights" -- the reference's "Privacy Insights" dense stat grid,
// repurposed to real Surety portfolio metrics (consents, vaulted docs,
// pending, clients) instead of the B2C personal-PII counts. A couple of cells
// carry an inline progress bar where a ratio is meaningful.

import { useTheme } from '@/lib/theme-context'
import { OverviewCard } from './OverviewCard'

interface InsightCell {
    value: string | number
    label: string
    /** Optional 0-100 ratio -> renders an inline progress bar. */
    ratio?: number
    tone?: 'accent' | 'warning' | 'default'
}

export function ComplianceInsightsCard({ cells }: { cells: InsightCell[] }) {
    const { colors } = useTheme()

    const toneColor = (tone?: string) =>
        tone === 'warning' ? colors.warning : tone === 'accent' ? colors.accent : colors.textPrimary

    return (
        <OverviewCard title="Compliance Insights">
            {/* auto-fit rather than a fixed column count: fits 3-per-row when
                this card has room (its usual placement, next to Recent
                Activity) without leaving cells sparse, but still degrades
                gracefully to 2-per-row in a narrower placement. */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 16 }}>
                {cells.map((cell) => (
                    <div key={cell.label}>
                        <p style={{ fontSize: 26, fontWeight: 700, color: toneColor(cell.tone), lineHeight: 1.1 }}>
                            {cell.value}
                        </p>
                        <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>{cell.label}</p>
                        {typeof cell.ratio === 'number' && (
                            <div
                                role="progressbar"
                                aria-valuenow={Math.round(cell.ratio)}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-label={`${cell.label}: ${Math.round(cell.ratio)}%`}
                                style={{
                                    marginTop: 8,
                                    height: 5,
                                    borderRadius: 999,
                                    backgroundColor: colors.surfaceAlt,
                                    overflow: 'hidden',
                                }}
                            >
                                <div
                                    style={{
                                        width: `${Math.max(0, Math.min(100, cell.ratio))}%`,
                                        height: '100%',
                                        borderRadius: 999,
                                        backgroundColor: toneColor(cell.tone === 'default' ? 'accent' : cell.tone),
                                    }}
                                />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </OverviewCard>
    )
}
