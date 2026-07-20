'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useTheme } from '@/lib/theme-context'

interface RuleResult {
    rule_id: string
    rule_code: string
    passed: boolean
    severity: string
    affected_count?: number
    message?: string
    remediation?: string
}

interface ScoreBreakdownResponse {
    score: number
    breakdown: { rules_passed: number; rules_failed: number; total_rules: number }
    recommendations: string[]
    rules: RuleResult[]
    status: string
    trend: string
    error?: string
}

const SEVERITY_COLOR: Record<string, string> = {
    critical: '#f87171',
    high: '#fb923c',
    medium: '#fbbf24',
    low: '#a1a1a1',
}

/**
 * Expandable "why" panel under the live trigger-based compliance score
 * (tenants.compliance_score, recalculated on consent/anomaly events).
 * Sourced from the rules-engine (compute-compliance-score /
 * evaluate-rules), which existed as real, correct code but had no
 * caller anywhere in this dashboard before this component -- the two
 * scores are different metrics (consent-rate-minus-anomaly-penalty vs.
 * rule pass-percentage) and will not numerically match; this panel is
 * deliberately framed as "why" detail, not a replacement number.
 *
 * tenantId supports both a tenant viewing their own breakdown and a CA
 * viewing a client's (compute-compliance-score authorizes the latter
 * via an active ca_partnerships row -- a 403 here means no such
 * partnership exists).
 */
export function ComplianceScoreBreakdown({ tenantId }: { tenantId: string }) {
    const { colors } = useTheme()
    const [expanded, setExpanded] = useState(false)
    const [loading, setLoading] = useState(false)
    const [data, setData] = useState<ScoreBreakdownResponse | null>(null)
    const [error, setError] = useState<string | null>(null)

    const toggle = async () => {
        const next = !expanded
        setExpanded(next)
        if (next && !data && !loading) {
            setLoading(true)
            setError(null)
            const supabase = createClient()
            const { data: result, error: fnError } = await supabase.functions.invoke('compute-compliance-score', {
                body: { tenant_id: tenantId },
            })
            if (fnError || result?.error) {
                setError(result?.error || fnError?.message || 'Failed to load breakdown')
            } else {
                setData(result as ScoreBreakdownResponse)
            }
            setLoading(false)
        }
    }

    return (
        <div style={{ marginTop: 12 }}>
            <button
                onClick={toggle}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 12,
                    fontWeight: 500,
                    color: colors.accent,
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0,
                }}
            >
                Why this score?
                {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>

            {expanded && (
                <div
                    style={{
                        marginTop: 10,
                        padding: 14,
                        borderRadius: 8,
                        border: `1px solid ${colors.border}`,
                        backgroundColor: colors.bg,
                    }}
                >
                    {loading && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: colors.textSecondary, fontSize: 13 }}>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Evaluating DPDP rules...
                        </div>
                    )}

                    {!loading && error && (
                        <p style={{ color: colors.error, fontSize: 13 }}>{error}</p>
                    )}

                    {!loading && !error && data && (
                        <>
                            <p style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 10 }}>
                                {data.breakdown.rules_passed} of {data.breakdown.total_rules} DPDP rules passing
                                {data.trend ? ` -- ${data.trend.toLowerCase()}` : ''}.
                            </p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {data.rules.map((rule) => (
                                    <div key={rule.rule_id} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                                        {rule.passed ? (
                                            <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: colors.success, marginTop: 1 }} />
                                        ) : (
                                            <XCircle className="h-4 w-4 shrink-0" style={{ color: SEVERITY_COLOR[rule.severity] ?? colors.error, marginTop: 1 }} />
                                        )}
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <span style={{ fontSize: 12, fontWeight: 600, color: colors.textPrimary }}>{rule.rule_code}</span>
                                                {!rule.passed && (
                                                    <span
                                                        style={{
                                                            fontSize: 10,
                                                            fontWeight: 600,
                                                            textTransform: 'uppercase',
                                                            color: SEVERITY_COLOR[rule.severity] ?? colors.error,
                                                            border: `1px solid ${SEVERITY_COLOR[rule.severity] ?? colors.error}`,
                                                            borderRadius: 4,
                                                            padding: '1px 5px',
                                                        }}
                                                    >
                                                        {rule.severity}
                                                    </span>
                                                )}
                                            </div>
                                            {!rule.passed && rule.message && (
                                                <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>{rule.message}</p>
                                            )}
                                            {!rule.passed && rule.remediation && (
                                                <p style={{ fontSize: 11, color: colors.textMuted, marginTop: 2 }}>Fix: {rule.remediation}</p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    )
}
