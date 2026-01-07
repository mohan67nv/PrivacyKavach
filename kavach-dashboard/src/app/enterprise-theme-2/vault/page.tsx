'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
    Shield, LayoutDashboard, Users, FileStack, Bell,
    Settings, Search, Plus, MoreHorizontal,
    FileCheck, BarChart3, Trash2, Award,
    Download, Clock, CheckCircle, XCircle,
    AlertTriangle, Send, RefreshCw, Filter, ArrowUpDown,
    ChevronLeft, ChevronRight, LogOut, Link as LinkIcon,
    User, Building2
} from 'lucide-react'

/**
 * KAVACH ENTERPRISE THEME 2 - VAULT PAGE
 * Real Kavach vault data with Supabase design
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

export default function EnterpriseTheme2VaultPage() {
    const [activeNav, setActiveNav] = useState('vault')
    const [isCollapsed, setIsCollapsed] = useState(false)
    const [selectedDocs, setSelectedDocs] = useState<string[]>([])
    const [activeTab, setActiveTab] = useState('all')
    const [notifying, setNotifying] = useState<string | null>(null)

    // Real Kavach navigation
    const mainNav = [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard, href: '/enterprise-theme-2' },
        { id: 'clients', label: 'Clients', icon: Users, href: '/enterprise-theme-2/clients' },
        { id: 'team', label: 'Team', icon: Users, href: '/enterprise-theme-2/team' },
        { id: 'upload-links', label: 'Upload Links', icon: LinkIcon, href: '/enterprise-theme-2/upload-links' },
        { id: 'vault', label: 'Vault', icon: FileStack, href: '/enterprise-theme-2/vault' },
        { id: 'consent', label: 'Consent', icon: FileCheck, href: '/enterprise-theme-2/consent' },
        { id: 'erasure', label: 'Erasure Requests', icon: Trash2, href: '/enterprise-theme-2/erasure' },
        { id: 'reports', label: 'Reports', icon: BarChart3, href: '/enterprise-theme-2/reports' },
        { id: 'certificates', label: 'Certificates', icon: Award, href: '/enterprise-theme-2/certificates' },
    ]

    const secondaryNav = [
        { id: 'alerts', label: 'Alerts', icon: Bell, badge: 3 },
        { id: 'settings', label: 'Settings', icon: Settings },
    ]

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
            case 'granted': return { color: 'text-[#3ecf8e]', bg: 'bg-[#3ecf8e15]', icon: CheckCircle, action: '' }
            case 'pending': return { color: 'text-amber-400', bg: 'bg-amber-500/10', icon: Clock, action: 'Send Reminder' }
            case 'declined': return { color: 'text-rose-400', bg: 'bg-rose-500/10', icon: XCircle, action: 'Request Re-consent' }
            case 'revoked': return { color: 'text-orange-400', bg: 'bg-orange-500/10', icon: AlertTriangle, action: 'Initiate Deletion' }
            default: return { color: 'text-[#525252]', bg: 'bg-[#262626]', icon: Clock, action: '' }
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

    return (
        <div className="min-h-screen bg-[#171717] text-[#ededed] flex">
            {/* ========== SIDEBAR ========== */}
            <div className={`${isCollapsed ? 'w-[60px]' : 'w-[220px]'} flex-shrink-0 border-r border-[#2e2e2e] bg-[#171717] flex flex-col transition-all duration-200 relative`}>
                <div className={`h-12 flex items-center border-b border-[#2e2e2e] ${isCollapsed ? 'justify-center px-2' : 'px-4 gap-2'}`}>
                    <Link href="/enterprise-theme-2" className="w-7 h-7 rounded-md bg-gradient-to-br from-[#3ecf8e] to-[#249f6b] flex items-center justify-center flex-shrink-0">
                        <Shield className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
                    </Link>
                    {!isCollapsed && <span className="text-[14px] font-semibold text-[#ededed]">Kavach</span>}
                </div>

                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="absolute -right-3 top-14 w-6 h-6 rounded-full border border-[#2e2e2e] bg-[#171717] flex items-center justify-center text-[#525252] hover:text-[#a1a1a1] hover:border-[#3a3a3a] z-10"
                >
                    {isCollapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
                </button>

                {!isCollapsed && (
                    <div className="mx-3 mt-3 px-2 py-1.5 rounded bg-[#1f1f1f]">
                        <p className="text-[10px] font-medium text-[#525252] uppercase tracking-wider">CA Partner</p>
                    </div>
                )}

                <nav className="flex-1 py-2 overflow-y-auto">
                    <div className="px-2">
                        {mainNav.map((item) => (
                            <Link
                                key={item.id}
                                href={item.href}
                                onClick={() => setActiveNav(item.id)}
                                className={`w-full flex items-center gap-2 px-2 py-[6px] rounded-md text-[13px] transition-colors ${
                                    activeNav === item.id ? 'bg-[#2e2e2e] text-[#ededed]' : 'text-[#a1a1a1] hover:text-[#ededed] hover:bg-[#222222]'
                                } ${isCollapsed ? 'justify-center' : ''}`}
                                title={isCollapsed ? item.label : undefined}
                            >
                                <item.icon className="w-4 h-4 flex-shrink-0" />
                                {!isCollapsed && <span>{item.label}</span>}
                            </Link>
                        ))}
                    </div>
                    <div className="my-2 mx-3 border-t border-[#2e2e2e]" />
                    <div className="px-2">
                        {secondaryNav.map((item) => (
                            <button
                                key={item.id}
                                className={`w-full flex items-center gap-2 px-2 py-[6px] rounded-md text-[13px] text-[#a1a1a1] hover:text-[#ededed] hover:bg-[#222222] relative ${isCollapsed ? 'justify-center' : ''}`}
                                title={isCollapsed ? item.label : undefined}
                            >
                                <item.icon className="w-4 h-4 flex-shrink-0" />
                                {!isCollapsed && (
                                    <>
                                        <span className="flex-1 text-left">{item.label}</span>
                                        {item.badge && <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#3ecf8e15] text-[#3ecf8e]">{item.badge}</span>}
                                    </>
                                )}
                            </button>
                        ))}
                    </div>
                </nav>

                <div className="border-t border-[#2e2e2e] p-2">
                    <div className={`flex items-center gap-2 p-2 rounded-md hover:bg-[#222222] cursor-pointer ${isCollapsed ? 'justify-center' : ''}`}>
                        <div className="w-7 h-7 rounded-full bg-[#3ecf8e20] flex items-center justify-center text-[11px] font-medium text-[#3ecf8e] flex-shrink-0">AK</div>
                        {!isCollapsed && (
                            <div className="flex-1 min-w-0">
                                <p className="text-[12px] font-medium text-[#ededed] truncate">Arun Kumar</p>
                                <p className="text-[10px] text-[#525252] truncate">CA Partner</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ========== MAIN CONTENT ========== */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-[45px] flex-shrink-0 border-b border-[#2e2e2e] flex items-center justify-between px-4 bg-[#171717]">
                    <div className="flex items-center gap-2 text-[13px]">
                        <Link href="/enterprise-theme-2" className="text-[#525252] hover:text-[#a1a1a1]">Dashboard</Link>
                        <span className="text-[#2e2e2e]">/</span>
                        <span className="text-[#ededed]">Document Vault</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="flex items-center gap-2 px-2.5 py-1 rounded-md border border-[#2e2e2e] bg-[#1f1f1f] text-[13px] text-[#525252] hover:border-[#3a3a3a]">
                            <Search className="w-3.5 h-3.5" />
                            <span>Search...</span>
                            <kbd className="px-1 py-0.5 rounded bg-[#262626] text-[10px] ml-4">⌘K</kbd>
                        </button>
                    </div>
                </header>

                <main className="flex-1 overflow-auto bg-[#171717]">
                    <div className="px-6 py-4">
                        {/* Page Header */}
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h1 className="text-[18px] font-medium text-[#ededed]">Document Vault</h1>
                                <p className="text-[12px] text-[#525252] mt-0.5">
                                    Encrypted PII storage with consent tracking
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#2e2e2e] bg-[#1f1f1f] text-[12px] text-[#a1a1a1] hover:border-[#3a3a3a]">
                                    <Download className="w-3.5 h-3.5" />
                                    Export
                                </button>
                                <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#3ecf8e] text-[12px] font-medium text-[#171717] hover:bg-[#3ecf8e]/90">
                                    <Plus className="w-3.5 h-3.5" />
                                    Add Document
                                </button>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="flex items-center gap-1 mb-4 border-b border-[#2e2e2e]">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`px-3 py-2 text-[12px] font-medium border-b-2 -mb-px transition-colors ${
                                        activeTab === tab.id
                                            ? 'border-[#3ecf8e] text-[#ededed]'
                                            : 'border-transparent text-[#525252] hover:text-[#a1a1a1]'
                                    }`}
                                >
                                    {tab.label}
                                    <span className={`ml-1.5 px-1.5 py-0.5 rounded text-[10px] ${
                                        activeTab === tab.id ? 'bg-[#3ecf8e15] text-[#3ecf8e]' : 'bg-[#262626] text-[#525252]'
                                    }`}>
                                        {tab.count}
                                    </span>
                                </button>
                            ))}
                        </div>

                        {/* Filters */}
                        <div className="flex items-center gap-2 mb-4">
                            <div className="relative flex-1 max-w-xs">
                                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#525252]" />
                                <input
                                    type="text"
                                    placeholder="Search documents..."
                                    className="w-full h-8 pl-8 pr-3 rounded-md border border-[#2e2e2e] bg-[#1f1f1f] text-[12px] text-[#ededed] placeholder:text-[#525252] focus:outline-none focus:border-[#3a3a3a]"
                                />
                            </div>
                            <button className="flex items-center gap-1.5 px-2.5 h-8 rounded-md border border-[#2e2e2e] bg-[#1f1f1f] text-[12px] text-[#a1a1a1] hover:border-[#3a3a3a]">
                                <Filter className="w-3.5 h-3.5" />
                                Filter
                            </button>
                            <button className="flex items-center gap-1.5 px-2.5 h-8 rounded-md border border-[#2e2e2e] bg-[#1f1f1f] text-[12px] text-[#a1a1a1] hover:border-[#3a3a3a]">
                                <ArrowUpDown className="w-3.5 h-3.5" />
                                Sort
                            </button>
                        </div>

                        {/* Table */}
                        <div className="rounded-lg border border-[#2e2e2e] bg-[#1a1a1a] overflow-hidden">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-[#2e2e2e]">
                                        <th className="w-10 px-3 py-2">
                                            <input
                                                type="checkbox"
                                                checked={selectedDocs.length === documents.length}
                                                onChange={toggleSelectAll}
                                                className="w-3.5 h-3.5 rounded border-[#3a3a3a] bg-[#262626]"
                                            />
                                        </th>
                                        <th className="px-3 py-2 text-left text-[10px] font-medium text-[#525252] uppercase tracking-wider">Type</th>
                                        <th className="px-3 py-2 text-left text-[10px] font-medium text-[#525252] uppercase tracking-wider">Masked ID</th>
                                        <th className="px-3 py-2 text-left text-[10px] font-medium text-[#525252] uppercase tracking-wider">Owner</th>
                                        <th className="px-3 py-2 text-left text-[10px] font-medium text-[#525252] uppercase tracking-wider">Business</th>
                                        <th className="px-3 py-2 text-left text-[10px] font-medium text-[#525252] uppercase tracking-wider">Status</th>
                                        <th className="px-3 py-2 text-left text-[10px] font-medium text-[#525252] uppercase tracking-wider">Source</th>
                                        <th className="px-3 py-2 text-left text-[10px] font-medium text-[#525252] uppercase tracking-wider">Date</th>
                                        <th className="px-3 py-2 text-left text-[10px] font-medium text-[#525252] uppercase tracking-wider">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#2e2e2e]">
                                    {documents.map((doc) => {
                                        const statusConfig = getStatusConfig(doc.status)
                                        const StatusIcon = statusConfig.icon
                                        return (
                                            <tr key={doc.id} className={`hover:bg-[#222222] transition-colors ${selectedDocs.includes(doc.id) ? 'bg-[#1f1f1f]' : ''}`}>
                                                <td className="px-3 py-2">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedDocs.includes(doc.id)}
                                                        onChange={() => toggleSelect(doc.id)}
                                                        className="w-3.5 h-3.5 rounded border-[#3a3a3a] bg-[#262626]"
                                                    />
                                                </td>
                                                <td className="px-3 py-2 text-[12px] text-[#ededed]">{doc.type}</td>
                                                <td className="px-3 py-2">
                                                    <code className="text-[11px] text-[#a1a1a1] font-mono">{doc.maskedId}</code>
                                                </td>
                                                <td className="px-3 py-2">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-5 h-5 rounded-full bg-[#2e2e2e] flex items-center justify-center">
                                                            <User className="w-3 h-3 text-[#525252]" />
                                                        </div>
                                                        <span className="text-[12px] text-[#ededed]">{doc.owner.name}</span>
                                                    </div>
                                                </td>
                                                <td className="px-3 py-2 text-[12px] text-[#a1a1a1]">{doc.owner.businessName}</td>
                                                <td className="px-3 py-2">
                                                    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${statusConfig.bg} ${statusConfig.color}`}>
                                                        <StatusIcon className="w-3 h-3" />
                                                        {doc.status}
                                                    </span>
                                                </td>
                                                <td className="px-3 py-2 text-[12px] text-[#525252]">{doc.source}</td>
                                                <td className="px-3 py-2 text-[12px] text-[#525252]">{doc.date}</td>
                                                <td className="px-3 py-2">
                                                    {statusConfig.action && (
                                                        <button
                                                            onClick={() => handleNotify(doc.id)}
                                                            disabled={notifying === doc.id}
                                                            className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium bg-[#262626] text-[#a1a1a1] hover:text-[#ededed] hover:bg-[#2e2e2e] disabled:opacity-50"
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
                        <div className="flex items-center justify-between mt-4 text-[12px] text-[#525252]">
                            <span>Showing 1-8 of 128 documents</span>
                            <div className="flex items-center gap-1">
                                <button className="px-2.5 py-1 rounded border border-[#2e2e2e] bg-[#1f1f1f] hover:border-[#3a3a3a]">Previous</button>
                                <button className="px-2.5 py-1 rounded border border-[#2e2e2e] bg-[#1f1f1f] hover:border-[#3a3a3a]">Next</button>
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            {/* Nav Link */}
            <div className="fixed bottom-4 right-4">
                <Link href="/enterprise-theme-2" className="px-3 py-1.5 rounded-md text-[12px] font-medium bg-[#262626] text-[#a1a1a1] hover:text-[#ededed] border border-[#2e2e2e] hover:border-[#3a3a3a]">
                    ← Back to Dashboard
                </Link>
            </div>
        </div>
    )
}
