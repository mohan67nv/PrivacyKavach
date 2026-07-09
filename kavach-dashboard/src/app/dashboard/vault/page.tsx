'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
    Search, Plus, Download, Filter, ArrowUpDown,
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
    owner: {
        name: string
        businessName: string
        phone?: string
    }
    status: 'pending' | 'granted' | 'declined' | 'revoked'
    source: string
    date: string
    lastNotified?: string
}

export default function VaultPage() {
    const { colors } = useTheme()
    const [selectedDocs, setSelectedDocs] = useState<string[]>([])
    const [activeTab, setActiveTab] = useState('all')
    const [notifying, setNotifying] = useState<string | null>(null)
    const [searchQuery, setSearchQuery] = useState('')

    // Real-time presence: who else is currently viewing this tenant's
    // vault (e.g. a CA and their client's staff looking at the same
    // vault at once). Independent of whether the document list below is
    // wired to real data -- presence only needs a real signed-in identity,
    // which this resolves the same way copilot-query and other pages
    // already do (profiles.tenant_id lookup, not the dashboard layout's
    // demo role switcher).
    const [presenceUser, setPresenceUser] = useState<PresenceUser | null>(null)
    const [presenceChannel, setPresenceChannel] = useState<string | null>(null)

    useEffect(() => {
        const supabase = createClient()
        supabase.auth.getUser().then(async ({ data: userData }) => {
            const user = userData?.user
            if (!user) return

            const { data: profile } = await supabase
                .from('profiles')
                .select('tenant_id, full_name')
                .eq('id', user.id)
                .single()

            if (!profile?.tenant_id) return

            setPresenceUser({
                id: user.id,
                name: profile.full_name || user.email || 'Team member',
                onlineAt: new Date().toISOString(),
            })
            setPresenceChannel(`vault-presence:${profile.tenant_id}`)
        })
    }, [])

    const presentUsers = usePresence(presenceChannel, presenceUser)

    // Tab counts
    const tabs = [
        { id: 'all', label: 'All', count: 128 },
        { id: 'pending', label: 'Pending', count: 12 },
        { id: 'granted', label: 'Consented', count: 110 },
        { id: 'action', label: 'Action Required', count: 6 },
    ]

    // Real vault documents from Kavach
    const documents: VaultDocument[] = [
        {
            id: '1', type: 'Aadhaar', maskedId: 'XXXX XXXX 4567', source: 'WhatsApp', date: 'Jan 15, 2026', status: 'pending',
            owner: { name: 'Rajesh Sharma', businessName: 'Sharma Electronics Pvt Ltd', phone: '+91 98765 43210' },
            lastNotified: 'Never'
        },
        {
            id: '2', type: 'PAN', maskedId: 'XXXXX1234X', source: 'Camera', date: 'Jan 14, 2026', status: 'granted',
            owner: { name: 'Priya Patel', businessName: 'Patel Steel Works', phone: '+91 87654 32109' }
        },
        {
            id: '3', type: 'Passport', maskedId: 'X1234567', source: 'Downloads', date: 'Jan 13, 2026', status: 'declined',
            owner: { name: 'Dr. Vinay Gupta', businessName: 'Gupta Healthcare', phone: '+91 76543 21098' },
            lastNotified: '2 days ago'
        },
        {
            id: '4', type: 'Bank Stmt', maskedId: 'HDFC ****9876', source: 'WhatsApp', date: 'Jan 12, 2026', status: 'revoked',
            owner: { name: 'Amit Kumar', businessName: 'Kumar Traders', phone: '+91 65432 10987' },
            lastNotified: 'Yesterday'
        },
        {
            id: '5', type: 'Aadhaar', maskedId: 'XXXX XXXX 8901', source: 'Camera', date: 'Jan 11, 2026', status: 'pending',
            owner: { name: 'Suresh Reddy', businessName: 'Reddy Textiles', phone: '+91 54321 09876' },
            lastNotified: '1 hour ago'
        },
        {
            id: '6', type: 'PAN', maskedId: 'XXXXX5678Y', source: 'Email', date: 'Jan 10, 2026', status: 'granted',
            owner: { name: 'Meera Krishnan', businessName: 'Krishnan Exports' }
        },
        {
            id: '7', type: 'Aadhaar', maskedId: 'XXXX XXXX 2345', source: 'WhatsApp', date: 'Jan 09, 2026', status: 'granted',
            owner: { name: 'Ramesh Singh', businessName: 'Singh Motors' }
        },
        {
            id: '8', type: 'Passport', maskedId: 'Y9876543', source: 'Email', date: 'Jan 08, 2026', status: 'granted',
            owner: { name: 'Anita Desai', businessName: 'Desai Pharma' }
        },
    ]

    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'granted': return { color: colors.success, bg: `${colors.success}15`, icon: CheckCircle, action: '' }
            case 'pending': return { color: colors.warning, bg: `${colors.warning}15`, icon: Clock, action: 'Send Reminder' }
            case 'declined': return { color: colors.error, bg: `${colors.error}15`, icon: XCircle, action: 'Request Re-consent' }
            case 'revoked': return { color: '#f97316', bg: 'rgba(249,115,22,0.15)', icon: AlertTriangle, action: 'Initiate Deletion' }
            default: return { color: colors.textMuted, bg: colors.surfaceAlt, icon: Clock, action: '' }
        }
    }

    const toggleSelect = (id: string) => {
        setSelectedDocs(prev => prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id])
    }

    const toggleSelectAll = () => {
        setSelectedDocs(prev => prev.length === documents.length ? [] : documents.map(d => d.id))
    }

    const handleNotify = async (docId: string) => {
        setNotifying(docId)
        await new Promise(resolve => setTimeout(resolve, 1500))
        setNotifying(null)
    }

    // Filter documents based on active tab
    const filteredDocs = documents.filter(doc => {
        const matchesTab = activeTab === 'all' ||
            (activeTab === 'pending' && doc.status === 'pending') ||
            (activeTab === 'granted' && doc.status === 'granted') ||
            (activeTab === 'action' && (doc.status === 'declined' || doc.status === 'revoked'))
        const matchesSearch = !searchQuery || 
            doc.owner.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            doc.owner.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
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
                    <button 
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '6px 10px',
                            borderRadius: 6,
                            backgroundColor: colors.accent,
                            fontSize: 12,
                            fontWeight: 500,
                            color: '#fff',
                        }}
                        className="hover:opacity-90 transition-opacity"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Add Document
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
                                    style={{
                                        width: 14,
                                        height: 14,
                                        borderRadius: 3,
                                        cursor: 'pointer',
                                    }}
                                />
                            </th>
                            <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: 10, fontWeight: 500, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                Type
                            </th>
                            <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: 10, fontWeight: 500, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                Masked ID
                            </th>
                            <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: 10, fontWeight: 500, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                Owner
                            </th>
                            <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: 10, fontWeight: 500, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                Business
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
                        {filteredDocs.map((doc, index) => {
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
                                            style={{
                                                width: 14,
                                                height: 14,
                                                borderRadius: 3,
                                                cursor: 'pointer',
                                            }}
                                        />
                                    </td>
                                    <td style={{ padding: '8px 12px', fontSize: 12, color: colors.textPrimary }}>
                                        {doc.type}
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
                                            <span style={{ fontSize: 12, color: colors.textPrimary }}>
                                                {doc.owner.name}
                                            </span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '8px 12px', fontSize: 12, color: colors.textSecondary }}>
                                        {doc.owner.businessName}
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
                                        {doc.source}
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
                <span>Showing 1-{filteredDocs.length} of {tabs[0].count} documents</span>
                <div className="flex items-center gap-1">
                    <button 
                        style={{
                            padding: '6px 10px',
                            borderRadius: 4,
                            border: `1px solid ${colors.border}`,
                            backgroundColor: colors.surface,
                            color: colors.textSecondary,
                        }}
                        className="hover:opacity-80 transition-opacity"
                    >
                        Previous
                    </button>
                    <button 
                        style={{
                            padding: '6px 10px',
                            borderRadius: 4,
                            border: `1px solid ${colors.border}`,
                            backgroundColor: colors.surface,
                            color: colors.textSecondary,
                        }}
                        className="hover:opacity-80 transition-opacity"
                    >
                        Next
                    </button>
                </div>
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
