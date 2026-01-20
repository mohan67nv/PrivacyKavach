'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
    Shield, Lock, CheckCircle, ArrowRight, Users, Building2, Award,
    LayoutDashboard, FileStack, Bell, Settings, LogOut, Search,
    Download, Eye, AlertTriangle, TrendingUp, FileText, Phone,
    Mail, MoreVertical, Smartphone, Globe, ChevronLeft, ChevronRight,
    Fingerprint, Database, Key, Calendar, Clock, Plus,
    Home, FolderLock, UserCheck, BarChart3, Trash2, MessageSquare
} from 'lucide-react'

/**
 * =============================================================================
 * KAVACH ENTERPRISE THEME - PROFESSIONAL COLOR SYSTEM
 * =============================================================================
 * 
 * COLOR PALETTE - Designed for Trust, Security & Enterprise Feel:
 * 
 * PRIMARY COLORS:
 * - Deep Navy:      #0A1628 (Sidebar, headers - conveys trust/authority)
 * - Royal Blue:     #1E40AF (Primary buttons, active states)
 * - Ocean Blue:     #3B82F6 (Links, secondary CTAs)
 * 
 * ACCENT COLORS:
 * - Teal:           #0D9488 (Success, positive states)
 * - Amber:          #F59E0B (Warnings, attention)
 * - Rose:           #E11D48 (Errors, critical alerts)
 * 
 * NEUTRALS (Light Theme):
 * - Background:     #F8FAFC (Main background - subtle blue tint)
 * - Surface:        #FFFFFF (Cards, elevated surfaces)
 * - Border:         #E2E8F0 (Subtle borders)
 * - Text Primary:   #0F172A (Headings, important text)
 * - Text Secondary: #475569 (Body text)
 * - Text Muted:     #94A3B8 (Labels, placeholders)
 * 
 * This creates a professional, trustworthy aesthetic suitable for
 * enterprise compliance software handling sensitive data.
 * =============================================================================
 */

// Theme constants for consistency
const colors = {
    // Primary
    navy: '#0A1628',
    navyLight: '#1E293B',
    royalBlue: '#1E40AF',
    oceanBlue: '#3B82F6',
    
    // Accent
    teal: '#0D9488',
    tealLight: '#14B8A6',
    amber: '#F59E0B',
    rose: '#E11D48',
    
    // Neutrals
    background: '#F8FAFC',
    surface: '#FFFFFF',
    border: '#E2E8F0',
    borderLight: '#F1F5F9',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#94A3B8',
}

export default function EnterpriseThemePage() {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
    const [activeNav, setActiveNav] = useState('dashboard')
    const [searchQuery, setSearchQuery] = useState('')

    const navigation = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'vault', label: 'Document Vault', icon: FolderLock, badge: 3 },
        { id: 'clients', label: 'Clients', icon: Building2 },
        { id: 'consent', label: 'Consent Manager', icon: UserCheck },
        { id: 'reports', label: 'Reports & ROPA', icon: BarChart3 },
        { id: 'erasure', label: 'Erasure Requests', icon: Trash2, badge: 2 },
        { id: 'alerts', label: 'Alerts', icon: Bell },
        { id: 'settings', label: 'Settings', icon: Settings },
    ]

    const stats = [
        { label: 'Active Clients', value: '24', change: '+3 this month', icon: Building2, color: 'text-blue-600 bg-blue-50' },
        { label: 'Documents Secured', value: '1,847', change: '+156 this week', icon: FolderLock, color: 'text-teal-600 bg-teal-50' },
        { label: 'Compliance Score', value: '94%', change: '+2% from last audit', icon: Shield, color: 'text-emerald-600 bg-emerald-50' },
        { label: 'Pending Actions', value: '7', change: '3 urgent', icon: AlertTriangle, color: 'text-amber-600 bg-amber-50' },
    ]

    const clients = [
        { name: 'Sharma Electronics Pvt Ltd', gstin: '27AABCS1234B1Z5', compliance: 96, docs: 234, status: 'active', hasApp: true },
        { name: 'Patel Steel Works', gstin: '24AABCP5678D1Z2', compliance: 82, docs: 89, status: 'active', hasApp: false },
        { name: 'Gupta Healthcare', gstin: '29AABCG9012F1Z8', compliance: 98, docs: 312, status: 'active', hasApp: true },
        { name: 'Reddy Textiles', gstin: '36AABCR3456H1Z4', compliance: 71, docs: 67, status: 'attention', hasApp: false },
    ]

    const getComplianceColor = (score: number) => {
        if (score >= 90) return 'text-emerald-700 bg-emerald-100'
        if (score >= 75) return 'text-amber-700 bg-amber-100'
        return 'text-rose-700 bg-rose-100'
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            {/* ========== SIDEBAR ========== */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex flex-col transition-all duration-300 ${
                    sidebarCollapsed ? 'w-20' : 'w-64'
                }`}
                style={{ backgroundColor: colors.navy }}
            >
                {/* Logo */}
                <div className={`flex h-16 items-center border-b border-white/10 ${sidebarCollapsed ? 'justify-center px-2' : 'gap-3 px-6'}`}>
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-teal-500">
                        <Shield className="h-5 w-5 text-white" strokeWidth={2.5} />
                    </div>
                    {!sidebarCollapsed && (
                        <div>
                            <span className="text-lg font-bold text-white">Kavach</span>
                            <span className="ml-1.5 rounded bg-teal-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-teal-300">PORTAL</span>
                        </div>
                    )}
                </div>

                {/* Toggle Button */}
                <button
                    onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                    className="absolute -right-3 top-20 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 shadow-sm hover:text-slate-600"
                >
                    {sidebarCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
                </button>

                {/* Role Badge */}
                {!sidebarCollapsed && (
                    <div className="mx-4 mt-4 rounded-lg bg-white/5 p-3">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">CA Partner Account</p>
                    </div>
                )}

                {/* Navigation */}
                <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
                    {navigation.map((item) => {
                        const isActive = activeNav === item.id
                        return (
                            <button
                                key={item.id}
                                onClick={() => setActiveNav(item.id)}
                                className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                                    isActive
                                        ? 'bg-blue-600 text-white'
                                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                                } ${sidebarCollapsed ? 'justify-center' : ''}`}
                                title={sidebarCollapsed ? item.label : undefined}
                            >
                                <item.icon className={`h-5 w-5 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                                {!sidebarCollapsed && (
                                    <>
                                        <span className="flex-1 text-left">{item.label}</span>
                                        {item.badge && (
                                            <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-semibold text-white">
                                                {item.badge}
                                            </span>
                                        )}
                                    </>
                                )}
                                {sidebarCollapsed && item.badge && (
                                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">
                                        {item.badge}
                                    </span>
                                )}
                            </button>
                        )
                    })}
                </nav>

                {/* User Section */}
                <div className="border-t border-white/10 p-3">
                    <div className={`flex items-center gap-3 rounded-lg p-2 hover:bg-white/5 cursor-pointer ${sidebarCollapsed ? 'justify-center' : ''}`}>
                        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-teal-500 text-sm font-bold text-white">
                            AS
                        </div>
                        {!sidebarCollapsed && (
                            <div className="flex-1">
                                <p className="text-sm font-medium text-white">Anil Sharma, CA</p>
                                <p className="text-xs text-slate-400">CA Partner</p>
                            </div>
                        )}
                    </div>
                    {!sidebarCollapsed && (
                        <button className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-slate-400 hover:bg-white/5 hover:text-white">
                            <LogOut className="h-4 w-4" />
                            Sign Out
                        </button>
                    )}
                </div>
            </aside>

            {/* ========== MAIN CONTENT ========== */}
            <main className={`min-h-screen transition-all duration-300 ${sidebarCollapsed ? 'ml-20' : 'ml-64'}`}>
                {/* Top Header Bar */}
                <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur-sm">
                    <div className="flex h-16 items-center justify-between px-8">
                        {/* Search */}
                        <div className="relative w-96">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search clients, documents, or reports..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                            />
                        </div>

                        {/* Right Actions */}
                        <div className="flex items-center gap-4">
                            <button className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700">
                                <Bell className="h-5 w-5" />
                                <span className="absolute right-1 top-1 flex h-2 w-2">
                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                                    <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
                                </span>
                            </button>
                            <div className="h-6 w-px bg-slate-200" />
                            <span className="text-sm text-slate-500">
                                <Calendar className="mr-1.5 inline h-4 w-4" />
                                {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                            </span>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <div className="p-8">
                    {/* Page Header */}
                    <div className="mb-8 flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900">CA Partner Dashboard</h1>
                            <p className="mt-1 text-slate-500">Manage DPDP compliance for all your client businesses</p>
                        </div>
                        <div className="flex gap-3">
                            <button className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
                                <Download className="h-4 w-4" />
                                Export All
                            </button>
                            <button className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700">
                                <Plus className="h-4 w-4" />
                                Add Client
                            </button>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {stats.map((stat, index) => (
                            <div
                                key={index}
                                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                            >
                                <div className="flex items-center justify-between">
                                    <div className={`rounded-lg p-2.5 ${stat.color}`}>
                                        <stat.icon className="h-5 w-5" />
                                    </div>
                                    <span className="text-xs font-medium text-emerald-600">{stat.change}</span>
                                </div>
                                <div className="mt-4">
                                    <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                                    <p className="text-sm text-slate-500">{stat.label}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Clients Section */}
                    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-100 px-6 py-4">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-semibold text-slate-900">Your Clients</h2>
                                <div className="flex gap-2">
                                    {['All', 'Kavach App', 'Web Only', 'Needs Attention'].map((filter, i) => (
                                        <button
                                            key={filter}
                                            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                                i === 0
                                                    ? 'bg-blue-600 text-white'
                                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                            }`}
                                        >
                                            {filter}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Client List */}
                        <div className="divide-y divide-slate-100">
                            {clients.map((client, index) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 text-lg font-bold text-slate-600">
                                            {client.name[0]}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-semibold text-slate-900">{client.name}</h3>
                                                {client.status === 'attention' && (
                                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                                                        Needs Attention
                                                    </span>
                                                )}
                                                {client.hasApp ? (
                                                    <span className="flex items-center gap-1 rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-semibold text-teal-700">
                                                        <Smartphone className="h-3 w-3" />
                                                        Kavach App
                                                    </span>
                                                ) : (
                                                    <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                                        <Globe className="h-3 w-3" />
                                                        Web Only
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-0.5 text-sm text-slate-500">{client.gstin}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-8">
                                        <div className="text-center">
                                            <span className={`inline-block rounded-lg px-3 py-1 text-sm font-bold ${getComplianceColor(client.compliance)}`}>
                                                {client.compliance}%
                                            </span>
                                            <p className="mt-1 text-xs text-slate-500">Compliance</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-lg font-bold text-slate-900">{client.docs}</p>
                                            <p className="text-xs text-slate-500">Documents</p>
                                        </div>
                                        <button className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200">
                                            <Eye className="h-4 w-4" />
                                            View
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="mt-8 grid gap-6 lg:grid-cols-3">
                        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="rounded-lg bg-blue-100 p-2.5">
                                    <FileText className="h-5 w-5 text-blue-600" />
                                </div>
                                <h3 className="font-semibold text-slate-900">Quick Actions</h3>
                            </div>
                            <div className="space-y-2">
                                {['Generate ROPA Report', 'Send Consent Reminders', 'Schedule Audit', 'Export Compliance Data'].map((action) => (
                                    <button
                                        key={action}
                                        className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                    >
                                        {action}
                                        <ArrowRight className="h-4 w-4 text-slate-400" />
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="rounded-lg bg-amber-100 p-2.5">
                                    <AlertTriangle className="h-5 w-5 text-amber-600" />
                                </div>
                                <h3 className="font-semibold text-slate-900">Recent Alerts</h3>
                            </div>
                            <div className="space-y-3">
                                {[
                                    { text: 'Consent declined - Sharma Electronics', time: '2 min ago', type: 'warning' },
                                    { text: 'New erasure request received', time: '1 hour ago', type: 'info' },
                                    { text: 'Monthly report ready', time: '3 hours ago', type: 'success' },
                                ].map((alert, i) => (
                                    <div key={i} className="flex items-start gap-3 rounded-lg bg-slate-50 p-3">
                                        <div className={`mt-0.5 h-2 w-2 rounded-full ${
                                            alert.type === 'warning' ? 'bg-amber-500' :
                                            alert.type === 'success' ? 'bg-emerald-500' : 'bg-blue-500'
                                        }`} />
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-slate-700">{alert.text}</p>
                                            <p className="text-xs text-slate-500">{alert.time}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="rounded-lg bg-teal-100 p-2.5">
                                    <TrendingUp className="h-5 w-5 text-teal-600" />
                                </div>
                                <h3 className="font-semibold text-slate-900">This Week</h3>
                            </div>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-slate-600">Documents Scanned</span>
                                    <span className="font-semibold text-slate-900">156</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-slate-600">Consents Collected</span>
                                    <span className="font-semibold text-slate-900">89</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-slate-600">Auto-Wiped</span>
                                    <span className="font-semibold text-slate-900">42</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-slate-600">Erasure Completed</span>
                                    <span className="font-semibold text-slate-900">3</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Navigation to other sample pages */}
            <div className="fixed bottom-6 right-6 flex flex-col gap-2">
                <Link
                    href="/enterprise-theme/vault"
                    className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-lg hover:bg-slate-800"
                >
                    View Vault Page →
                </Link>
                <Link
                    href="/enterprise-theme/login"
                    className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-lg hover:bg-slate-800"
                >
                    View Login Page →
                </Link>
            </div>
        </div>
    )
}
