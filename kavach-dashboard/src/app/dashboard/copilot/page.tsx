'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { Loader2, Send, ChevronDown, ExternalLink, AlertTriangle } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { createClient } from '@/lib/supabase/client'

type Message = {
    id: string
    role: 'user' | 'assistant'
    content: string
    context?: any
    intent?: string
    cached?: boolean
    flagged?: boolean
    flagReasons?: string[]
}

const FLAG_REASON_LABELS: Record<string, string> = {
    sparse_context_confident_answer: 'Answered confidently despite having little or no real data to go on',
    context_fetch_failed_no_hedge: 'A data lookup failed while answering, but the answer did not acknowledge it',
}

function flagTooltip(reasons: string[] | undefined): string {
    if (!reasons || reasons.length === 0) {
        return 'This answer may not be fully grounded in your actual data. Verify before relying on it.'
    }
    return reasons.map((r) => FLAG_REASON_LABELS[r] ?? r).join('; ')
}

/**
 * A single traceable source behind part of an AI answer -- the rule,
 * request, obligation, or graph relationship that produced it. Replaces
 * the previous raw JSON dump of context_used with something a user can
 * actually read and, where a real destination page exists, follow.
 */
type Citation = {
    id: string
    label: string
    detail: string
    href?: string
}

function citationsFor(intent: string | undefined, context: any): Citation[] {
    if (!context) return []

    switch (intent) {
        case 'compliance_state':
            return (context.failing_rules ?? []).map((r: any) => ({
                id: r.rule_id,
                label: r.rule_code,
                detail: r.message || r.remediation || `Severity: ${r.severity ?? 'unknown'}`,
            }))

        case 'rights':
            return (context.pending_requests ?? []).map((r: any) => ({
                id: r.id,
                label: `${r.right_type} request`,
                detail: `Status: ${r.status}${r.due_at ? ` · Due ${new Date(r.due_at).toLocaleDateString()}` : ''}`,
                href: '/dashboard/rights',
            }))

        case 'guidance':
            return (context.obligations ?? []).map((o: any) => ({
                id: o.id,
                label: o.code,
                detail: o.title || o.description || '',
            }))

        case 'data_location':
            // graph-query's vendors_processing_pii case (the only one
            // copilot-query currently invokes) returns results as a plain
            // array of vendor name strings, not node/edge objects.
            return (context.graph_findings?.results ?? []).map((vendorName: string, i: number) => ({
                id: `${vendorName}-${i}`,
                label: vendorName,
                detail: 'Vendor processing personal data',
            }))

        default:
            return []
    }
}

function CitationList({ citations, colors }: { citations: Citation[]; colors: any }) {
    const [expanded, setExpanded] = useState(false)
    if (citations.length === 0) return null

    return (
        <div className="mt-3" style={{ borderTop: `1px solid ${colors.border}`, paddingTop: 8 }}>
            <button
                onClick={() => setExpanded(!expanded)}
                className="flex items-center gap-1 hover:opacity-80 transition-opacity"
                style={{ fontSize: 11, fontWeight: 600, color: colors.textSecondary }}
            >
                <ChevronDown className={`h-3 w-3 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                {citations.length} source{citations.length !== 1 ? 's' : ''}
            </button>
            {expanded && (
                <div className="mt-2 space-y-1.5">
                    {citations.map((c) => (
                        <div
                            key={c.id}
                            className="flex items-start justify-between gap-2"
                            style={{
                                backgroundColor: colors.surfaceAlt,
                                borderRadius: 6,
                                padding: '6px 8px',
                                fontSize: 11,
                            }}
                        >
                            <div>
                                <span style={{ fontWeight: 600, color: colors.textPrimary }}>{c.label}</span>
                                {c.detail && <span style={{ color: colors.textMuted }}> — {c.detail}</span>}
                            </div>
                            {c.href && (
                                <Link href={c.href} style={{ color: colors.accent, flexShrink: 0 }} className="hover:underline flex items-center gap-1">
                                    View <ExternalLink className="h-3 w-3" />
                                </Link>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default function CopilotPage() {
    const { colors } = useTheme()
    const supabase = createClient()
    const [question, setQuestion] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            role: 'assistant',
            content: 'Hello! I am your AI Copilot. Ask me questions about your compliance posture, such as:\n- What is my compliance score?\n- Which vendors process personal data?\n- Are there any pending erasure requests?',
        },
    ])
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const handleAsk = async (e: React.FormEvent) => {
        e.preventDefault()
        const userQuestion = question.trim()
        if (!userQuestion || loading) return

        setMessages((prev) => [...prev, { id: Date.now().toString(), role: 'user', content: userQuestion }])
        setQuestion('')
        setError('')
        setLoading(true)

        try {
            const { data, error: fnError } = await supabase.functions.invoke('copilot-query', {
                body: { question: userQuestion },
            })
            if (fnError) throw fnError
            if (data?.error) throw new Error(data.error)

            setMessages((prev) => [...prev, {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: data.answer,
                context: data.context_used,
                intent: data.intent,
                cached: data.cached,
                flagged: data.flagged,
                flagReasons: data.flag_reasons,
            }])
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to get a response. Please try again.'
            setError(message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex flex-col" style={{ height: 'calc(100vh - 8rem)' }}>
            <div className="mb-4">
                <h1 style={{ fontSize: 22, fontWeight: 700, color: colors.textPrimary }}>AI Copilot</h1>
                <p style={{ fontSize: 13, color: colors.textSecondary }}>
                    Grounded exclusively in your deterministic rules and knowledge graph. Every answer cites its source.
                </p>
            </div>

            <div
                className="flex-1 flex flex-col overflow-hidden"
                style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 12 }}
            >
                <div className="flex-1 overflow-y-auto p-4">
                    <div className="space-y-4">
                        {messages.map((msg) => {
                            const citations = citationsFor(msg.intent, msg.context)
                            return (
                                <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                    <div
                                        className="max-w-[80%] rounded-xl p-4"
                                        style={{
                                            backgroundColor: msg.role === 'user' ? colors.accent : colors.surfaceAlt,
                                            color: msg.role === 'user' ? colors.accentContrast : colors.textPrimary,
                                        }}
                                    >
                                        {msg.role === 'assistant' && msg.intent && (
                                            <div
                                                className="uppercase flex items-center gap-1.5"
                                                style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.5, color: colors.textMuted, marginBottom: 6 }}
                                            >
                                                {msg.intent.replace('_', ' ')}{msg.cached ? ' · cached' : ''}
                                                {msg.flagged && (
                                                    <span
                                                        className="inline-flex items-center gap-1 normal-case"
                                                        style={{ color: colors.warning, fontWeight: 600 }}
                                                        title={flagTooltip(msg.flagReasons)}
                                                    >
                                                        <AlertTriangle className="h-3 w-3" />
                                                        Unverified
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                        <div style={{ fontSize: 13, whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                                            {msg.content}
                                        </div>
                                        {msg.role === 'assistant' && <CitationList citations={citations} colors={colors} />}
                                    </div>
                                </div>
                            )
                        })}
                        {error && (
                            <p style={{ fontSize: 12, color: colors.error }}>{error}</p>
                        )}
                        <div ref={scrollRef} />
                    </div>
                </div>

                <form
                    onSubmit={handleAsk}
                    className="flex gap-2 p-4"
                    style={{ borderTop: `1px solid ${colors.border}` }}
                >
                    <input
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="Ask a compliance question..."
                        disabled={loading}
                        className="flex-1"
                        style={{
                            backgroundColor: colors.surfaceAlt,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 8,
                            padding: '10px 12px',
                            fontSize: 13,
                            color: colors.textPrimary,
                        }}
                    />
                    <button
                        type="submit"
                        disabled={loading || !question.trim()}
                        style={{
                            backgroundColor: colors.accent,
                            color: colors.accentContrast,
                            borderRadius: 8,
                            padding: '10px 16px',
                        }}
                        className="hover:opacity-90 transition-opacity disabled:opacity-50"
                    >
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </button>
                </form>
            </div>
        </div>
    )
}
