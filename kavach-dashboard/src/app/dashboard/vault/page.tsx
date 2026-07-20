'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import {
    Search, Download, Filter, ArrowUpDown,
    Clock, CheckCircle, XCircle, AlertTriangle,
    Send, RefreshCw, User
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { createClient } from '@/lib/supabase/client'
import { usePresence, type PresenceUser } from '@/lib/supabase/usePresence'
import { PresenceIndicator } from '@/components/PresenceIndicator'

/**
 * KAVACH VAULT PAGE - Enterprise Theme 2 Style (Table Layout)
 * With full theme support
 */

interface VaultDocument {
    id: string
    type: string
    maskedId: string
    phone: string | null
    status: 'pending' | 'granted' | 'denied' | 'expired' | 'revoked'
    source: string
    date: string
}

function maskHash(hash: string): string {
    if (!hash) return ''
    return `${hash.slice(0, 6)}…${hash.slice(-4)}`
}

function maskPhone(phone: string | null): string {
    if (!phone) return 'Unknown'
    const digits = phone.replace(/\D/g, '')
    if (digits.length < 4) return phone
    return `${'X'.repeat(digits.length - 4)}${digits.slice(-4)}`
}

export default function VaultPage() {
    const { colors } = useTheme()
    const [selectedDocs, setSelectedDocs] = useState<string[]>([])
    const [activeTab, setActiveTab] = useState('all')
    const [notifying, setNotifying] = useState<string | null>(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [loading, setLoading] = useState(true)
    const [documents, setDocuments] = useState<VaultDocument[]>([])
    const [tenantId, setTenantId] = useState<string | null>(null)

    // Real-time presence: who else is currently viewing this tenant's
    // vault (e.g. a CA and their client's staff looking at the same
    // vault at once).
    const [presenceUser, setPresenceUser] = useState<PresenceUser | null>(null)
    const [presenceChannel, setPresenceChannel] = useState<string | null>(null)

    // Seed the search box from a ?q= deep link -- the Overview's vault search
    // bar routes here as /dashboard/vault?q=<phone|client id|doc name>. Read
    // from window.location to avoid the useSearchParams() Suspense boundary.
    useEffect(() => {
        const q = new URLSearchParams(window.location.search).get('q')
        if (q) setSearchQuery(q)
    }, [])

    const fetchDocuments = useCallback(async (tenant_id: string) => {
        const supabase = createClient()
        const { data, error } = await supabase
            .from('pii_inventory')
            .select('id, document_type, file_hash_sha256, data_principal_phone, consent_status, file_source, created_at')
            .eq('tenant_id', tenant_id)
            .is('deleted_at', null)
            .order('created_at', { ascending: false })
            .limit(500)

        if (error) {
            console.error('Failed to fetch vault documents:', error)
            setLoading(false)
            return
        }

        setDocuments(
            (data || []).map((row: any) => ({
                id: row.id,
                type: row.document_type,
                maskedId: maskHash(row.file_hash_sha256),
                phone: row.data_principal_phone,
                status: row.consent_status,
                source: row.file_source,
                date: new Date(row.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }),
            }))
        )
        setLoading(false)
    }, [])

    useEffect(() => {
        const supabase = createClient()
        supabase.auth.getUser().then(async ({ data: userData }) => {
            const user = userData?.user
            if (!user) {
                setLoading(false)
                return
            }

            const { data: profile } = await supabase
                .from('profiles')
                .select('tenant_id, full_name')
                .eq('id', user.id)
                .single()

            if (!profile?.tenant_id) {
                setLoading(false)
                return
            }

            setTenantId(profile.tenant_id)
            setPresenceUser({
                id: user.id,
                name: profile.full_name || user.email || 'Team member',
                onlineAt: new Date().toISOString(),
            })
            setPresenceChannel(`vault-presence:${profile.tenant_id}`)
            fetchDocuments(profile.tenant_id)
        })
    }, [fetchDocuments])

    const presentUsers = usePresence(presenceChannel, presenceUser)

    // Tab counts, computed from the real fetched set (not hardcoded).
    const tabs = [
        { id: 'all', label: 'All', count: documents.length },
        { id: 'pending', label: 'Pending', count: documents.filter(d => d.status === 'pending').length },
        { id: 'granted', label: 'Consented', count: documents.filter(d => d.status === 'granted').length },
        { id: 'action', label: 'Action Required', count: documents.filter(d => d.status === 'denied' || d.status === 'revoked' || d.status === 'expired').length },
    ]

    const getStatusConfig = (status: VaultDocument['status']) => {
        switch (status) {
            case 'granted': return { color: colors.success, bg: `${colors.success}15`, icon: CheckCircle, action: '' }
            case 'pending': return { color: colors.warning, bg: `${colors.warning}15`, icon: Clock, action: 'Send Reminder' }
            case 'denied': return { color: colors.error, bg: `${colors.error}15`, icon: XCircle, action: 'Request Re-consent' }
            case 'expired': return { color: colors.warning, bg: `${colors.warning}15`, icon: Clock, action: 'Send Reminder' }
            case 'revoked': return { color: '#f97316', bg: 'rgba(249,115,22,0.15)', icon: AlertTriangle, action: '' }
            default: return { color: colors.textMuted, bg: colors.surfaceAlt, icon: Clock, action: '' }
        }
    }

    const toggleSelect = (id: string) => {
        setSelectedDocs(prev => prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id])
    }

    const toggleSelectAll = () => {
        setSelectedDocs(prev => prev.length === documents.length ? [] : documents.map(d => d.id))
    }

    // Sends a real consent reminder via trigger-consent-bot (the same
    // function used elsewhere for consent collection) -- this used to be
    // a fake 1.5s setTimeout with no real effect.
    const handleNotify = async (docId: string) => {
        if (!tenantId) return
        setNotifying(docId)
        try {
            const supabase = createClient()
            const { error } = await supabase.functions.invoke('trigger-consent-bot', {
                body: { pii_inventory_id: docId, tenant_id: tenantId },
            })
            if (error) console.error('Failed to send reminder:', error)
        } finally {
            setNotifying(null)
        }
    }

    // Filter documents based on active tab
    const filteredDocs = documents.filter(doc => {
        const matchesTab = activeTab === 'all' ||
            (activeTab === 'pending' && doc.status === 'pending') ||
            (activeTab === 'granted' && doc.status === 'granted') ||
            (activeTab === 'action' && (doc.status === 'denied' || doc.status === 'revoked' || doc.status === 'expired'))
        const matchesSearch = !searchQuery ||
            doc.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (doc.phone || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            doc.maskedId.toLowerCase().includes(searchQuery.toLowerCase())
        return matchesTab && matchesSearch
    })

    return (
        <div className="space-y-4">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 style={{ fontSize: 18, fontWeight: 500, color: colors.textPrimary }}>
                        Document Vault
                    </h1>
                    <p style={{ fontSize: 12, color: colors.textMuted, marginTop: 2 }}>
                        Encrypted PII storage with consent tracking
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <PresenceIndicator users={presentUsers} />
                    <button
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '6px 10px',
                            borderRadius: 6,
                            border: `1px solid ${colors.border}`,
                            backgroundColor: colors.surface,
                            fontSize: 12,
                            color: colors.textSecondary,
                        }}
                        className="hover:opacity-80 transition-opacity"
                    >
                        <Download className="w-3.5 h-3.5" />
                        Export
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div style={{ borderBottom: `1px solid ${colors.border}` }} className="flex items-center gap-1">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        style={{
                            padding: '8px 12px',
                            fontSize: 12,
                            fontWeight: 500,
                            borderBottom: activeTab === tab.id ? `2px solid ${colors.accent}` : '2px solid transparent',
                            marginBottom: -1,
                            color: activeTab === tab.id ? colors.textPrimary : colors.textMuted,
                            transition: 'all 0.15s',
                        }}
                    >
                        {tab.label}
                        <span
                            style={{
                                marginLeft: 6,
                                padding: '2px 6px',
                                borderRadius: 4,
                                fontSize: 10,
                                backgroundColor: activeTab === tab.id ? `${colors.accent}15` : colors.surfaceAlt,
                                color: activeTab === tab.id ? colors.accent : colors.textMuted,
                            }}
                        >
                            {tab.count}
                        </span>
                    </button>
                ))}
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2">
                <div className="relative flex-1 max-w-xs">
                    <Search
                        style={{ color: colors.textMuted }}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5"
                    />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search documents..."
                        style={{
                            width: '100%',
                            height: 32,
                            paddingLeft: 32,
                            paddingRight: 12,
                            borderRadius: 6,
                            border: `1px solid ${colors.border}`,
                            backgroundColor: colors.surface,
                            fontSize: 12,
                            color: colors.textPrimary,
                        }}
                        className="focus:outline-none placeholder:opacity-50"
                    />
                </div>
                <button
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '0 10px',
                        height: 32,
                        borderRadius: 6,
                        border: `1px solid ${colors.border}`,
                        backgroundColor: colors.surface,
                        fontSize: 12,
                        color: colors.textSecondary,
                    }}
                    className="hover:opacity-80 transition-opacity"
                >
                    <Filter className="w-3.5 h-3.5" />
                    Filter
                </button>
                <button
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '0 10px',
                        height: 32,
                        borderRadius: 6,
                        border: `1px solid ${colors.border}`,
                        backgroundColor: colors.surface,
                        fontSize: 12,
                        color: colors.textSecondary,
                    }}
                    className="hover:opacity-80 transition-opacity"
                >
                    <ArrowUpDown className="w-3.5 h-3.5" />
                    Sort
                </button>
            </div>

            {/* Table */}
            <div
                style={{
                    borderRadius: 8,
                    border: `1px solid ${colors.border}`,
                    backgroundColor: colors.surface,
                    overflow: 'hidden',
                }}
            >
                <table className="w-full">
                    <thead>
                        <tr style={{ borderBottom: `1px solid ${colors.border}` }}>
                            <th style={{ width: 40, padding: '8px 12px' }}>
                                <input
                                    type="checkbox"
                                    checked={selectedDocs.length === documents.length && documents.length > 0}
                                    onChange={toggleSelectAll}
                                    style={{ width: 14, height: 14, borderRadius: 3, cursor: 'pointer' }}
                                />
                            </th>
                            <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: 10, fontWeight: 500, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                Type
                            </th>
                            <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: 10, fontWeight: 500, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                File Hash
                            </th>
                            <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: 10, fontWeight: 500, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                Data Principal
                            </th>
                            <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: 10, fontWeight: 500, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                Status
                            </th>
                            <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: 10, fontWeight: 500, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                Source
                            </th>
                            <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: 10, fontWeight: 500, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                Date
                            </th>
                            <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: 10, fontWeight: 500, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                Action
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={8} style={{ padding: 24, textAlign: 'center', fontSize: 12, color: colors.textMuted }}>
                                    Loading vault…
                                </td>
                            </tr>
                        ) : filteredDocs.length === 0 ? (
                            <tr>
                                <td colSpan={8} style={{ padding: 24, textAlign: 'center', fontSize: 12, color: colors.textMuted }}>
                                    No documents found.
                                </td>
                            </tr>
                        ) : filteredDocs.map((doc, index) => {
                            const statusConfig = getStatusConfig(doc.status)
                            const StatusIcon = statusConfig.icon
                            return (
                                <tr
                                    key={doc.id}
                                    style={{
                                        borderBottom: index < filteredDocs.length - 1 ? `1px solid ${colors.border}` : undefined,
                                        backgroundColor: selectedDocs.includes(doc.id) ? colors.surfaceAlt : 'transparent',
                                    }}
                                    className="hover:opacity-90 transition-opacity"
                                >
                                    <td style={{ padding: '8px 12px' }}>
                                        <input
                                            type="checkbox"
                                            checked={selectedDocs.includes(doc.id)}
                                            onChange={() => toggleSelect(doc.id)}
                                            style={{ width: 14, height: 14, borderRadius: 3, cursor: 'pointer' }}
                                        />
                                    </td>
                                    <td style={{ padding: '8px 12px', fontSize: 12, color: colors.textPrimary }}>
                                        {doc.type.replace(/_/g, ' ')}
                                    </td>
                                    <td style={{ padding: '8px 12px' }}>
                                        <code style={{ fontSize: 11, color: colors.textSecondary, fontFamily: 'monospace' }}>
                                            {doc.maskedId}
                                        </code>
                                    </td>
                                    <td style={{ padding: '8px 12px' }}>
                                        <div className="flex items-center gap-2">
                                            <div
                                                style={{
                                                    width: 20,
                                                    height: 20,
                                                    borderRadius: 9999,
                                                    backgroundColor: colors.surfaceAlt,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                }}
                                            >
                                                <User style={{ color: colors.textMuted }} className="w-3 h-3" />
                                            </div>
                                            <span style={{ fontSize: 12, color: colors.textPrimary, fontFamily: 'monospace' }}>
                                                {maskPhone(doc.phone)}
                                            </span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '8px 12px' }}>
                                        <span
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: 4,
                                                padding: '2px 6px',
                                                borderRadius: 4,
                                                fontSize: 10,
                                                fontWeight: 500,
                                                backgroundColor: statusConfig.bg,
                                                color: statusConfig.color,
                                            }}
                                        >
                                            <StatusIcon className="w-3 h-3" />
                                            {doc.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '8px 12px', fontSize: 12, color: colors.textMuted }}>
                                        {doc.source.replace(/_/g, ' ')}
                                    </td>
                                    <td style={{ padding: '8px 12px', fontSize: 12, color: colors.textMuted }}>
                                        {doc.date}
                                    </td>
                                    <td style={{ padding: '8px 12px' }}>
                                        {statusConfig.action && (
                                            <button
                                                onClick={() => handleNotify(doc.id)}
                                                disabled={notifying === doc.id}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 4,
                                                    padding: '4px 8px',
                                                    borderRadius: 4,
                                                    fontSize: 10,
                                                    fontWeight: 500,
                                                    backgroundColor: colors.surfaceAlt,
                                                    color: colors.textSecondary,
                                                    opacity: notifying === doc.id ? 0.5 : 1,
                                                }}
                                                className="hover:opacity-80 transition-opacity disabled:cursor-not-allowed"
                                            >
                                                {notifying === doc.id ? (
                                                    <RefreshCw className="w-3 h-3 animate-spin" />
                                                ) : (
                                                    <Send className="w-3 h-3" />
                                                )}
                                                {statusConfig.action}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between" style={{ fontSize: 12, color: colors.textMuted }}>
                <span>Showing {filteredDocs.length} of {tabs[0].count} documents</span>
            </div>

            {/* Back to Dashboard Link */}
            <div className="fixed bottom-4 right-4">
                <Link
                    href="/dashboard/ca"
                    style={{
                        padding: '6px 12px',
                        borderRadius: 6,
                        fontSize: 12,
                        fontWeight: 500,
                        backgroundColor: colors.surfaceAlt,
                        color: colors.textSecondary,
                        border: `1px solid ${colors.border}`,
                    }}
                    className="hover:opacity-80 transition-opacity"
                >
                    ← Back to Dashboard
                </Link>
            </div>
        </div>
    )
}
