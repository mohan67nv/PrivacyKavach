'use client'

// Wide "Surety Score" card: the semicircle gauge shows the real
// portfolio-average compliance score. The reference pairs the gauge with a
// 30-day trend line, but Surety has no compliance time-series yet -- rather
// than fabricate a trend, the right side shows real contributing metrics and
// a clearly-labeled note that trend history is not tracked yet.

import { TrendingUp } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { OverviewCard } from './OverviewCard'
import { SemiGauge } from './charts'

interface SuretyScoreCardProps {
    score: number
    /** Real trailing-period change in points, or null when unknown (default). */
    trend?: number | null
    contributors: { label: string; value: string | number }[]
}

// Kept modest on purpose: a big gauge was what forced this card (and its
// row-neighbor Needs Attention, which now matches its height) to be much
// taller than everything else on the page.
const GAUGE_SIZE = 168

function scoreTier(score: number, colors: { success: string; accent: string; warning: string; error: string }) {
    if (score >= 90) return { label: 'Excellent', color: colors.success }
    if (score >= 75) return { label: 'Good', color: colors.accent }
    if (score >= 60) return { label: 'Fair', color: colors.warning }
    return { label: 'Needs Attention', color: colors.error }
}

export function SuretyScoreCard({ score, trend = null, contributors }: SuretyScoreCardProps) {
    const { colors } = useTheme()
    const tier = scoreTier(score, colors)

    return (
        <OverviewCard ariaLabel="Surety compliance score">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center' }}>
                {/* Gauge side -- fixed-width column, centered as a unit so the
                    arc and the overlaid number never drift apart regardless
                    of how wide the surrounding flex item is. */}
                <div style={{ flex: '0 0 auto', width: GAUGE_SIZE, margin: '0 auto' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, justifyContent: 'center' }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: colors.textPrimary }}>Surety Score</span>
                        {trend !== null && (
                            <span
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 3,
                                    fontSize: 11,
                                    fontWeight: 600,
                                    color: trend >= 0 ? colors.success : colors.error,
                                }}
                            >
                                <TrendingUp className="h-3 w-3" aria-hidden />
                                {trend >= 0 ? '+' : ''}
                                {trend}%
                            </span>
                        )}
                    </div>

                    <div style={{ position: 'relative', marginTop: 8 }}>
                        <SemiGauge value={score} size={GAUGE_SIZE} tone={tier.color} />
                        <div
                            style={{
                                position: 'absolute',
                                inset: 0,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 1,
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 2 }}>
                                <span style={{ fontSize: 30, fontWeight: 800, color: colors.textPrimary, letterSpacing: -1 }}>
                                    {score}
                                </span>
                                <span style={{ fontSize: 12, fontWeight: 600, color: colors.textMuted }}>/100</span>
                            </div>
                            <span
                                style={{
                                    fontSize: 10,
                                    fontWeight: 700,
                                    color: tier.color,
                                    backgroundColor: `${tier.color}17`,
                                    borderRadius: 999,
                                    padding: '1px 8px',
                                    letterSpacing: 0.2,
                                }}
                            >
                                {tier.label}
                            </span>
                        </div>
                    </div>
                    <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 4, textAlign: 'center' }}>
                        Portfolio average compliance
                    </p>
                </div>

                {/* Divider between gauge and contributors on wide screens. */}
                <div
                    aria-hidden
                    style={{ width: 1, alignSelf: 'stretch', backgroundColor: colors.border, minHeight: 90 }}
                    className="hidden md:block"
                />

                {/* Contributors side (real data in place of a fabricated trend line) */}
                <div style={{ flex: '1 1 240px', minWidth: 220 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${contributors.length}, 1fr)`, gap: 10 }}>
                        {contributors.map((c) => (
                            <div
                                key={c.label}
                                style={{
                                    backgroundColor: colors.surfaceAlt,
                                    borderRadius: 10,
                                    padding: '10px 12px',
                                }}
                            >
                                <p style={{ fontSize: 19, fontWeight: 700, color: colors.textPrimary }}>{c.value}</p>
                                <p style={{ fontSize: 10.5, color: colors.textSecondary, marginTop: 1 }}>{c.label}</p>
                            </div>
                        ))}
                    </div>
                    <p style={{ fontSize: 10.5, color: colors.textMuted, marginTop: 8, lineHeight: 1.4 }}>
                        30-day trend charting begins once enough score history is recorded.
                    </p>
                </div>
            </div>
        </OverviewCard>
    )
}
