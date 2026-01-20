'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
    Shield, LayoutDashboard, Users, FileStack, Bell,
    Settings, Search, ChevronDown, Plus, MoreVertical,
    FileCheck, BarChart3, Trash2, Award, Upload, Eye,
    Download, Clock, CheckCircle, XCircle,
    AlertTriangle, TrendingUp, Smartphone, Globe, Building2,
    ChevronLeft, ChevronRight, LogOut, Link as LinkIcon, HelpCircle,
    Phone, Mail, User, Sun, Moon, Monitor, Palette
} from 'lucide-react'

/**
 * KAVACH ENTERPRISE THEME 2 - CA PARTNER DASHBOARD
 * 
 * Theme Options:
 * - dark: True dark (#171717)
 * - light: Clean white
 * - classic-dark: Softer dark (#1a1a2e)
 * - system: Follow OS preference
 * - ghost: Ghost white (#E8ECF0)
 */

type Theme = 'dark' | 'light' | 'system' | 'ghost'

const themeConfig = {
    dark: {
        bg: '#171717',
        surface: '#1f1f1f',
        surfaceAlt: '#1a1a1a',
        border: '#2e2e2e',
        borderHover: '#3a3a3a',
        textPrimary: '#ededed',
        textSecondary: '#a1a1a1',
        textMuted: '#525252',
        accent: '#3ecf8e',
    },
    light: {
        bg: '#ffffff',
        surface: '#f8f9fa',
        surfaceAlt: '#f1f3f5',
        border: '#e9ecef',
        borderHover: '#dee2e6',
        textPrimary: '#212529',
        textSecondary: '#495057',
        textMuted: '#868e96',
        accent: '#10b981',
    },
    ghost: {
        bg: '#E8ECF0',
        surface: '#ffffff',
        surfaceAlt: '#f5f7f9',
        border: '#d1d5db',
        borderHover: '#9ca3af',
        textPrimary: '#1f2937',
        textSecondary: '#4b5563',
        textMuted: '#9ca3af',
        accent: '#10b981',
    },
}

interface ClientBusiness {
    id: string
    name: string
    gstin: string
    industry: string
    compliance: number
    vaulted: number
    pending: number
    consents: number
    lastActive: string
    status: 'active' | 'pending' | 'inactive'
    hasKavachApp: boolean
    primaryContact: {
        name: string
        phone: string
        email: string
    }
}

export default function EnterpriseTheme2Page() {
    const [activeNav, setActiveNav] = useState('overview')
    const [isCollapsed, setIsCollapsed] = useState(false)
    const [filterStatus, setFilterStatus] = useState<'all' | 'kavach' | 'non-kavach' | 'pending'>('all')
    const [searchQuery, setSearchQuery] = useState('')
    const [theme, setTheme] = useState<Theme>('dark')
    const [showProfileMenu, setShowProfileMenu] = useState(false)
    const [showThemeMenu, setShowThemeMenu] = useState(false)

    // Get current theme colors
    const getThemeColors = () => {
        if (theme === 'system') {
            // In real app, detect system preference
            return themeConfig.dark
        }
        return themeConfig[theme]
    }
    const colors = getThemeColors()
    const isDark = theme === 'dark' || theme === 'system'

    // Real Kavach navigation (CA Partner view)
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

    // Real client data from Kavach CA Dashboard
    const clients: ClientBusiness[] = [
        {
            id: '1', name: 'Sharma Electronics Pvt Ltd', gstin: '27AABCS1234B1Z5', industry: 'Retail',
            compliance: 92, vaulted: 156, pending: 3, consents: 148, lastActive: '2 hours ago',
            status: 'active', hasKavachApp: true,
            primaryContact: { name: 'Rajesh Sharma', phone: '+91 98765 43210', email: 'rajesh@sharmaelectronics.in' }
        },
        {
            id: '2', name: 'Patel Steel Works', gstin: '24AABCP5678D1Z2', industry: 'Manufacturing',
            compliance: 78, vaulted: 89, pending: 12, consents: 72, lastActive: '1 day ago',
            status: 'active', hasKavachApp: false,
            primaryContact: { name: 'Mehul Patel', phone: '+91 87654 32109', email: 'mehul@patelsteel.com' }
        },
        {
            id: '3', name: 'Gupta Healthcare', gstin: '29AABCG9012F1Z8', industry: 'Healthcare',
            compliance: 95, vaulted: 234, pending: 1, consents: 198, lastActive: '5 mins ago',
            status: 'active', hasKavachApp: true,
            primaryContact: { name: 'Dr. Vinay Gupta', phone: '+91 76543 21098', email: 'vinay@guptahealthcare.in' }
        },
        {
            id: '4', name: 'Reddy Textiles', gstin: '36AABCR3456H1Z4', industry: 'Textiles',
            compliance: 65, vaulted: 45, pending: 28, consents: 32, lastActive: '3 days ago',
            status: 'active', hasKavachApp: false,
            primaryContact: { name: 'Suresh Reddy', phone: '+91 65432 10987', email: 'suresh@reddytextiles.com' }
        },
        {
            id: '5', name: 'Kumar Traders', gstin: '07AABCN7890J1Z6', industry: 'NBFC',
            compliance: 0, vaulted: 0, pending: 0, consents: 0, lastActive: 'Never',
            status: 'pending', hasKavachApp: false,
            primaryContact: { name: 'Amit Singh', phone: '+91 54321 09876', email: 'amit@kumartraders.com' }
        },
    ]

    // Filter clients
    const filteredClients = clients.filter(client => {
        const matchesSearch = client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            client.gstin.toLowerCase().includes(searchQuery.toLowerCase())
        let matchesFilter = true
        if (filterStatus === 'kavach') matchesFilter = client.hasKavachApp
        else if (filterStatus === 'non-kavach') matchesFilter = !client.hasKavachApp
        else if (filterStatus === 'pending') matchesFilter = client.status === 'pending'
        return matchesSearch && matchesFilter
    })

    // Aggregate stats
    const totalStats = {
        clients: clients.filter(c => c.status === 'active').length,
        kavachClients: clients.filter(c => c.hasKavachApp).length,
        totalVaulted: clients.reduce((sum, c) => sum + c.vaulted, 0),
        totalPending: clients.reduce((sum, c) => sum + c.pending, 0),
        totalConsents: clients.reduce((sum, c) => sum + c.consents, 0),
        avgCompliance: Math.round(clients.filter(c => c.status === 'active').reduce((sum, c) => sum + c.compliance, 0) / clients.filter(c => c.status === 'active').length),
    }

    const getComplianceColor = (score: number) => {
        if (score >= 90) return 'text-[#3ecf8e] bg-[#3ecf8e15]'
        if (score >= 70) return 'text-amber-400 bg-amber-500/10'
        if (score > 0) return 'text-rose-400 bg-rose-500/10'
        return 'text-[#525252] bg-[#262626]'
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'active': return 'bg-[#3ecf8e15] text-[#3ecf8e]'
            case 'pending': return 'bg-amber-500/10 text-amber-400'
            default: return 'bg-[#262626] text-[#525252]'
        }
    }

    return (
        <div className="min-h-screen flex" style={{ backgroundColor: colors.bg, color: colors.textPrimary }}>
            {/* Click outside to close menus */}
            {(showProfileMenu || showThemeMenu) && (
                <div className="fixed inset-0 z-40" onClick={() => { setShowProfileMenu(false); setShowThemeMenu(false); }} />
            )}

            {/* ========== SIDEBAR (FIXED) ========== */}
            <div className={`${isCollapsed ? 'w-[60px]' : 'w-[220px]'} flex-shrink-0 border-r flex flex-col transition-all duration-200 fixed inset-y-0 left-0 z-30`}
                style={{ borderColor: colors.border, backgroundColor: colors.bg }}>
                {/* Logo */}
                <div className={`h-12 flex items-center border-b ${isCollapsed ? 'justify-center px-2' : 'px-4 gap-2'}`} style={{ borderColor: colors.border }}>
                    <div className="w-7 h-7 rounded-md bg-gradient-to-br from-[#3ecf8e] to-[#249f6b] flex items-center justify-center flex-shrink-0">
                        <Shield className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
                    </div>
                    {!isCollapsed && (
                        <span className="text-[14px] font-semibold" style={{ color: colors.textPrimary }}>Kavach</span>
                    )}
                </div>

                {/* Collapse Toggle */}
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className={`absolute ${isCollapsed ? 'right-[-12px]' : 'right-[-12px]'} top-14 w-6 h-6 rounded-full border flex items-center justify-center z-40 hover:opacity-80 transition-opacity`}
                    style={{ borderColor: colors.border, backgroundColor: colors.bg, color: colors.textMuted }}
                >
                    {isCollapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
                </button>

                {/* Role indicator */}
                {!isCollapsed && (
                    <div className="mx-3 mt-3 px-2 py-1.5 rounded" style={{ backgroundColor: colors.surface }}>
                        <p className="text-[10px] font-medium uppercase tracking-wider" style={{ color: colors.textMuted }}>CA Partner</p>
                    </div>
                )}

                {/* Main Navigation */}
                <nav className="flex-1 py-2 overflow-y-auto">
                    <div className="px-2">
                        {mainNav.map((item) => (
                            <Link
                                key={item.id}
                                href={item.href}
                                onClick={() => setActiveNav(item.id)}
                                className={`w-full flex items-center gap-2 px-2 py-[6px] rounded-md text-[13px] transition-colors ${isCollapsed ? 'justify-center' : ''}`}
                                style={{
                                    backgroundColor: activeNav === item.id ? colors.surface : 'transparent',
                                    color: activeNav === item.id ? colors.textPrimary : colors.textSecondary,
                                }}
                                title={isCollapsed ? item.label : undefined}
                            >
                                <item.icon className="w-4 h-4 flex-shrink-0" />
                                {!isCollapsed && <span>{item.label}</span>}
                            </Link>
                        ))}
                    </div>

                    <div className="my-2 mx-3 border-t" style={{ borderColor: colors.border }} />

                    <div className="px-2">
                        {secondaryNav.map((item) => (
                            <button
                                key={item.id}
                                className={`w-full flex items-center gap-2 px-2 py-[6px] rounded-md text-[13px] relative ${isCollapsed ? 'justify-center' : ''}`}
                                style={{ color: colors.textSecondary }}
                                title={isCollapsed ? item.label : undefined}
                            >
                                <item.icon className="w-4 h-4 flex-shrink-0" />
                                {!isCollapsed && (
                                    <>
                                        <span className="flex-1 text-left">{item.label}</span>
                                        {item.badge && (
                                            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium"
                                                style={{ backgroundColor: `${colors.accent}20`, color: colors.accent }}>
                                                {item.badge}
                                            </span>
                                        )}
                                    </>
                                )}
                                {isCollapsed && item.badge && (
                                    <span className="absolute -right-1 -top-1 w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-medium"
                                        style={{ backgroundColor: colors.accent, color: colors.bg }}>
                                        {item.badge}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </nav>

                {/* Help link at bottom (no user section - moved to header) */}
                <div className="border-t p-2" style={{ borderColor: colors.border }}>
                    <button className={`w-full flex items-center gap-2 px-2 py-[6px] rounded-md text-[12px] hover:bg-[${colors.surface}] ${isCollapsed ? 'justify-center' : ''}`}
                        style={{ color: colors.textMuted }}
                    >
                        <HelpCircle className="w-3.5 h-3.5" />
                        {!isCollapsed && <span>Help & Support</span>}
                    </button>
                </div>
            </div>

            {/* ========== MAIN CONTENT ========== */}
            <div className={`flex-1 flex flex-col min-w-0 ${isCollapsed ? 'ml-[60px]' : 'ml-[220px]'} transition-all duration-200`}>
                {/* Top Bar (FIXED) */}
                <header className="h-[45px] flex-shrink-0 border-b flex items-center justify-between px-4 sticky top-0 z-20" style={{ borderColor: colors.border, backgroundColor: colors.bg }}>
                    <div className="flex items-center gap-2 text-[13px]" style={{ color: colors.textPrimary }}>
                        <span>CA Partner Dashboard</span>
                    </div>
                    <div className="flex items-center gap-2">
                        {/* Search */}
                        <button className="flex items-center gap-2 px-2.5 py-1 rounded-md border text-[13px]"
                            style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textMuted }}>
                            <Search className="w-3.5 h-3.5" />
                            <span>Search...</span>
                            <kbd className="px-1 py-0.5 rounded text-[10px] ml-4" style={{ backgroundColor: colors.surfaceAlt }}>⌘K</kbd>
                        </button>

                        {/* Notifications */}
                        <button className="w-7 h-7 rounded-md flex items-center justify-center relative" style={{ color: colors.textMuted }}>
                            <Bell className="w-4 h-4" />
                            <span className="absolute -right-0.5 -top-0.5 w-3.5 h-3.5 rounded-full text-[8px] flex items-center justify-center font-bold"
                                style={{ backgroundColor: colors.accent, color: colors.bg }}>3</span>
                        </button>

                        {/* Help */}
                        <button className="w-7 h-7 rounded-md flex items-center justify-center" style={{ color: colors.textMuted }}>
                            <HelpCircle className="w-4 h-4" />
                        </button>

                        {/* Profile Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => { setShowProfileMenu(!showProfileMenu); setShowThemeMenu(false); }}
                                className="w-8 h-8 rounded-full flex items-center justify-center overflow-hidden border-2 hover:opacity-80 transition-opacity"
                                style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                            >
                                <img
                                    src="https://api.dicebear.com/7.x/avataaars/svg?seed=ArunKumar"
                                    alt="Profile"
                                    className="w-full h-full object-cover"
                                />
                            </button>

                            {/* Profile Menu Dropdown */}
                            {showProfileMenu && (
                                <div className="absolute right-0 top-10 w-56 rounded-lg border shadow-xl z-50 py-2"
                                    style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
                                    {/* User Info */}
                                    <div className="px-3 py-2 border-b" style={{ borderColor: colors.border }}>
                                        <p className="text-[13px] font-medium" style={{ color: colors.textPrimary }}>mohan67nv</p>
                                        <p className="text-[11px]" style={{ color: colors.textMuted }}>mohanan.venkatesha@gmail.com</p>
                                    </div>

                                    {/* Menu Items */}
                                    <div className="py-1">
                                        <button className="w-full flex items-center gap-2 px-3 py-2 text-[12px] hover:bg-opacity-50 transition-colors"
                                            style={{ color: colors.textSecondary }}>
                                            <Settings className="w-4 h-4" />
                                            Account preferences
                                        </button>
                                        <button className="w-full flex items-center gap-2 px-3 py-2 text-[12px] hover:bg-opacity-50 transition-colors"
                                            style={{ color: colors.textSecondary }}>
                                            <Eye className="w-4 h-4" />
                                            Feature previews
                                        </button>
                                    </div>

                                    {/* Theme Section */}
                                    <div className="py-1 border-t" style={{ borderColor: colors.border }}>
                                        <p className="px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider" style={{ color: colors.textMuted }}>Theme</p>
                                        {[
                                            { id: 'dark', label: 'Dark', icon: Moon },
                                            { id: 'light', label: 'Light', icon: Sun },
                                            { id: 'ghost', label: 'Ghost White', icon: Sun },
                                            { id: 'system', label: 'System', icon: Monitor },
                                        ].map((t) => (
                                            <button
                                                key={t.id}
                                                onClick={() => { setTheme(t.id as Theme); }}
                                                className="w-full flex items-center gap-2 px-3 py-2 text-[12px] hover:bg-opacity-50 transition-colors"
                                                style={{ color: theme === t.id ? colors.accent : colors.textSecondary }}
                                            >
                                                <t.icon className="w-4 h-4" />
                                                {t.label}
                                                {theme === t.id && (
                                                    <span className="ml-auto w-2 h-2 rounded-full" style={{ backgroundColor: colors.accent }} />
                                                )}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Logout */}
                                    <div className="py-1 border-t" style={{ borderColor: colors.border }}>
                                        <button className="w-full flex items-center gap-2 px-3 py-2 text-[12px] hover:bg-opacity-50 transition-colors"
                                            style={{ color: colors.textSecondary }}>
                                            <LogOut className="w-4 h-4" />
                                            Log out
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Content Area */}
                <main className="flex-1 overflow-auto" style={{ backgroundColor: colors.bg }}>
                    <div className="px-6 py-4">
                        {/* Page Header */}
                        <div className="flex items-center justify-between mb-5">
                            <div>
                                <h1 className="text-[18px] font-medium" style={{ color: colors.textPrimary }}>CA Partner Dashboard</h1>
                                <p className="text-[12px] mt-0.5" style={{ color: colors.textMuted }}>
                                    Manage DPDP compliance for all your client businesses
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-[12px]"
                                    style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textSecondary }}>
                                    <Download className="w-3.5 h-3.5" />
                                    Export All
                                </button>
                                <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12px] font-medium"
                                    style={{ backgroundColor: colors.accent, color: colors.bg }}>
                                    <Plus className="w-3.5 h-3.5" />
                                    Add Client
                                </button>
                            </div>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-5 gap-3 mb-5">
                            <StatCard icon={Building2} label="Active Clients" value={totalStats.clients} color={colors.accent} theme={colors} />
                            <StatCard icon={Smartphone} label="With Kavach App" value={totalStats.kavachClients} color="#a78bfa" theme={colors} />
                            <StatCard icon={TrendingUp} label="Avg Compliance" value={`${totalStats.avgCompliance}%`} color="#60a5fa" theme={colors} />
                            <StatCard icon={FileCheck} label="Total Consents" value={totalStats.totalConsents} color="#22d3d1" theme={colors} />
                            <StatCard icon={AlertTriangle} label="Pending Actions" value={totalStats.totalPending} color="#fbbf24" theme={colors} />
                        </div>

                        {/* Search & Filters */}
                        <div className="flex items-center gap-3 mb-4">
                            <div className="relative flex-1 max-w-sm">
                                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: colors.textMuted }} />
                                <input
                                    type="text"
                                    placeholder="Search clients by name or GSTIN..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full h-8 pl-8 pr-3 rounded-md border text-[12px] focus:outline-none"
                                    style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary }}
                                />
                            </div>
                            <div className="flex gap-1">
                                {(['all', 'kavach', 'non-kavach', 'pending'] as const).map((status) => (
                                    <button
                                        key={status}
                                        onClick={() => setFilterStatus(status)}
                                        className="px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-colors border"
                                        style={{
                                            backgroundColor: filterStatus === status ? colors.accent : colors.surface,
                                            color: filterStatus === status ? colors.bg : colors.textSecondary,
                                            borderColor: filterStatus === status ? colors.accent : colors.border,
                                        }}
                                    >
                                        {status === 'kavach' ? '📱 Kavach' : status === 'non-kavach' ? '🌐 Web Only' : status.charAt(0).toUpperCase() + status.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Clients List Header */}
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="text-[13px] font-medium" style={{ color: colors.textPrimary }}>Your Clients ({filteredClients.length})</h2>
                        </div>

                        {/* Client Cards */}
                        <div className="space-y-2">
                            {filteredClients.map((client) => (
                                <div
                                    key={client.id}
                                    className="rounded-lg border p-4 transition-colors"
                                    style={{ borderColor: colors.border, backgroundColor: colors.surfaceAlt }}
                                >
                                    <div className="flex items-center justify-between">
                                        {/* Client Info */}
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-[14px] font-semibold"
                                                style={{ backgroundColor: `${colors.accent}20`, color: colors.accent }}>
                                                {client.name[0]}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[13px] font-medium" style={{ color: colors.textPrimary }}>{client.name}</span>
                                                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${getStatusBadge(client.status)}`}>
                                                        {client.status}
                                                    </span>
                                                    {client.hasKavachApp ? (
                                                        <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-violet-500/10 text-violet-400">
                                                            <Smartphone className="w-3 h-3" />
                                                            Kavach App
                                                        </span>
                                                    ) : (
                                                        <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium"
                                                            style={{ backgroundColor: colors.surface, color: colors.textMuted }}>
                                                            <Globe className="w-3 h-3" />
                                                            Web Only
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 mt-0.5 text-[11px]" style={{ color: colors.textMuted }}>
                                                    <span>{client.gstin}</span>
                                                    <span>•</span>
                                                    <span>{client.industry}</span>
                                                    <span>•</span>
                                                    <span>Last active: {client.lastActive}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Stats & Actions */}
                                        <div className="flex items-center gap-6">
                                            {/* Compliance */}
                                            <div className="text-center">
                                                <span className={`inline-flex px-2 py-0.5 rounded text-[13px] font-semibold ${getComplianceColor(client.compliance)}`}>
                                                    {client.compliance > 0 ? `${client.compliance}%` : 'N/A'}
                                                </span>
                                                <p className="text-[10px] mt-0.5" style={{ color: colors.textMuted }}>Compliance</p>
                                            </div>

                                            {/* Vaulted */}
                                            <div className="text-center">
                                                <p className="text-[13px] font-semibold" style={{ color: colors.textPrimary }}>{client.vaulted}</p>
                                                <p className="text-[10px]" style={{ color: colors.textMuted }}>Vaulted</p>
                                            </div>

                                            {/* Consents */}
                                            <div className="text-center">
                                                <p className="text-[13px] font-semibold" style={{ color: colors.textPrimary }}>{client.consents}</p>
                                                <p className="text-[10px]" style={{ color: colors.textMuted }}>Consents</p>
                                            </div>

                                            {/* Pending */}
                                            <div className="text-center">
                                                <p className={`text-[13px] font-semibold ${client.pending > 0 ? 'text-amber-400' : ''}`}
                                                    style={{ color: client.pending > 0 ? undefined : colors.textMuted }}>
                                                    {client.pending}
                                                </p>
                                                <p className="text-[10px]" style={{ color: colors.textMuted }}>Pending</p>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex items-center gap-1">
                                                <button className="w-7 h-7 rounded flex items-center justify-center" style={{ color: colors.textMuted }}>
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                <button className="w-7 h-7 rounded flex items-center justify-center" style={{ color: colors.textMuted }}>
                                                    <MoreVertical className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </main>
            </div>

            {/* Quick Links */}
            <div className="fixed bottom-4 right-4 flex gap-2">
                <Link
                    href="/enterprise-theme-2/vault"
                    className="px-3 py-1.5 rounded-md text-[12px] font-medium border"
                    style={{ backgroundColor: colors.surface, color: colors.textSecondary, borderColor: colors.border }}
                >
                    View Vault →
                </Link>
                <Link
                    href="/enterprise-theme-2/login"
                    className="px-3 py-1.5 rounded-md text-[12px] font-medium border"
                    style={{ backgroundColor: colors.surface, color: colors.textSecondary, borderColor: colors.border }}
                >
                    View Login →
                </Link>
            </div>
        </div>
    )
}

// Stat Card Component with theme support
function StatCard({ icon: Icon, label, value, color, theme }: { icon: any; label: string; value: string | number; color: string; theme: any }) {
    return (
        <div className="rounded-lg border p-3" style={{ borderColor: theme.border, backgroundColor: theme.surfaceAlt }}>
            <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
                    <Icon className="w-4 h-4" style={{ color }} />
                </div>
            </div>
            <p className="text-[18px] font-semibold" style={{ color: theme.textPrimary }}>{value}</p>
            <p className="text-[11px]" style={{ color: theme.textMuted }}>{label}</p>
        </div>
    )
}
