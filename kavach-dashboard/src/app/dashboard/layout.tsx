'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { 
    Shield, LayoutDashboard, Users, FileStack, Settings, Bell,
    ChevronDown, LogOut, User, Moon, Sun, Monitor, Palette,
    Menu, X, ChevronLeft, ChevronRight, Link as LinkIcon,
    FileCheck, Trash2, BarChart3, Award, Eye, Upload, MessageSquare,
    Briefcase, Sunrise, Sparkles
} from 'lucide-react'
import { useTheme, sidebarColors, meridianSidebarColors, type Theme } from '@/lib/theme-context'
import { createClient } from '@/lib/supabase/client'
import SessionIdleGuard, { KEEP_SIGNED_IN_STORAGE_KEY } from '@/components/SessionIdleGuard'
import { SkipLink } from '@/components/a11y/SkipLink'
import { AskSuretySidebar } from '@/components/layout/AskSuretySidebar'

// Role types - matches V2 spec (profiles.user_type, auto-synced from
// profiles.role by the sync_user_type trigger in 015_v2_schema_upgrades.sql)
type UserRole = 'ca' | 'staff' | 'business_owner' | 'solo'

const roleLabels: Record<UserRole, string> = {
    ca: 'CA Partner',
    staff: 'Staff Member',
    business_owner: 'Business Owner',
    solo: 'Solo Owner',
}

export default function PortalLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const { theme, setTheme, colors, isDark } = useTheme()
    const pathname = usePathname()
    const router = useRouter()
    const supabase = createClient()

    // The dark-ink rail only reads well against a light canvas -- in the
    // Dark theme itself (canvas already near-black) it looked odd, so Dark
    // keeps its original sidebar treatment (plain surface/border colors)
    // while every other theme gets the ink rail. Meridian is the deliberate
    // exception: its design calls for a white rail with a soft sage active
    // pill and dark text (see meridianSidebarColors), not the ink rail.
    const isMeridian = theme === 'meridian'
    const sidebar = isDark
        ? {
            bg: colors.surface,
            border: colors.border,
            logoText: colors.textPrimary,
            subtleText: colors.textMuted,
            collapseIcon: colors.textSecondary,
            inactiveText: colors.textSecondary,
            inactiveIcon: colors.textMuted,
            activeText: colors.textPrimary,
            navActiveBg: colors.surfaceAlt,
            roleBoxBg: colors.surfaceAlt,
        }
        : isMeridian
        ? {
            bg: meridianSidebarColors.bg,
            border: meridianSidebarColors.border,
            logoText: meridianSidebarColors.textActive,
            subtleText: meridianSidebarColors.textMuted,
            collapseIcon: meridianSidebarColors.textMuted,
            inactiveText: meridianSidebarColors.inactiveText,
            inactiveIcon: meridianSidebarColors.inactiveIcon,
            activeText: meridianSidebarColors.textActive,
            navActiveBg: meridianSidebarColors.activePill,
            roleBoxBg: meridianSidebarColors.roleBoxBg,
        }
        : {
            bg: sidebarColors.bg,
            border: sidebarColors.border,
            logoText: sidebarColors.textActive,
            subtleText: sidebarColors.textMuted,
            collapseIcon: sidebarColors.textMuted,
            inactiveText: sidebarColors.textMuted,
            inactiveIcon: sidebarColors.textMuted,
            activeText: sidebarColors.textActive,
            navActiveBg: `${colors.accent}29`,
            roleBoxBg: 'rgba(255, 255, 255, 0.06)',
        }

    const handleSignOut = async () => {
        localStorage.removeItem(KEEP_SIGNED_IN_STORAGE_KEY)
        await supabase.auth.signOut()
        router.push('/login')
    }

    // Sidebar state
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [askSuretyOpen, setAskSuretyOpen] = useState(false)

    // Profile dropdown state
    const [profileOpen, setProfileOpen] = useState(false)
    const profileRef = useRef<HTMLDivElement>(null)

    // Real signed-in profile -- this used to be a demo role switcher with
    // four hardcoded fake identities (Anil Sharma/Priya Patel/Rajesh Kumar/
    // Amit Singh) persisted in localStorage. user_type is auto-synced from
    // profiles.role by a DB trigger (sync_user_type in
    // 015_v2_schema_upgrades.sql) and already matches this file's UserRole
    // type exactly ('ca' | 'staff' | 'business_owner' | 'solo').
    const [profile, setProfile] = useState<{ name: string; label: string; email: string; role: UserRole } | null>(null)

    useEffect(() => {
        let cancelled = false
        async function loadProfile() {
            try {
                const { data: { user }, error } = await supabase.auth.getUser()
                
                if (error && error.name !== 'AuthSessionMissingError') {
                    console.warn('Auth check error:', error.message)
                }

                if (!user) {
                    if (process.env.NODE_ENV === 'development') {
                        setProfile({
                            name: 'Developer Mode',
                            email: 'dev@localhost',
                            role: 'ca',
                            label: 'CA Partner (Dev Mode)',
                        })
                        return
                    }
                    if (!cancelled) router.push('/login')
                    return
                }

                const { data } = await supabase
                    .from('profiles')
                    .select('full_name, email, user_type')
                    .eq('id', user.id)
                    .single()

                if (cancelled) return
                const role = (data?.user_type as UserRole) || 'solo'
                setProfile({
                    name: data?.full_name || user.email || 'Surety User',
                    email: data?.email || user.email || '',
                    role,
                    label: roleLabels[role],
                })
            } catch (err: any) {
                // Supabase locks.js can throw AbortError in React StrictMode
                if (err?.name === 'AbortError' || err?.message?.includes('aborted')) return
                console.error('Profile load error:', err)
            }
        }
        loadProfile()
        return () => { cancelled = true }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const userRole = profile?.role || 'solo'

    // Close profile dropdown on outside click
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
                setProfileOpen(false)
            }
        }
        // Use mousedown with a small delay to allow button click to register
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const currentUser = profile || { name: 'Loading...', email: '', label: roleLabels[userRole] }
    const navigation = getNavigationForRole(userRole)

    const themeOptions: { value: Theme; label: string; icon: React.ReactNode }[] = [
        { value: 'dark', label: 'Dark', icon: <Moon className="h-3.5 w-3.5" /> },
        { value: 'light', label: 'Light', icon: <Sun className="h-3.5 w-3.5" /> },
        { value: 'ghost', label: 'Ghost White', icon: <Palette className="h-3.5 w-3.5" /> },
        { value: 'executive_paper', label: 'Executive', icon: <Briefcase className="h-3.5 w-3.5" /> },
        { value: 'meridian', label: 'Meridian', icon: <Sunrise className="h-3.5 w-3.5" /> },
        { value: 'system', label: 'System', icon: <Monitor className="h-3.5 w-3.5" /> },
    ]

    const sidebarWidth = sidebarCollapsed ? 60 : 220

    return (
        <div style={{ backgroundColor: colors.bg, minHeight: '100vh' }}>
            <SessionIdleGuard />
            <SkipLink />
            {/* Fixed Sidebar */}
            <aside
                style={{
                    width: sidebarWidth,
                    backgroundColor: sidebar.bg,
                    borderRight: `1px solid ${sidebar.border}`,
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    bottom: 0,
                    zIndex: 40,
                    transition: 'width 0.2s ease',
                }}
                className={`hidden lg:flex flex-col`}
            >
                {/* Logo */}
                <div
                    style={{
                        borderBottom: `1px solid ${sidebar.border}`,
                        height: 45,
                    }}
                    className={`flex items-center ${sidebarCollapsed ? 'justify-center px-2' : 'px-4 gap-2.5'}`}
                >
                    <Shield style={{ color: colors.accent }} className="h-5 w-5 flex-shrink-0" />
                    {!sidebarCollapsed && (
                        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
                            <span style={{ color: sidebar.logoText, fontSize: 14, fontWeight: 600 }} className="font-display">
                                Surety
                            </span>
                            <span style={{ color: sidebar.subtleText, fontSize: 9, letterSpacing: 0.5 }}>
                                PORTAL
                            </span>
                        </div>
                    )}
                </div>

                {/* Collapse toggle */}
                <button
                    onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                    style={{
                        position: 'absolute',
                        right: -12,
                        top: 56,
                        backgroundColor: sidebar.bg,
                        border: `1px solid ${sidebar.border}`,
                        borderRadius: 9999,
                        padding: 4,
                        color: sidebar.collapseIcon,
                    }}
                    className="hover:opacity-80 transition-opacity"
                >
                    {sidebarCollapsed ?
                        <ChevronRight className="h-3.5 w-3.5" /> :
                        <ChevronLeft className="h-3.5 w-3.5" />
                    }
                </button>

                {/* Navigation */}
                <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                title={sidebarCollapsed ? item.label : undefined}
                                style={{
                                    backgroundColor: isActive ? sidebar.navActiveBg : 'transparent',
                                    color: isActive ? sidebar.activeText : sidebar.inactiveText,
                                    borderRadius: 6,
                                    padding: sidebarCollapsed ? '8px' : '8px 10px',
                                    fontSize: 13,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 10,
                                    justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                                }}
                                className="hover:opacity-80 transition-opacity relative"
                            >
                                <item.icon
                                    style={{ color: isActive ? colors.accent : sidebar.inactiveIcon }}
                                    className="h-4 w-4 flex-shrink-0"
                                />
                                {!sidebarCollapsed && <span>{item.label}</span>}
                                {item.badge && !sidebarCollapsed && (
                                    <span 
                                        style={{ 
                                            backgroundColor: colors.accent, 
                                            color: colors.accentContrast,
                                            fontSize: 10,
                                            padding: '2px 6px',
                                            borderRadius: 9999,
                                            marginLeft: 'auto',
                                        }}
                                    >
                                        {item.badge}
                                    </span>
                                )}
                                {item.badge && sidebarCollapsed && (
                                    <span 
                                        style={{ 
                                            backgroundColor: colors.accent, 
                                            color: colors.accentContrast,
                                            fontSize: 9,
                                            width: 16,
                                            height: 16,
                                            borderRadius: 9999,
                                            position: 'absolute',
                                            top: 2,
                                            right: 2,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        {item.badge}
                                    </span>
                                )}
                            </Link>
                        )
                    })}
                </nav>

                {/* Role indicator at bottom */}
                {!sidebarCollapsed && (
                    <div
                        style={{
                            borderTop: `1px solid ${sidebar.border}`,
                            padding: 12,
                        }}
                    >
                        <div
                            style={{
                                backgroundColor: sidebar.roleBoxBg,
                                borderRadius: 6,
                                padding: '8px 10px',
                            }}
                        >
                            <span style={{ fontSize: 10, color: sidebar.subtleText, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                Role
                            </span>
                            <p style={{ fontSize: 12, color: sidebar.activeText, marginTop: 2 }}>
                                {currentUser.label}
                            </p>
                        </div>
                    </div>
                )}
            </aside>

            {/* Mobile menu button */}
            <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                style={{
                    position: 'fixed',
                    left: 16,
                    top: 10,
                    zIndex: 50,
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 6,
                    padding: 8,
                }}
                className="lg:hidden"
            >
                {mobileMenuOpen ? 
                    <X style={{ color: colors.textPrimary }} className="h-5 w-5" /> : 
                    <Menu style={{ color: colors.textPrimary }} className="h-5 w-5" />
                }
            </button>

            {/* Mobile sidebar overlay */}
            {mobileMenuOpen && (
                <div 
                    className="fixed inset-0 z-30 lg:hidden" 
                    style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Mobile sidebar */}
            <aside
                style={{
                    width: 280,
                    backgroundColor: sidebar.bg,
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    bottom: 0,
                    zIndex: 40,
                    transform: mobileMenuOpen ? 'translateX(0)' : 'translateX(-100%)',
                    transition: 'transform 0.2s ease',
                }}
                className="lg:hidden flex flex-col"
            >
                {/* Mobile Logo */}
                <div
                    style={{
                        borderBottom: `1px solid ${sidebar.border}`,
                        height: 56,
                    }}
                    className="flex items-center px-4 gap-2.5"
                >
                    <Shield style={{ color: colors.accent }} className="h-6 w-6" />
                    <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
                        <span style={{ color: sidebar.logoText, fontSize: 16, fontWeight: 600 }} className="font-display">
                            Surety
                        </span>
                        <span style={{ color: sidebar.subtleText, fontSize: 10, letterSpacing: 0.5 }}>
                            PORTAL
                        </span>
                    </div>
                </div>

                {/* Mobile Navigation */}
                <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileMenuOpen(false)}
                                style={{
                                    backgroundColor: isActive ? sidebar.navActiveBg : 'transparent',
                                    color: isActive ? sidebar.activeText : sidebar.inactiveText,
                                    borderRadius: 8,
                                    padding: '10px 12px',
                                    fontSize: 14,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 12,
                                }}
                                className="hover:opacity-80"
                            >
                                <item.icon
                                    style={{ color: isActive ? colors.accent : sidebar.inactiveIcon }}
                                    className="h-5 w-5"
                                />
                                <span>{item.label}</span>
                            </Link>
                        )
                    })}
                </nav>
            </aside>

            {/* Main content area */}
            <div 
                style={{ 
                    marginLeft: sidebarWidth,
                    transition: 'margin-left 0.2s ease',
                }}
                className="hidden lg:block"
            >
                {/* Sticky Top Bar */}
                <header
                    style={{
                        height: 45,
                        backgroundColor: colors.surface,
                        borderBottom: `1px solid ${colors.border}`,
                        position: 'sticky',
                        top: 0,
                        zIndex: 30,
                        overflow: 'visible',
                    }}
                    className="flex items-center justify-between px-4"
                >
                    {/* Left: Breadcrumb / Title */}
                    <div className="flex items-center gap-2">
                        <span style={{ fontSize: 13, color: colors.textMuted }}>Dashboard</span>
                        <span style={{ color: colors.textMuted }}>/</span>
                        <span style={{ fontSize: 13, color: colors.textPrimary }}>
                            {getPageTitle(pathname)}
                        </span>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-3">
                        {/* Notifications */}
                        <button
                            style={{
                                backgroundColor: colors.surfaceAlt,
                                border: `1px solid ${colors.border}`,
                                borderRadius: 6,
                                padding: 6,
                            }}
                            className="hover:opacity-80 relative"
                        >
                            <Bell style={{ color: colors.textSecondary }} className="h-4 w-4" />
                            <span 
                                style={{ 
                                    position: 'absolute',
                                    top: 2,
                                    right: 2,
                                    width: 6,
                                    height: 6,
                                    backgroundColor: colors.error,
                                    borderRadius: 9999,
                                }}
                            />
                        </button>

                        {/* Ask Surety Button */}
                        <button
                            onClick={() => setAskSuretyOpen(true)}
                            style={{
                                backgroundColor: colors.surfaceAlt,
                                border: `1px solid ${colors.border}`,
                                borderRadius: 6,
                                padding: '6px 10px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                            }}
                            className="hover:opacity-80 transition-opacity"
                        >
                            <Sparkles style={{ color: colors.accent }} className="h-4 w-4" />
                            <span style={{ fontSize: 12, fontWeight: 500, color: colors.textPrimary }}>
                                Ask AI
                            </span>
                        </button>

                        {/* Profile Dropdown */}
                        <div ref={profileRef} style={{ position: 'relative' }}>
                            <button
                                type="button"
                                onMouseDown={(e) => {
                                    e.nativeEvent.stopImmediatePropagation()
                                    setProfileOpen(prev => !prev)
                                }}
                                style={{
                                    backgroundColor: colors.surfaceAlt,
                                    border: `1px solid ${colors.border}`,
                                    borderRadius: 6,
                                    padding: '4px 8px',
                                    cursor: 'pointer',
                                }}
                                className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                            >
                                <div 
                                    style={{ 
                                        width: 24,
                                        height: 24,
                                        borderRadius: 9999,
                                        backgroundColor: colors.accent,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: colors.accentContrast,
                                        fontSize: 10,
                                        fontWeight: 600,
                                    }}
                                >
                                    {currentUser.name.split(' ').map(n => n[0]).join('')}
                                </div>
                                <span style={{ fontSize: 12, color: colors.textPrimary }}>
                                    {currentUser.name}
                                </span>
                                <ChevronDown 
                                    style={{ color: colors.textMuted }} 
                                    className={`h-3.5 w-3.5 transition-transform ${profileOpen ? 'rotate-180' : ''}`}
                                />
                            </button>

                            {/* Profile Dropdown Menu */}
                            {profileOpen && (
                                <div
                                    onMouseDown={(e) => e.nativeEvent.stopImmediatePropagation()}
                                    style={{
                                        position: 'absolute',
                                        right: 0,
                                        top: '100%',
                                        marginTop: 8,
                                        width: 280,
                                        backgroundColor: colors.surface,
                                        border: `1px solid ${colors.border}`,
                                        borderRadius: 8,
                                        boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
                                        overflow: 'hidden',
                                        zIndex: 9999,
                                    }}
                                >
                                    {/* User info */}
                                    <div style={{ padding: 12, borderBottom: `1px solid ${colors.border}` }}>
                                        <p style={{ fontSize: 13, fontWeight: 500, color: colors.textPrimary }}>
                                            {currentUser.name}
                                        </p>
                                        <p style={{ fontSize: 11, color: colors.textMuted, marginTop: 2 }}>
                                            {currentUser.email}
                                        </p>
                                    </div>

                                    {/* Theme section */}
                                    <div style={{ padding: 8, borderBottom: `1px solid ${colors.border}` }}>
                                        <p style={{ fontSize: 10, color: colors.textMuted, padding: '4px 8px', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                            Appearance
                                        </p>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, marginTop: 4 }}>
                                            {themeOptions.map((opt) => (
                                                <button
                                                    key={opt.value}
                                                    onClick={() => setTheme(opt.value)}
                                                    className="hover:opacity-80 transition-all"
                                                    style={{
                                                        backgroundColor: theme === opt.value ? `${colors.accent}15` : 'transparent',
                                                        border: theme === opt.value ? `2px solid ${colors.accent}` : `1px solid ${colors.border}`,
                                                        borderRadius: 6,
                                                        padding: '8px 10px',
                                                        fontSize: 11,
                                                        color: theme === opt.value ? colors.accent : colors.textSecondary,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 6,
                                                        cursor: 'pointer',
                                                    }}
                                                >
                                                    {opt.icon}
                                                    {opt.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div style={{ padding: 8 }}>
                                        <button
                                            onClick={() => {
                                                router.push('/dashboard/profile')
                                                setProfileOpen(false)
                                            }}
                                            className="hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                            style={{
                                                width: '100%',
                                                padding: '8px 10px',
                                                borderRadius: 6,
                                                fontSize: 12,
                                                color: colors.textSecondary,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 8,
                                                cursor: 'pointer',
                                                backgroundColor: 'transparent',
                                                border: 'none',
                                                textAlign: 'left',
                                            }}
                                        >
                                            <User className="h-3.5 w-3.5" />
                                            My Profile
                                        </button>
                                        <button
                                            onClick={() => {
                                                router.push('/dashboard/settings')
                                                setProfileOpen(false)
                                            }}
                                            className="hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                            style={{
                                                width: '100%',
                                                padding: '8px 10px',
                                                borderRadius: 6,
                                                fontSize: 12,
                                                color: colors.textSecondary,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 8,
                                                cursor: 'pointer',
                                                backgroundColor: 'transparent',
                                                border: 'none',
                                                textAlign: 'left',
                                            }}
                                        >
                                            <Settings className="h-3.5 w-3.5" />
                                            Settings
                                        </button>
                                        <div style={{ height: 1, backgroundColor: colors.border, margin: '4px 0' }} />
                                        <button
                                            onClick={() => {
                                                setProfileOpen(false)
                                                handleSignOut()
                                            }}
                                            className="hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                            style={{
                                                width: '100%',
                                                padding: '8px 10px',
                                                borderRadius: 6,
                                                fontSize: 12,
                                                color: colors.error,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 8,
                                                cursor: 'pointer',
                                                backgroundColor: 'transparent',
                                                border: 'none',
                                                outline: 'none',
                                                textAlign: 'left',
                                            }}
                                        >
                                            <LogOut className="h-3.5 w-3.5" />
                                            Sign Out
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main id="main-content" style={{ 
                    padding: 24,
                    marginRight: askSuretyOpen ? 384 : 0,
                    transition: 'margin-right 0.3s ease-in-out',
                }}>
                    {children}
                </main>
            </div>

            {/* Mobile content (no sidebar margin) */}
            <div className="lg:hidden">
                {/* Mobile Header */}
                <header
                    style={{
                        height: 56,
                        backgroundColor: colors.surface,
                        borderBottom: `1px solid ${colors.border}`,
                        position: 'sticky',
                        top: 0,
                        zIndex: 20,
                    }}
                    className="flex items-center justify-end px-4"
                >
                    {/* Profile Dropdown for Mobile */}
                    <div ref={profileRef} className="relative">
                        <button
                            onClick={() => setProfileOpen(!profileOpen)}
                            style={{
                                backgroundColor: colors.surfaceAlt,
                                border: `1px solid ${colors.border}`,
                                borderRadius: 6,
                                padding: '6px 10px',
                            }}
                            className="flex items-center gap-2"
                        >
                            <div 
                                style={{ 
                                    width: 28,
                                    height: 28,
                                    borderRadius: 9999,
                                    backgroundColor: colors.accent,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: colors.accentContrast,
                                    fontSize: 11,
                                    fontWeight: 600,
                                }}
                            >
                                {currentUser.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <ChevronDown style={{ color: colors.textMuted }} className="h-4 w-4" />
                        </button>
                    </div>
                </header>

                {/* Mobile Page content */}
                <main id="main-content-mobile" style={{ padding: 16 }}>
                    {children}
                </main>
            </div>

            {/* Global Slide-out Copilot Sidebar */}
            <AskSuretySidebar 
                isOpen={askSuretyOpen} 
                onClose={() => setAskSuretyOpen(false)} 
            />
        </div>
    )
}

// Get navigation based on role
function getNavigationForRole(role: UserRole) {
    if (role === 'ca') {
        return [
            { href: '/dashboard/ca', label: 'Overview', icon: LayoutDashboard },
            { href: '/dashboard/ca/clients', label: 'Clients', icon: Users },
            { href: '/dashboard/team', label: 'Team', icon: Users },
            { href: '/dashboard/ca/upload-links', label: 'Upload Links', icon: LinkIcon },
            { href: '/dashboard/vault', label: 'Vault', icon: FileStack },
            { href: '/dashboard/ca/consent', label: 'Consent', icon: FileCheck },
            { href: '/dashboard/ca/erasure', label: 'Erasure', icon: Trash2 },
            { href: '/dashboard/ca/analytics', label: 'Analytics', icon: BarChart3 },
            { href: '/dashboard/certificates', label: 'Certificates', icon: Award },
            { href: '/dashboard/alerts', label: 'Alerts', icon: Bell, badge: '3' },
            { href: '/dashboard/settings', label: 'Settings', icon: Settings },
        ]
    }
    if (role === 'staff') {
        return [
            { href: '/dashboard/staff', label: 'Overview', icon: LayoutDashboard },
            { href: '/dashboard/vault', label: 'Vault', icon: FileStack },
            { href: '/dashboard/certificates', label: 'Certificates', icon: Award },
            { href: '/dashboard/alerts', label: 'Alerts', icon: Bell },
            { href: '/dashboard/settings', label: 'Settings', icon: Settings },
        ]
    }
    if (role === 'business_owner') {
        return [
            { href: '/dashboard/owner', label: 'Overview', icon: LayoutDashboard },
            { href: '/dashboard/vault', label: 'Vault', icon: FileStack },
            { href: '/dashboard/owner/ca-access', label: 'CA Access', icon: Eye },
            { href: '/dashboard/owner/consent', label: 'Consent', icon: FileCheck },
            { href: '/dashboard/owner/erasure', label: 'Erasure', icon: Trash2 },
            { href: '/dashboard/certificates', label: 'Certificates', icon: Award },
            { href: '/dashboard/alerts', label: 'Alerts', icon: Bell },
            { href: '/dashboard/settings', label: 'Settings', icon: Settings },
        ]
    }
    // solo
    return [
        { href: '/dashboard/solo', label: 'Overview', icon: LayoutDashboard },
        { href: '/dashboard/vault', label: 'Vault', icon: FileStack },
        { href: '/dashboard/certificates', label: 'Certificates', icon: Award },
        { href: '/dashboard/alerts', label: 'Alerts', icon: Bell },
        { href: '/dashboard/settings', label: 'Settings', icon: Settings },
    ]
}

// Get page title from pathname
function getPageTitle(pathname: string): string {
    const segments = pathname.split('/').filter(Boolean)
    const lastSegment = segments[segments.length - 1]
    
    const titles: Record<string, string> = {
        ca: 'CA Partner Dashboard',
        staff: 'Staff Dashboard',
        owner: 'Business Owner Dashboard',
        solo: 'Solo Owner Dashboard',
        vault: 'Document Vault',
        certificates: 'Certificates',
        settings: 'Settings',
        alerts: 'Alerts',
        team: 'Team Management',
        clients: 'Client Management',
        consent: 'Consent Management',
        erasure: 'Erasure Requests',
        analytics: 'Analytics',
        profile: 'Profile',
        'ca-access': 'CA Access Logs',
    }
    
    return titles[lastSegment] || 'Dashboard'
}
