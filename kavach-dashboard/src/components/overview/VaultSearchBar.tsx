'use client'

// Floating command bar pinned to the bottom of the Overview (the reference's
// bottom search field). In Surety this is the CA/admin entry point for
// searching vaulted CUSTOMER DOCUMENTS by document name, client phone number,
// or client ID -- distinct from the AI Copilot. Submitting routes into the
// Vault with the query; the vault view is where the actual (audit-logged)
// view/download of a document happens.

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, ShieldCheck } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export function VaultSearchBar({ vaultHref = '/dashboard/vault' }: { vaultHref?: string }) {
    const { colors, isDark } = useTheme()
    const router = useRouter()
    const [query, setQuery] = useState('')

    const submit = (e: React.FormEvent) => {
        e.preventDefault()
        const q = query.trim()
        router.push(q ? `${vaultHref}?q=${encodeURIComponent(q)}` : vaultHref)
    }

    return (
        <div
            style={{
                position: 'sticky',
                bottom: 16,
                display: 'flex',
                justifyContent: 'center',
                pointerEvents: 'none',
                marginTop: 8,
            }}
        >
            <form
                role="search"
                onSubmit={submit}
                style={{
                    pointerEvents: 'auto',
                    width: '100%',
                    maxWidth: 560,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 999,
                    padding: '8px 8px 8px 16px',
                    boxShadow: isDark
                        ? '0 8px 30px rgba(0,0,0,0.45)'
                        : '0 10px 34px -10px rgba(16,16,16,0.28)',
                }}
            >
                <Search className="h-4 w-4" style={{ color: colors.textMuted, flexShrink: 0 }} aria-hidden />
                <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search vaulted documents by name, phone number, or client ID…"
                    aria-label="Search vaulted customer documents"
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
                <span
                    title="Every document view and download is recorded in the audit ledger"
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 10,
                        color: colors.textMuted,
                        flexShrink: 0,
                    }}
                >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                    <span className="hidden sm:inline">Audited</span>
                </span>
                <button
                    type="submit"
                    style={{
                        border: 'none',
                        backgroundColor: colors.accent,
                        color: colors.accentContrast,
                        borderRadius: 999,
                        padding: '8px 16px',
                        fontSize: 12.5,
                        fontWeight: 600,
                        cursor: 'pointer',
                        flexShrink: 0,
                    }}
                    className="hover:opacity-90 transition-opacity focus-visible:ring-2"
                >
                    Search
                </button>
            </form>
        </div>
    )
}
