'use client'

// "AI Copilot" card -- a real entry point into the existing /dashboard/copilot
// experience (this card does NOT run its own chat). Suggested-question chips
// and the input both deep-link into the Copilot page, carrying the prompt as a
// query param so it can be prefilled there.

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Sparkles, ArrowUp } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { OverviewCard } from './OverviewCard'

const SUGGESTIONS = [
    'Which clients are below 70% compliance?',
    'Summarize this week’s consent activity',
]

export function AICopilotCard({ copilotHref }: { copilotHref: string }) {
    const { colors } = useTheme()
    const router = useRouter()
    const [prompt, setPrompt] = useState('')

    const goToCopilot = (q: string) => {
        const trimmed = q.trim()
        router.push(trimmed ? `${copilotHref}?q=${encodeURIComponent(trimmed)}` : copilotHref)
    }

    return (
        <OverviewCard
            title="AI Copilot"
            action={<Sparkles className="h-4 w-4" style={{ color: colors.accent }} aria-hidden />}
        >
            {/* Wrapped inline pills, not stacked full-width rows -- this is
                what made the card read as unnecessarily tall next to its
                (much shorter) Upcoming Compliance row-neighbor. */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                {SUGGESTIONS.map((s) => (
                    <button
                        key={s}
                        type="button"
                        onClick={() => goToCopilot(s)}
                        style={{
                            textAlign: 'left',
                            fontSize: 12,
                            color: colors.textSecondary,
                            backgroundColor: colors.surfaceAlt,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 999,
                            padding: '7px 13px',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                        }}
                        className="hover:opacity-90 transition-opacity focus-visible:ring-2"
                    >
                        {s}
                    </button>
                ))}
            </div>

            <form
                onSubmit={(e) => {
                    e.preventDefault()
                    goToCopilot(prompt)
                }}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 12,
                    padding: '6px 6px 6px 12px',
                    backgroundColor: colors.surface,
                }}
            >
                <input
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Ask Surety Copilot…"
                    aria-label="Ask Surety Copilot"
                    style={{
                        flex: 1,
                        minWidth: 0,
                        border: 'none',
                        outline: 'none',
                        background: 'transparent',
                        fontSize: 13,
                        color: colors.textPrimary,
                    }}
                />
                <button
                    type="submit"
                    aria-label="Open Copilot"
                    style={{
                        width: 30,
                        height: 30,
                        borderRadius: 8,
                        border: 'none',
                        backgroundColor: colors.accent,
                        color: colors.accentContrast,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        flexShrink: 0,
                    }}
                    className="hover:opacity-90 transition-opacity"
                >
                    <ArrowUp className="h-4 w-4" aria-hidden />
                </button>
            </form>
        </OverviewCard>
    )
}
