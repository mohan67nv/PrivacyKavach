'use client'

import { useState } from 'react'
import {
    Lock, Search, Download, Building2, User, Send, Bell,
    Clock, CheckCircle, XCircle, AlertTriangle, RefreshCw,
    ChevronLeft, Shield, FileStack, FolderLock, Filter, Eye
} from 'lucide-react'
import Link from 'next/link'

/**
 * =============================================================================
 * KAVACH ENTERPRISE THEME - VAULT PAGE
 * =============================================================================
 * 
 * Demonstrates the professional vault/document management interface
 * with consistent enterprise color scheme.
 * =============================================================================
 */

interface VaultDocument {
    id: string
    type: string
    source: string
    date: string
    status: 'pending' | 'granted' | 'declined' | 'revoked'
    owner: {
        name: string
        businessName: string
    }
    maskedId: string
    lastNotified?: string
}

export default function EnterpriseVaultPage() {
    const [searchQuery, setSearchQuery] = useState('')
    const [filterType, setFilterType] = useState('all')
    const [activeTab, setActiveTab] = useState('all')
    const [notifying, setNotifying] = useState<string | null>(null)

    const filterOptions = [
        { id: 'all', label: 'All Types' },
        { id: 'aadhaar', label: 'Aadhaar' },
        { id: 'pan', label: 'PAN' },
        { id: 'passport', label: 'Passport' },
        { id: 'bank', label: 'Bank' },
    ]

    const tabs = [
        { id: 'all', label: 'All Documents', count: 128 },
        { id: 'pending', label: 'Pending Consent', count: 12 },
        { id: 'granted', label: 'Consented', count: 110 },
        { id: 'action', label: 'Action Required', count: 6 },
    ]

    const documents: VaultDocument[] = [
        {
            id: '1',
            type: 'aadhaar',
            source: 'WhatsApp',
            date: 'Jan 15, 2026',
            status: 'pending',
            maskedId: 'XXXX XXXX 4567',
            owner: { name: 'Rajesh Sharma', businessName: 'Sharma Electronics Pvt Ltd' },
            lastNotified: 'Never',
        },
        {
            id: '2',
            type: 'pan',
            source: 'Camera',
            date: 'Jan 14, 2026',
            status: 'granted',
            maskedId: 'XXXXX1234X',
            owner: { name: 'Priya Patel', businessName: 'Patel Steel Works' },
        },
        {
            id: '3',
            type: 'passport',
            source: 'Downloads',
            date: 'Jan 13, 2026',
            status: 'declined',
            maskedId: 'X1234567',
            owner: { name: 'Dr. Vinay Gupta', businessName: 'Gupta Healthcare' },
            lastNotified: '2 days ago',
        },
        {
            id: '4',
            type: 'bank_statement',
            source: 'WhatsApp',
            date: 'Jan 12, 2026',
            status: 'revoked',
            maskedId: 'HDFC ****9876',
            owner: { name: 'Amit Kumar', businessName: 'Kumar Traders' },
            lastNotified: 'Yesterday',
        },
        {
            id: '5',
            type: 'aadhaar',
            source: 'Camera',
            date: 'Jan 11, 2026',
            status: 'granted',
            maskedId: 'XXXX XXXX 8901',
            owner: { name: 'Suresh Reddy', businessName: 'Reddy Textiles' },
        },
        {
            id: '6',
            type: 'pan',
            source: 'Email',
            date: 'Jan 10, 2026',
            status: 'granted',
            maskedId: 'XXXXX5678Y',
            owner: { name: 'Meera Krishnan', businessName: 'Krishnan Exports' },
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

    const getStatusConfig = (status: string) => {
        const config: Record<string, { color: string; bg: string; icon: React.ReactNode; action?: string }> = {
            pending: {
                color: 'text-amber-700',
                bg: 'bg-amber-50 border-amber-200',
                icon: <Clock className="h-4 w-4" />,
                action: 'Send Reminder',
            },
            granted: {
                color: 'text-emerald-700',
                bg: 'bg-emerald-50 border-emerald-200',
                icon: <CheckCircle className="h-4 w-4" />,
            },
            declined: {
                color: 'text-rose-700',
                bg: 'bg-rose-50 border-rose-200',
                icon: <XCircle className="h-4 w-4" />,
                action: 'Request Re-consent',
            },
            revoked: {
                color: 'text-orange-700',
                bg: 'bg-orange-50 border-orange-200',
                icon: <AlertTriangle className="h-4 w-4" />,
                action: 'Initiate Deletion',
            },
        }
        return config[status] || config.pending
    }

    const handleNotify = async (docId: string) => {
        setNotifying(docId)
        await new Promise(resolve => setTimeout(resolve, 1500))
        setNotifying(null)
    }

    const filteredDocs = documents.filter((doc) => {
        const matchesSearch =
            doc.owner.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            doc.owner.businessName.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesType = filterType === 'all' || doc.type === filterType
        const matchesTab =
            activeTab === 'all' ||
            (activeTab === 'pending' && doc.status === 'pending') ||
            (activeTab === 'granted' && doc.status === 'granted') ||
            (activeTab === 'action' && (doc.status === 'declined' || doc.status === 'revoked'))
        return matchesSearch && matchesType && matchesTab
    })

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            {/* Top Navigation Bar */}
            <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
                <div className="flex h-16 items-center justify-between px-8">
                    <div className="flex items-center gap-4">
                        <Link
                            href="/enterprise-theme"
                            className="flex items-center gap-2 text-slate-500 hover:text-slate-700"
                        >
                            <ChevronLeft className="h-4 w-4" />
                            Back to Dashboard
                        </Link>
                        <div className="h-6 w-px bg-slate-200" />
                        <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-teal-500">
                                <Shield className="h-4 w-4 text-white" />
                            </div>
                            <span className="font-semibold text-slate-900">Kavach Vault</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <button className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                            <Download className="h-4 w-4" />
                            Export Report
                        </button>
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-7xl px-8 py-8">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-slate-900">Document Vault</h1>
                    <p className="mt-1 text-slate-500">
                        128 documents secured • 6 require action
                    </p>
                </div>

                {/* Info Banner */}
                <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-4">
                    <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-blue-100 p-2">
                            <Bell className="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                            <p className="font-medium text-blue-900">Consent Notifications</p>
                            <p className="text-sm text-blue-700">
                                For pending, declined, or revoked documents, click the action button to notify the data subject via WhatsApp or SMS.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Search and Filters */}
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by owner name or business..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <Filter className="h-4 w-4 text-slate-400" />
                        {filterOptions.map((option) => (
                            <button
                                key={option.id}
                                onClick={() => setFilterType(option.id)}
                                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                                    filterType === option.id
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tabs */}
                <div className="mb-6 border-b border-slate-200">
                    <div className="flex gap-8">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`border-b-2 pb-3 text-sm font-medium transition ${
                                    activeTab === tab.id
                                        ? 'border-blue-600 text-blue-600'
                                        : 'border-transparent text-slate-500 hover:text-slate-700'
                                }`}
                            >
                                {tab.label}
                                <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                                    {tab.count}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Document Grid */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredDocs.map((doc) => {
                        const statusConfig = getStatusConfig(doc.status)
                        const needsAction = doc.status !== 'granted'

                        return (
                            <div
                                key={doc.id}
                                className={`rounded-xl border bg-white p-5 transition hover:shadow-md ${
                                    needsAction ? 'border-l-4 border-l-amber-400' : ''
                                }`}
                            >
                                {/* Header */}
                                <div className="mb-4 flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-2xl">
                                            {getDocIcon(doc.type)}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-slate-900">{getDocName(doc.type)}</p>
                                            <p className="text-sm text-slate-500">{doc.maskedId}</p>
                                        </div>
                                    </div>
                                    <Lock className="h-4 w-4 text-teal-500" />
                                </div>

                                {/* Owner Info */}
                                <div className="mb-4 space-y-2 rounded-lg bg-slate-50 p-3">
                                    <div className="flex items-center gap-2">
                                        <User className="h-4 w-4 text-slate-400" />
                                        <span className="text-sm font-medium text-slate-700">{doc.owner.name}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Building2 className="h-4 w-4 text-slate-400" />
                                        <span className="text-sm text-slate-500">{doc.owner.businessName}</span>
                                    </div>
                                </div>

                                {/* Status */}
                                <div className="mb-4 flex items-center justify-between">
                                    <div className={`flex items-center gap-2 rounded-lg px-2.5 py-1 ${statusConfig.bg}`}>
                                        <span className={statusConfig.color}>{statusConfig.icon}</span>
                                        <span className={`text-sm font-medium capitalize ${statusConfig.color}`}>
                                            {doc.status}
                                        </span>
                                    </div>
                                    <span className="text-xs text-slate-500">{doc.source} • {doc.date}</span>
                                </div>

                                {/* Action Button */}
                                {statusConfig.action && (
                                    <div className="border-t border-slate-100 pt-4">
                                        {doc.lastNotified && (
                                            <p className="mb-2 text-xs text-slate-500">
                                                Last notified: {doc.lastNotified}
                                            </p>
                                        )}
                                        <button
                                            onClick={() => handleNotify(doc.id)}
                                            disabled={notifying === doc.id}
                                            className={`flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium transition ${
                                                doc.status === 'revoked'
                                                    ? 'bg-rose-600 text-white hover:bg-rose-700'
                                                    : 'bg-blue-600 text-white hover:bg-blue-700'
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
                                                    {statusConfig.action}
                                                </>
                                            )}
                                        </button>
                                    </div>
                                )}

                                {/* View Button for granted documents */}
                                {doc.status === 'granted' && (
                                    <button className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 mt-4">
                                        <Eye className="h-4 w-4" />
                                        View Document
                                    </button>
                                )}
                            </div>
                        )
                    })}
                </div>

                {filteredDocs.length === 0 && (
                    <div className="py-16 text-center">
                        <FolderLock className="mx-auto mb-4 h-12 w-12 text-slate-300" />
                        <p className="text-slate-500">No documents match your filters</p>
                    </div>
                )}
            </div>

            {/* Back to Dashboard Link */}
            <div className="fixed bottom-6 right-6">
                <Link
                    href="/enterprise-theme"
                    className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-lg hover:bg-slate-800"
                >
                    ← Back to Dashboard
                </Link>
            </div>
        </div>
    )
}
