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

export function SuretyScoreCard({ score, trend = null, contributors }: SuretyScoreCardProps) {
    const { colors } = useTheme()

    return (
        <OverviewCard ariaLabel="Surety compliance score">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center' }}>
                {/* Gauge side */}
                <div style={{ flex: '1 1 220px', minWidth: 200, textAlign: 'center' }}>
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
                    <div style={{ position: 'relative', marginTop: 8 }}>
                        <SemiGauge value={score} />
                        <div style={{ marginTop: -28 }}>
                            <span style={{ fontSize: 40, fontWeight: 700, color: colors.textPrimary, letterSpacing: -1 }}>
                                {score}
                            </span>
                            <span style={{ fontSize: 16, fontWeight: 600, color: colors.textMuted }}>/100</span>
                        </div>
                        <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4 }}>
                            Portfolio average compliance
                        </p>
                    </div>
                </div>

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
