'use client'

import { useState } from 'react'
import {
    Lock,
    Search,
    Download,
    Building2,
    User,
    Send,
    Bell,
    Clock,
    CheckCircle,
    XCircle,
    AlertTriangle,
    RefreshCw
} from 'lucide-react'

// Document with owner info
interface VaultDocument {
    id: string
    type: string
    source: string
    date: string
    status: 'pending' | 'granted' | 'declined' | 'revoked'
    owner: {
        name: string
        businessName: string
        phone?: string
    }
    maskedId: string
    lastNotified?: string
}

export default function VaultPage() {
    const [searchQuery, setSearchQuery] = useState('')
    const [filterType, setFilterType] = useState('all')
    const [activeTab, setActiveTab] = useState('all')
    const [notifying, setNotifying] = useState<string | null>(null)

    const filterOptions = [
        { id: 'all', label: 'All' },
        { id: 'aadhaar', label: 'Aadhaar' },
        { id: 'pan', label: 'PAN' },
        { id: 'passport', label: 'Passport' },
        { id: 'bank', label: 'Bank' },
    ]

    const tabs = [
        { id: 'all', label: 'All', count: 128, color: 'text-white' },
        { id: 'pending', label: 'Pending', count: 12, color: 'text-amber-400' },
        { id: 'granted', label: 'Consented', count: 110, color: 'text-emerald-400' },
        { id: 'action', label: 'Action Required', count: 6, color: 'text-red-400' },
    ]

    // Sample documents with owner info
    const documents: VaultDocument[] = [
        {
            id: '1',
            type: 'aadhaar',
            source: 'WhatsApp',
            date: 'Jan 15, 2024',
            status: 'pending',
            maskedId: 'XXXX XXXX 4567',
            owner: {
                name: 'Rajesh Sharma',
                businessName: 'Sharma Electronics Pvt Ltd',
                phone: '+91 98765 43210',
            },
            lastNotified: 'Never',
        },
        {
            id: '2',
            type: 'pan',
            source: 'Camera',
            date: 'Jan 14, 2024',
            status: 'granted',
            maskedId: 'XXXXX1234X',
            owner: {
                name: 'Priya Patel',
                businessName: 'Patel Steel Works',
                phone: '+91 87654 32109',
            },
        },
        {
            id: '3',
            type: 'passport',
            source: 'Downloads',
            date: 'Jan 13, 2024',
            status: 'declined',
            maskedId: 'X1234567',
            owner: {
                name: 'Dr. Vinay Gupta',
                businessName: 'Gupta Healthcare',
                phone: '+91 76543 21098',
            },
            lastNotified: '2 days ago',
        },
        {
            id: '4',
            type: 'bank_statement',
            source: 'WhatsApp',
            date: 'Jan 12, 2024',
            status: 'revoked',
            maskedId: 'HDFC ****9876',
            owner: {
                name: 'Amit Kumar',
                businessName: 'Kumar Traders',
                phone: '+91 65432 10987',
            },
            lastNotified: 'Yesterday',
        },
        {
            id: '5',
            type: 'aadhaar',
            source: 'Camera',
            date: 'Jan 11, 2024',
            status: 'pending',
            maskedId: 'XXXX XXXX 8901',
            owner: {
                name: 'Suresh Reddy',
                businessName: 'Reddy Textiles',
                phone: '+91 54321 09876',
            },
            lastNotified: '1 hour ago',
        },
        {
            id: '6',
            type: 'pan',
            source: 'Email',
            date: 'Jan 10, 2024',
            status: 'granted',
            maskedId: 'XXXXX5678Y',
            owner: {
                name: 'Meera Krishnan',
                businessName: 'Krishnan Exports',
            },
        },
    ]

    const getDocIcon = (type: string) => {
        const icons: Record<string, string> = {
            aadhaar: '🪪',
            pan: '💳',
            passport: '📕',
            bank_statement: '🏦',
        }
        return icons[type] || '📄'
    }

    const getDocName = (type: string) => {
        const names: Record<string, string> = {
            aadhaar: 'Aadhaar Card',
            pan: 'PAN Card',
            passport: 'Passport',
            bank_statement: 'Bank Statement',
        }
        return names[type] || 'Document'
    }

    const getStatusInfo = (status: string) => {
        const info: Record<string, { color: string; bgColor: string; icon: React.ReactNode; action: string }> = {
            pending: {
                color: 'text-amber-400',
                bgColor: 'bg-amber-500/10 border-amber-500/30',
                icon: <Clock className="h-4 w-4" />,
                action: 'Send Reminder',
            },
            granted: {
                color: 'text-emerald-400',
                bgColor: 'bg-emerald-500/10 border-emerald-500/30',
                icon: <CheckCircle className="h-4 w-4" />,
                action: '',
            },
            declined: {
                color: 'text-red-400',
                bgColor: 'bg-red-500/10 border-red-500/30',
                icon: <XCircle className="h-4 w-4" />,
                action: 'Request Re-consent',
            },
            revoked: {
                color: 'text-orange-400',
                bgColor: 'bg-orange-500/10 border-orange-500/30',
                icon: <AlertTriangle className="h-4 w-4" />,
                action: 'Initiate Deletion',
            },
        }
        return info[status] || info.pending
    }

    const handleNotify = async (docId: string, action: string) => {
        setNotifying(docId)
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500))
        setNotifying(null)
        // TODO: Show success toast
    }

    const filteredDocs = documents.filter((doc) => {
        const matchesSearch =
            doc.owner.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            doc.owner.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            doc.maskedId.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesType = filterType === 'all' || doc.type === filterType
        const matchesTab =
            activeTab === 'all' ||
            (activeTab === 'pending' && doc.status === 'pending') ||
            (activeTab === 'granted' && doc.status === 'granted') ||
            (activeTab === 'action' && (doc.status === 'declined' || doc.status === 'revoked'))
        return matchesSearch && matchesType && matchesTab
    })

    const requiresAction = (status: string) => status === 'pending' || status === 'declined' || status === 'revoked'

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Vault</h1>
                    <p className="mt-1 text-gray-400">
                        128 documents • {documents.filter(d => requiresAction(d.status)).length} require action
                    </p>
                </div>
                <button className="flex items-center gap-2 rounded-lg bg-surface-light px-4 py-2 text-sm font-medium transition hover:bg-surface-lighter">
                    <Download className="h-4 w-4" />
                    Export Report
                </button>
            </div>

            {/* Info banner */}
            <div className="rounded-lg border border-primary-500/30 bg-primary-500/5 p-3">
                <p className="text-sm text-primary-300">
                    <strong>Tip:</strong> For pending, declined, or revoked documents, click the action button to notify the data subject via WhatsApp.
                </p>
            </div>

            {/* Search and filters */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by name, business, or document ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-lg border border-border bg-surface-light py-2 pl-10 pr-4 focus:border-primary-500 focus:outline-none"
                    />
                </div>
                <div className="flex gap-2">
                    {filterOptions.map((option) => (
                        <button
                            key={option.id}
                            onClick={() => setFilterType(option.id)}
                            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${filterType === option.id
                                    ? 'bg-primary-500/20 text-primary-400'
                                    : 'bg-surface-light text-gray-400 hover:bg-surface-lighter'
                                }`}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-border">
                <div className="flex gap-6">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`border-b-2 pb-3 text-sm font-medium transition ${activeTab === tab.id
                                    ? `border-primary-500 ${tab.color}`
                                    : 'border-transparent text-gray-400 hover:text-white'
                                }`}
                        >
                            {tab.label} <span className="opacity-70">({tab.count})</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Document Grid - 3 columns */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredDocs.map((doc) => {
                    const statusInfo = getStatusInfo(doc.status)
                    const needsAction = requiresAction(doc.status)

                    return (
                        <div
                            key={doc.id}
                            className={`rounded-xl border p-4 transition hover:shadow-lg ${statusInfo.bgColor}`}
                        >
                            {/* Header */}
                            <div className="mb-3 flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-black/20 text-2xl">
                                        {getDocIcon(doc.type)}
                                    </div>
                                    <div>
                                        <p className="font-semibold">{getDocName(doc.type)}</p>
                                        <p className="text-sm text-gray-500">{doc.maskedId}</p>
                                    </div>
                                </div>
                                <Lock className="h-5 w-5 text-primary-400" />
                            </div>

                            {/* Owner Info */}
                            <div className="mb-3 space-y-1 rounded-lg bg-black/20 p-3">
                                <div className="flex items-center gap-2">
                                    <User className="h-4 w-4 text-gray-400" />
                                    <span className="font-medium">{doc.owner.name}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Building2 className="h-4 w-4 text-gray-400" />
                                    <span className="text-sm text-gray-400">{doc.owner.businessName}</span>
                                </div>
                            </div>

                            {/* Status */}
                            <div className="mb-3 flex items-center justify-between">
                                <div className={`flex items-center gap-2 ${statusInfo.color}`}>
                                    {statusInfo.icon}
                                    <span className="text-sm font-medium capitalize">{doc.status}</span>
                                </div>
                                <span className="text-xs text-gray-500">{doc.source} • {doc.date}</span>
                            </div>

                            {/* Action Button */}
                            {needsAction && statusInfo.action && (
                                <div className="border-t border-white/10 pt-3">
                                    <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
                                        <span>Last notified: {doc.lastNotified || 'Never'}</span>
                                    </div>
                                    <button
                                        onClick={() => handleNotify(doc.id, statusInfo.action)}
                                        disabled={notifying === doc.id}
                                        className={`flex w-full items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition ${doc.status === 'revoked'
                                                ? 'bg-red-500 text-white hover:bg-red-600'
                                                : 'bg-primary-500 text-white hover:bg-primary-600'
                                            } disabled:opacity-50`}
                                    >
                                        {notifying === doc.id ? (
                                            <>
                                                <RefreshCw className="h-4 w-4 animate-spin" />
                                                Sending...
                                            </>
                                        ) : (
                                            <>
                                                <Send className="h-4 w-4" />
                                                {statusInfo.action}
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>

            {filteredDocs.length === 0 && (
                <div className="py-12 text-center text-gray-400">
                    <Lock className="mx-auto mb-4 h-12 w-12 opacity-50" />
                    <p>No documents match your criteria</p>
                </div>
            )}
        </div>
    )
}
