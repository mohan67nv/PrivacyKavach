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

const GAUGE_SIZE = 232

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
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 28, alignItems: 'center' }}>
                {/* Gauge side -- fixed-width column, centered as a unit so the
                    arc and the overlaid number never drift apart regardless
                    of how wide the surrounding flex item is. */}
                <div style={{ flex: '0 0 auto', width: GAUGE_SIZE, margin: '0 auto' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, justifyContent: 'center' }}>
                        <span style={{ fontSize: 15, fontWeight: 600, color: colors.textPrimary }}>Surety Score</span>
                        {trend !== null && (
                            <span
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 3,
                                    fontSize: 12,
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

                    <div style={{ position: 'relative', marginTop: 14 }}>
                        <SemiGauge value={score} size={GAUGE_SIZE} tone={tier.color} />
                        <div
                            style={{
                                position: 'absolute',
                                inset: 0,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 2,
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
                                <span style={{ fontSize: 42, fontWeight: 800, color: colors.textPrimary, letterSpacing: -1.2 }}>
                                    {score}
                                </span>
                                <span style={{ fontSize: 15, fontWeight: 600, color: colors.textMuted }}>/100</span>
                            </div>
                            <span
                                style={{
                                    fontSize: 11,
                                    fontWeight: 700,
                                    color: tier.color,
                                    backgroundColor: `${tier.color}17`,
                                    borderRadius: 999,
                                    padding: '2px 9px',
                                    letterSpacing: 0.2,
                                }}
                            >
                                {tier.label}
                            </span>
                        </div>
                    </div>
                    <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 6, textAlign: 'center' }}>
                        Portfolio average compliance
                    </p>
                </div>

                {/* Divider between gauge and contributors on wide screens. */}
                <div
                    aria-hidden
                    style={{ width: 1, alignSelf: 'stretch', backgroundColor: colors.border, minHeight: 120 }}
                    className="hidden md:block"
                />

                {/* Contributors side (real data in place of a fabricated trend line) */}
                <div style={{ flex: '1 1 240px', minWidth: 220 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        {contributors.map((c) => (
                            <div
                                key={c.label}
                                style={{
                                    backgroundColor: colors.surfaceAlt,
                                    borderRadius: 12,
                                    padding: '12px 14px',
                                }}
                            >
                                <p style={{ fontSize: 22, fontWeight: 700, color: colors.textPrimary }}>{c.value}</p>
                                <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 2 }}>{c.label}</p>
                            </div>
                        ))}
                    </div>
                    <p style={{ fontSize: 11, color: colors.textMuted, marginTop: 12, lineHeight: 1.5 }}>
                        30-day trend charting begins once enough score history is recorded.
                    </p>
                </div>
            </div>
        </OverviewCard>
    )
}
