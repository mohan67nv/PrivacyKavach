'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
    LayoutDashboard,
    FileStack,
    Bell,
    Users,
    Settings,
    Shield,
    LogOut,
    Menu,
    ChevronLeft,
    ChevronRight,
    Link as LinkIcon,
    FileCheck,
    Trash2,
    BarChart3,
    Award,
    Eye,
    Upload,
    MessageSquare,
    ClipboardCheck,
    FileText,
    X
} from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useSidebar } from './sidebar-context'

interface SidebarProps {
    userRole: 'ca' | 'staff' | 'business_owner' | 'solo'
    userName?: string
    userEmail?: string
}

export function Sidebar({ userRole, userName = 'John Doe', userEmail }: SidebarProps) {
    const { isCollapsed, toggleCollapsed } = useSidebar()
    const [isMobileOpen, setIsMobileOpen] = useState(false)
    const pathname = usePathname()
    const router = useRouter()

    const navigation = getNavigationForRole(userRole)

    return (
        <>
            {/* Mobile toggle */}
            <button
                className="fixed left-4 top-4 z-50 rounded-lg bg-white border border-gray-200 p-2 shadow-sm lg:hidden"
                onClick={() => setIsMobileOpen(!isMobileOpen)}
            >
                {isMobileOpen ? <X className="h-5 w-5 text-gray-600" /> : <Menu className="h-5 w-5 text-gray-600" />}
            </button>

            {/* Mobile overlay */}
            {isMobileOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/20 lg:hidden"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            {/* Sidebar - Light Theme */}
            <aside
                className={cn(
                    'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-gray-200 bg-white transition-all duration-300',
                    isCollapsed ? 'w-20' : 'w-64',
                    isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                )}
            >
                {/* Logo */}
                <div className={cn(
                    'flex h-16 items-center border-b border-gray-100 px-4',
                    isCollapsed ? 'justify-center' : 'gap-3 px-6'
                )}>
                    <Shield className="h-8 w-8 flex-shrink-0 text-emerald-500" />
                    {!isCollapsed && (
                        <div>
                            <span className="text-xl font-bold text-gray-900">Kavach</span>
                            <span className="ml-1 text-xs font-medium text-emerald-600">Portal</span>
                        </div>
                    )}
                </div>

                {/* Collapse toggle - visible on desktop */}
                <button
                    onClick={toggleCollapsed}
                    className="absolute -right-3 top-20 hidden rounded-full border border-gray-200 bg-white p-1.5 text-gray-400 shadow-sm transition hover:bg-gray-50 hover:text-gray-600 lg:flex"
                    title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                    {isCollapsed ? (
                        <ChevronRight className="h-4 w-4" />
                    ) : (
                        <ChevronLeft className="h-4 w-4" />
                    )}
                </button>

                {/* Role indicator */}
                {!isCollapsed && (
                    <div className="mx-4 mt-4 rounded-lg bg-gray-50 p-3">
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                            {getRoleLabel(userRole)}
                        </p>
                    </div>
                )}

                {/* Navigation */}
                <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                title={isCollapsed ? item.label : undefined}
                                className={cn(
                                    'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                                    isActive
                                        ? 'bg-emerald-50 text-emerald-700 border-l-2 border-emerald-500'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                                    isCollapsed && 'justify-center px-2'
                                )}
                            >
                                <item.icon className={cn(
                                    "h-5 w-5 flex-shrink-0",
                                    isActive ? 'text-emerald-600' : 'text-gray-400'
                                )} />
                                {!isCollapsed && (
                                    <>
                                        <span className="flex-1">{item.label}</span>
                                        {item.badge && (
                                            <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-xs text-slate-900">
                                                {item.badge}
                                            </span>
                                        )}
                                    </>
                                )}
                                {isCollapsed && item.badge && (
                                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-[10px] text-slate-900">
                                        {item.badge}
                                    </span>
                                )}
                            </Link>
                        )
                    })}
                </nav>

                {/* User section */}
                <div className="border-t border-gray-100 p-3">
                    <button
                        onClick={() => router.push('/dashboard/profile')}
                        className={cn(
                            'flex w-full items-center gap-3 rounded-lg p-2 transition hover:bg-gray-50',
                            isCollapsed && 'justify-center'
                        )}
                        title={isCollapsed ? userName : undefined}
                    >
                        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-600">
                            {userName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        {!isCollapsed && (
                            <div className="flex-1 text-left">
                                <p className="text-sm font-medium text-gray-900">{userName}</p>
                                <p className="text-xs text-gray-500">{getRoleLabel(userRole)}</p>
                            </div>
                        )}
                    </button>
                    {!isCollapsed && (
                        <button
                            onClick={() => {/* TODO: Sign out */ }}
                            className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-gray-500 transition hover:bg-gray-50 hover:text-gray-700"
                        >
                            <LogOut className="h-4 w-4" />
                            Sign Out
                        </button>
                    )}
                    {isCollapsed && (
                        <button
                            onClick={() => {/* TODO: Sign out */ }}
                            className="mt-2 flex w-full items-center justify-center rounded-lg p-2 text-gray-400 transition hover:bg-gray-50 hover:text-gray-600"
                            title="Sign Out"
                        >
                            <LogOut className="h-5 w-5" />
                        </button>
                    )}
                </div>
            </aside>
        </>
    )
}

function getNavigationForRole(role: string) {
    // CA Partner - Full Access
    if (role === 'ca') {
        return [
            { href: '/dashboard/ca', label: 'Overview', icon: LayoutDashboard },
            { href: '/dashboard/ca/clients', label: 'Clients', icon: Users },
            { href: '/dashboard/ca/team', label: 'Team', icon: Users },
            { href: '/dashboard/ca/upload-links', label: 'Upload Links', icon: LinkIcon },
            { href: '/dashboard/vault', label: 'Vault', icon: FileStack },
            { href: '/dashboard/ca/consent', label: 'Consent', icon: FileCheck },
            { href: '/dashboard/ca/erasure', label: 'Erasure Requests', icon: Trash2 },
            { href: '/dashboard/ca/reports', label: 'Reports', icon: BarChart3 },
            { href: '/dashboard/readiness', label: 'DPDP Readiness', icon: ClipboardCheck },
            { href: '/dashboard/privacy-policy', label: 'Privacy Policy', icon: FileText },
            { href: '/dashboard/certificates', label: 'Certificates', icon: Award },
            { href: '/dashboard/alerts', label: 'Alerts', icon: Bell, badge: '3' },
            { href: '/dashboard/settings', label: 'Settings', icon: Settings },
        ]
    }

    // Staff - Limited Access
    if (role === 'staff') {
        return [
            { href: '/dashboard/staff', label: 'Overview', icon: LayoutDashboard },
            { href: '/dashboard/staff/clients', label: 'My Clients', icon: Users },
            { href: '/dashboard/vault', label: 'Vault', icon: FileStack },
            { href: '/dashboard/staff/my-uploads', label: 'My Uploads', icon: Upload },
            { href: '/dashboard/staff/consent', label: 'Send Consent', icon: FileCheck },
            { href: '/dashboard/settings', label: 'Settings', icon: Settings },
        ]
    }

    // Business Owner - Mini Dashboard with CA Access Logs
    if (role === 'business_owner') {
        return [
            { href: '/dashboard/owner', label: 'Overview', icon: LayoutDashboard },
            { href: '/dashboard/owner/ca-access', label: 'CA Access Logs', icon: Eye },
            { href: '/dashboard/vault', label: 'My Vault', icon: FileStack },
            { href: '/dashboard/owner/customers', label: 'My Customers', icon: Users },
            { href: '/dashboard/owner/upload', label: 'Upload to CA', icon: Upload },
            { href: '/dashboard/owner/messages', label: 'Message CA', icon: MessageSquare },
            { href: '/dashboard/readiness', label: 'DPDP Readiness', icon: ClipboardCheck },
            { href: '/dashboard/privacy-policy', label: 'Privacy Policy', icon: FileText },
            { href: '/dashboard/certificates', label: 'Certificates', icon: Award },
            { href: '/dashboard/settings', label: 'Settings', icon: Settings },
        ]
    }

    // Solo Owner - Full Access
    return [
        { href: '/dashboard/solo', label: 'Overview', icon: LayoutDashboard },
        { href: '/dashboard/solo/customers', label: 'Customers', icon: Users },
        { href: '/dashboard/vault', label: 'Vault', icon: FileStack },
        { href: '/dashboard/solo/consent', label: 'Consent', icon: FileCheck },
        { href: '/dashboard/solo/erasure', label: 'Erasure Requests', icon: Trash2 },
        { href: '/dashboard/solo/reports', label: 'Reports', icon: BarChart3 },
        { href: '/dashboard/readiness', label: 'DPDP Readiness', icon: ClipboardCheck },
            { href: '/dashboard/privacy-policy', label: 'Privacy Policy', icon: FileText },
        { href: '/dashboard/certificates', label: 'Certificates', icon: Award },
        { href: '/dashboard/alerts', label: 'Alerts', icon: Bell, badge: '3' },
        { href: '/dashboard/settings', label: 'Settings', icon: Settings },
    ]
}

function getRoleLabel(role: string) {
    const labels: Record<string, string> = {
        ca: 'CA Partner',
        staff: 'Staff Member',
        business_owner: 'Business Owner',
        solo: 'Solo Owner',
    }
    return labels[role] || 'User'
}
