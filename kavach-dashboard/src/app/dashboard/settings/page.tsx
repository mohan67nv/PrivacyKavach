'use client'

import { useState, useEffect } from 'react'
import {
    Bell,
    Shield,
    Lock,
    Moon,
    FileText,
    Download,
    CreditCard,
    ChevronRight,
    Sun,
    Monitor,
    Palette,
    ShieldCheck,
    ShieldOff,
    Code2,
    Copy,
    Trash2,
} from 'lucide-react'
import { useTheme, type Theme } from '@/lib/theme-context'
import { createClient } from '@/lib/supabase/client'

export default function SettingsPage() {
    const { theme, setTheme, colors } = useTheme()

    const [notifications, setNotifications] = useState({
        email: true,
        push: true,
        whatsapp: true,
        weeklyReport: true,
        anomalyAlerts: true,
    })

    const [security, setSecurity] = useState({
        sessionTimeout: 30,
    })

    const themeOptions: { value: Theme; label: string; icon: React.ReactNode }[] = [
        { value: 'dark', label: 'Dark', icon: <Moon className="h-4 w-4" /> },
        { value: 'light', label: 'Light', icon: <Sun className="h-4 w-4" /> },
        { value: 'ghost', label: 'Ghost', icon: <Palette className="h-4 w-4" /> },
        { value: 'system', label: 'System', icon: <Monitor className="h-4 w-4" /> },
    ]

    return (
        <div className="mx-auto max-w-3xl space-y-5">
            {/* Header */}
            <div>
                <h1 style={{ color: colors.textPrimary, fontSize: 20, fontWeight: 600 }}>
                    Settings
                </h1>
                <p style={{ color: colors.textSecondary, fontSize: 13, marginTop: 4 }}>
                    Manage your account preferences and application settings
                </p>
            </div>

            {/* Appearance - First since it has the theme switcher */}
            <SettingsSection 
                colors={colors}
                icon={<Moon className="h-4 w-4" />}
                iconColor={colors.info}
                title="Appearance"
                description="Customize the look and feel"
            >
                <div 
                    style={{
                        border: `1px solid ${colors.border}`,
                        borderRadius: 6,
                        padding: 14,
                    }}
                >
                    <div className="flex items-center justify-between mb-3">
                        <div>
                            <p style={{ fontSize: 13, fontWeight: 500, color: colors.textPrimary }}>Theme</p>
                            <p style={{ fontSize: 11, color: colors.textSecondary }}>Choose your preferred color scheme</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                        {themeOptions.map((opt) => (
                            <button
                                key={opt.value}
                                onClick={() => setTheme(opt.value)}
                                style={{
                                    backgroundColor: theme === opt.value ? `${colors.accent}15` : colors.surfaceAlt,
                                    border: theme === opt.value ? `2px solid ${colors.accent}` : `1px solid ${colors.border}`,
                                    borderRadius: 6,
                                    padding: '10px 12px',
                                    fontSize: 12,
                                    fontWeight: 500,
                                    color: theme === opt.value ? colors.accent : colors.textSecondary,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: 6,
                                }}
                                className="hover:opacity-80 transition-opacity"
                            >
                                {opt.icon}
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>
                
                <SelectSetting 
                    colors={colors}
                    label="Language"
                    description="Select your preferred language"
                    options={[
                        { value: 'en', label: 'English' },
                        { value: 'hi', label: 'हिन्दी' },
                        { value: 'ta', label: 'தமிழ்' },
                        { value: 'te', label: 'తెలుగు' },
                        { value: 'mr', label: 'मराठी' },
                    ]}
                />
            </SettingsSection>

            {/* Notifications */}
            <SettingsSection 
                colors={colors}
                icon={<Bell className="h-4 w-4" />}
                iconColor={colors.accent}
                title="Notifications"
                description="Configure how you receive alerts"
            >
                <ToggleSetting
                    colors={colors}
                    label="Email Notifications"
                    description="Receive important updates via email"
                    enabled={notifications.email}
                    onChange={(v) => setNotifications({ ...notifications, email: v })}
                />
                <ToggleSetting
                    colors={colors}
                    label="Push Notifications"
                    description="Get real-time alerts on your device"
                    enabled={notifications.push}
                    onChange={(v) => setNotifications({ ...notifications, push: v })}
                />
                <ToggleSetting
                    colors={colors}
                    label="WhatsApp Alerts"
                    description="Receive consent updates via WhatsApp"
                    enabled={notifications.whatsapp}
                    onChange={(v) => setNotifications({ ...notifications, whatsapp: v })}
                />
                <ToggleSetting
                    colors={colors}
                    label="Weekly Compliance Report"
                    description="Get a summary report every Monday"
                    enabled={notifications.weeklyReport}
                    onChange={(v) => setNotifications({ ...notifications, weeklyReport: v })}
                />
                <ToggleSetting
                    colors={colors}
                    label="Anomaly Detection Alerts"
                    description="Immediate alerts for suspicious activity"
                    enabled={notifications.anomalyAlerts}
                    onChange={(v) => setNotifications({ ...notifications, anomalyAlerts: v })}
                />
            </SettingsSection>

            {/* Security */}
            <SettingsSection 
                colors={colors}
                icon={<Shield className="h-4 w-4" />}
                iconColor={colors.success}
                title="Security"
                description="Protect your account and data"
            >
                <MfaSetting colors={colors} />
                <PushLoginSetting colors={colors} />
                <SelectSetting
                    colors={colors}
                    label="Session Timeout"
                    description="Auto-logout after inactivity"
                    value={security.sessionTimeout.toString()}
                    onChange={(v) => setSecurity({ ...security, sessionTimeout: parseInt(v) })}
                    options={[
                        { value: '15', label: '15 minutes' },
                        { value: '30', label: '30 minutes' },
                        { value: '60', label: '1 hour' },
                        { value: '120', label: '2 hours' },
                    ]}
                />
                <NavigationItem
                    colors={colors}
                    icon={<Lock className="h-4 w-4" />}
                    label="Change Password"
                    description="Update your account password"
                    href="/dashboard/settings/password"
                />
            </SettingsSection>

            {/* Developer */}
            <SettingsSection
                colors={colors}
                icon={<Code2 className="h-4 w-4" />}
                iconColor={colors.accent}
                title="Developer"
                description="Consent SDK API keys for embedding the widget on your website"
            >
                <ApiKeysSetting colors={colors} />
            </SettingsSection>

            {/* Data & Privacy */}
            <SettingsSection 
                colors={colors}
                icon={<FileText className="h-4 w-4" />}
                iconColor={colors.info}
                title="Data & Privacy"
                description="Manage your data and privacy preferences"
            >
                <NavigationItem
                    colors={colors}
                    icon={<Download className="h-4 w-4" />}
                    label="Export Data"
                    description="Download all your data in portable format"
                    href="/dashboard/settings/export"
                />
                <NavigationItem
                    colors={colors}
                    icon={<FileText className="h-4 w-4" />}
                    label="Privacy Policy"
                    description="Read our privacy policy and terms"
                    href="/privacy"
                />
                <NavigationItem
                    colors={colors}
                    icon={<Shield className="h-4 w-4" />}
                    label="DPDP Compliance"
                    description="View compliance status and certificates"
                    href="/dashboard/certificates"
                />
            </SettingsSection>

            {/* Billing */}
            <SettingsSection 
                colors={colors}
                icon={<CreditCard className="h-4 w-4" />}
                iconColor={colors.warning}
                title="Billing & Subscription"
                description="Manage your plan and payment methods"
            >
                <div 
                    style={{
                        backgroundColor: `${colors.accent}10`,
                        border: `1px solid ${colors.accent}30`,
                        borderRadius: 6,
                        padding: 14,
                        marginBottom: 12,
                    }}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <span style={{ fontSize: 11, color: colors.textSecondary }}>Current Plan</span>
                            <p style={{ fontSize: 16, fontWeight: 600, color: colors.accent }}>Professional</p>
                        </div>
                        <button
                            style={{
                                backgroundColor: colors.accent,
                                color: colors.accentContrast,
                                borderRadius: 6,
                                padding: '8px 14px',
                                fontSize: 12,
                                fontWeight: 500,
                            }}
                            className="hover:opacity-90 transition-opacity"
                        >
                            Upgrade Plan
                        </button>
                    </div>
                </div>
                <NavigationItem
                    colors={colors}
                    icon={<CreditCard className="h-4 w-4" />}
                    label="Payment Methods"
                    description="Add or update payment methods"
                    href="/dashboard/settings/billing"
                />
                <NavigationItem
                    colors={colors}
                    icon={<FileText className="h-4 w-4" />}
                    label="Invoices"
                    description="View and download past invoices"
                    href="/dashboard/settings/invoices"
                />
            </SettingsSection>

            {/* Danger Zone */}
            <div 
                style={{
                    backgroundColor: `${colors.error}08`,
                    border: `1px solid ${colors.error}30`,
                    borderRadius: 8,
                    padding: 16,
                }}
            >
                <h2 style={{ fontSize: 14, fontWeight: 500, color: colors.error, marginBottom: 8 }}>
                    Danger Zone
                </h2>
                <p style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 12 }}>
                    These actions are irreversible. Please proceed with caution.
                </p>
                <div className="flex gap-3">
                    <button
                        style={{
                            border: `1px solid ${colors.error}50`,
                            borderRadius: 6,
                            padding: '8px 14px',
                            fontSize: 12,
                            color: colors.error,
                        }}
                        className="hover:opacity-80 transition-opacity"
                    >
                        Delete All Data
                    </button>
                    <button
                        style={{
                            border: `1px solid ${colors.error}50`,
                            borderRadius: 6,
                            padding: '8px 14px',
                            fontSize: 12,
                            color: colors.error,
                        }}
                        className="hover:opacity-80 transition-opacity"
                    >
                        Delete Account
                    </button>
                </div>
            </div>
        </div>
    )
}

function SettingsSection({
    colors,
    icon,
    iconColor,
    title,
    description,
    children,
}: {
    colors: any
    icon: React.ReactNode
    iconColor: string
    title: string
    description: string
    children: React.ReactNode
}) {
    return (
        <div 
            style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: 8,
                padding: 16,
            }}
        >
            <div className="flex items-center gap-3 mb-4">
                <div 
                    style={{ 
                        width: 32,
                        height: 32,
                        borderRadius: 6,
                        backgroundColor: `${iconColor}15`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: iconColor,
                    }}
                >
                    {icon}
                </div>
                <div>
                    <h2 style={{ fontSize: 14, fontWeight: 500, color: colors.textPrimary }}>{title}</h2>
                    <p style={{ fontSize: 11, color: colors.textSecondary }}>{description}</p>
                </div>
            </div>
            <div className="space-y-3">
                {children}
            </div>
        </div>
    )
}

type MfaStatus = 'loading' | 'disabled' | 'enrolling' | 'enabled'

function MfaSetting({ colors }: { colors: any }) {
    const supabase = createClient()
    const [status, setStatus] = useState<MfaStatus>('loading')
    const [factorId, setFactorId] = useState('')
    const [qrCode, setQrCode] = useState('')
    const [secret, setSecret] = useState('')
    const [code, setCode] = useState('')
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    const refreshStatus = async () => {
        const { data } = await supabase.auth.mfa.listFactors()
        const verified = data?.totp?.find((f) => f.status === 'verified')
        setStatus(verified ? 'enabled' : 'disabled')
        setFactorId(verified?.id || '')
    }

    useEffect(() => {
        refreshStatus()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const startEnrollment = async () => {
        setError('')
        setBusy(true)
        try {
            const { data, error: enrollError } = await supabase.auth.mfa.enroll({ factorType: 'totp' })
            if (enrollError || !data) throw enrollError
            setFactorId(data.id)
            setQrCode(data.totp.qr_code)
            setSecret(data.totp.secret)
            setStatus('enrolling')
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to start setup')
        } finally {
            setBusy(false)
        }
    }

    const confirmEnrollment = async () => {
        if (code.length !== 6) {
            setError('Enter the 6-digit code from your authenticator app')
            return
        }
        setError('')
        setBusy(true)
        try {
            const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId })
            if (challengeError || !challenge) throw challengeError

            const { error: verifyError } = await supabase.auth.mfa.verify({
                factorId,
                challengeId: challenge.id,
                code,
            })
            if (verifyError) throw verifyError

            setCode('')
            await refreshStatus()
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Incorrect code, please try again')
        } finally {
            setBusy(false)
        }
    }

    const disableMfa = async () => {
        setError('')
        setBusy(true)
        try {
            const { error: unenrollError } = await supabase.auth.mfa.unenroll({ factorId })
            if (unenrollError) throw unenrollError
            await refreshStatus()
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to disable two-factor authentication')
        } finally {
            setBusy(false)
        }
    }

    return (
        <div
            style={{
                border: `1px solid ${colors.border}`,
                borderRadius: 6,
                padding: 12,
            }}
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {status === 'enabled' ? (
                        <ShieldCheck className="h-4 w-4" style={{ color: colors.success }} />
                    ) : (
                        <ShieldOff className="h-4 w-4" style={{ color: colors.textMuted }} />
                    )}
                    <div>
                        <p style={{ fontSize: 13, fontWeight: 500, color: colors.textPrimary }}>
                            Two-Factor Authentication (Authenticator App)
                        </p>
                        <p style={{ fontSize: 11, color: colors.textSecondary }}>
                            {status === 'enabled'
                                ? 'Enabled -- a code from your authenticator app is required at login'
                                : 'Add an extra layer of security using an authenticator app (TOTP)'}
                        </p>
                    </div>
                </div>
                {status === 'disabled' && (
                    <button
                        onClick={startEnrollment}
                        disabled={busy}
                        style={{
                            backgroundColor: colors.accent,
                            color: colors.accentContrast,
                            borderRadius: 6,
                            padding: '6px 12px',
                            fontSize: 12,
                            fontWeight: 500,
                        }}
                        className="hover:opacity-90 transition-opacity disabled:opacity-50"
                    >
                        Enable
                    </button>
                )}
                {status === 'enabled' && (
                    <button
                        onClick={disableMfa}
                        disabled={busy}
                        style={{
                            border: `1px solid ${colors.error}50`,
                            color: colors.error,
                            borderRadius: 6,
                            padding: '6px 12px',
                            fontSize: 12,
                        }}
                        className="hover:opacity-80 transition-opacity disabled:opacity-50"
                    >
                        Disable
                    </button>
                )}
            </div>

            {status === 'enrolling' && (
                <div className="mt-4 space-y-3">
                    <p style={{ fontSize: 12, color: colors.textSecondary }}>
                        Scan this QR code with an authenticator app (Google Authenticator, Authy, etc.), then enter the code it shows.
                    </p>
                    {qrCode && (
                        // Supabase returns the QR as a raw SVG string.
                        <img
                            src={`data:image/svg+xml;utf-8,${encodeURIComponent(qrCode)}`}
                            alt="MFA QR code"
                            style={{ width: 160, height: 160, backgroundColor: '#fff', borderRadius: 6, padding: 8 }}
                        />
                    )}
                    {secret && (
                        <p style={{ fontSize: 11, color: colors.textMuted }}>
                            Can&apos;t scan? Enter this code manually: <code>{secret}</code>
                        </p>
                    )}
                    <input
                        type="text"
                        value={code}
                        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="6-digit code"
                        style={{
                            backgroundColor: colors.surfaceAlt,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 6,
                            padding: '8px 12px',
                            fontSize: 14,
                            color: colors.textPrimary,
                            width: '100%',
                            textAlign: 'center',
                            letterSpacing: '0.3em',
                        }}
                    />
                    <button
                        onClick={confirmEnrollment}
                        disabled={busy || code.length !== 6}
                        style={{
                            backgroundColor: colors.accent,
                            color: colors.accentContrast,
                            borderRadius: 6,
                            padding: '8px 12px',
                            fontSize: 12,
                            fontWeight: 500,
                            width: '100%',
                        }}
                        className="hover:opacity-90 transition-opacity disabled:opacity-50"
                    >
                        {busy ? 'Verifying...' : 'Confirm & Enable'}
                    </button>
                </div>
            )}

            {error && (
                <p className="mt-2" style={{ fontSize: 11, color: colors.error }}>{error}</p>
            )}
        </div>
    )
}

type PushLoginStatus = 'loading' | 'not_setup' | 'enabled'

function PushLoginSetting({ colors }: { colors: any }) {
    const supabase = createClient()
    const [status, setStatus] = useState<PushLoginStatus>('loading')
    const [lastSynced, setLastSynced] = useState<string | null>(null)
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    const refreshStatus = async () => {
        const { data: userData } = await supabase.auth.getUser()
        if (!userData?.user) return
        const { data: profile } = await supabase
            .from('profiles')
            .select('authenticator_enabled, has_kavach_app, fcm_token_updated_at')
            .eq('id', userData.user.id)
            .maybeSingle()

        const isEnabled = !!(profile?.authenticator_enabled && profile?.has_kavach_app)
        setStatus(isEnabled ? 'enabled' : 'not_setup')
        setLastSynced(profile?.fcm_token_updated_at ?? null)
    }

    useEffect(() => {
        refreshStatus()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const disable = async () => {
        setError('')
        setBusy(true)
        try {
            const { data: userData } = await supabase.auth.getUser()
            if (!userData?.user) throw new Error('Not signed in')
            const { error: updateError } = await supabase
                .from('profiles')
                .update({ authenticator_enabled: false })
                .eq('id', userData.user.id)
            if (updateError) throw updateError
            await refreshStatus()
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to disable push login')
        } finally {
            setBusy(false)
        }
    }

    return (
        <div
            style={{
                border: `1px solid ${colors.border}`,
                borderRadius: 6,
                padding: 12,
            }}
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {status === 'enabled' ? (
                        <ShieldCheck className="h-4 w-4" style={{ color: colors.success }} />
                    ) : (
                        <ShieldOff className="h-4 w-4" style={{ color: colors.textMuted }} />
                    )}
                    <div>
                        <p style={{ fontSize: 13, fontWeight: 500, color: colors.textPrimary }}>
                            Push Login (Surety Mobile App)
                        </p>
                        <p style={{ fontSize: 11, color: colors.textSecondary }}>
                            {status === 'enabled'
                                ? lastSynced
                                    ? `Enabled -- your phone last synced ${new Date(lastSynced).toLocaleString()}`
                                    : 'Enabled -- approve logins with a tap instead of an SMS code'
                                : status === 'not_setup'
                                    ? 'Not set up -- enable this in the Surety mobile app under Settings > Security'
                                    : ''}
                        </p>
                    </div>
                </div>
                {status === 'enabled' && (
                    <button
                        onClick={disable}
                        disabled={busy}
                        style={{
                            border: `1px solid ${colors.error}50`,
                            color: colors.error,
                            borderRadius: 6,
                            padding: '6px 12px',
                            fontSize: 12,
                        }}
                        className="hover:opacity-80 transition-opacity disabled:opacity-50"
                    >
                        Disable
                    </button>
                )}
            </div>
            {error && (
                <p className="mt-2" style={{ fontSize: 11, color: colors.error }}>{error}</p>
            )}
        </div>
    )
}

interface ApiKeyRow {
    id: string
    key_prefix: string
    label: string | null
    environment: 'live' | 'test'
    status: 'active' | 'revoked'
    created_at: string
    last_used_at: string | null
}

function ApiKeysSetting({ colors }: { colors: any }) {
    const supabase = createClient()
    const [keys, setKeys] = useState<ApiKeyRow[]>([])
    const [loading, setLoading] = useState(true)
    const [creating, setCreating] = useState(false)
    const [error, setError] = useState('')
    const [newLabel, setNewLabel] = useState('')
    const [environment, setEnvironment] = useState<'live' | 'test'>('live')
    const [revealedKey, setRevealedKey] = useState('')

    const invoke = async (fn: string, body?: Record<string, unknown>) => {
        const { data, error } = await supabase.functions.invoke(fn, { body: body ?? {} })
        if (error) throw error
        return data
    }

    const refreshKeys = async () => {
        setLoading(true)
        try {
            const data = await invoke('sdk-list-api-keys')
            setKeys(data.apiKeys ?? [])
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to load API keys')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        refreshKeys()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const createKey = async () => {
        setError('')
        setCreating(true)
        try {
            const data = await invoke('sdk-create-api-key', { label: newLabel || undefined, environment })
            setRevealedKey(data.apiKey.key)
            setNewLabel('')
            await refreshKeys()
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to create API key')
        } finally {
            setCreating(false)
        }
    }

    const revokeKey = async (id: string) => {
        setError('')
        try {
            await invoke('sdk-revoke-api-key', { api_key_id: id })
            await refreshKeys()
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to revoke API key')
        }
    }

    return (
        <div style={{ border: `1px solid ${colors.border}`, borderRadius: 6, padding: 12 }}>
            {revealedKey && (
                <div
                    style={{
                        backgroundColor: `${colors.warning}10`,
                        border: `1px solid ${colors.warning}50`,
                        borderRadius: 6,
                        padding: 12,
                        marginBottom: 12,
                    }}
                >
                    <p style={{ fontSize: 12, fontWeight: 600, color: colors.textPrimary, marginBottom: 4 }}>
                        Copy this key now -- it won&apos;t be shown again
                    </p>
                    <div className="flex items-center gap-2">
                        <code style={{ fontSize: 11, color: colors.textPrimary, wordBreak: 'break-all', flex: 1 }}>
                            {revealedKey}
                        </code>
                        <button
                            onClick={() => navigator.clipboard.writeText(revealedKey)}
                            aria-label="Copy API key to clipboard"
                            style={{ backgroundColor: colors.surfaceAlt, borderRadius: 6, padding: 6 }}
                            className="hover:opacity-80 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                        >
                            <Copy className="h-3.5 w-3.5" style={{ color: colors.textSecondary }} aria-hidden="true" />
                        </button>
                    </div>
                    <button
                        onClick={() => setRevealedKey('')}
                        style={{ fontSize: 11, color: colors.textSecondary, marginTop: 8 }}
                        className="hover:underline"
                    >
                        Done
                    </button>
                </div>
            )}

            <div className="flex items-end gap-2 mb-4">
                <div style={{ flex: 1 }}>
                    <label style={{ fontSize: 11, color: colors.textSecondary, display: 'block', marginBottom: 4 }}>
                        Label (optional)
                    </label>
                    <input
                        type="text"
                        value={newLabel}
                        onChange={(e) => setNewLabel(e.target.value)}
                        placeholder="e.g. Marketing site widget"
                        style={{
                            backgroundColor: colors.surfaceAlt,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 6,
                            padding: '8px 10px',
                            fontSize: 12,
                            color: colors.textPrimary,
                            width: '100%',
                        }}
                    />
                </div>
                <select
                    value={environment}
                    onChange={(e) => setEnvironment(e.target.value as 'live' | 'test')}
                    style={{
                        backgroundColor: colors.surfaceAlt,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 6,
                        padding: '8px 10px',
                        fontSize: 12,
                        color: colors.textPrimary,
                    }}
                >
                    <option value="live">Live</option>
                    <option value="test">Test</option>
                </select>
                <button
                    onClick={createKey}
                    disabled={creating}
                    style={{
                        backgroundColor: colors.accent,
                        color: colors.accentContrast,
                        borderRadius: 6,
                        padding: '8px 14px',
                        fontSize: 12,
                        fontWeight: 500,
                        whiteSpace: 'nowrap',
                    }}
                    className="hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                    {creating ? 'Creating...' : 'New Key'}
                </button>
            </div>

            {error && <p style={{ fontSize: 11, color: colors.error, marginBottom: 8 }}>{error}</p>}

            {loading ? (
                <p style={{ fontSize: 12, color: colors.textMuted }}>Loading...</p>
            ) : keys.length === 0 ? (
                <p style={{ fontSize: 12, color: colors.textMuted }}>No API keys yet. Create one to start embedding the consent widget.</p>
            ) : (
                <div className="space-y-2">
                    {keys.map((key) => (
                        <div
                            key={key.id}
                            className="flex items-center justify-between"
                            style={{
                                backgroundColor: colors.surfaceAlt,
                                borderRadius: 6,
                                padding: '8px 10px',
                                opacity: key.status === 'revoked' ? 0.5 : 1,
                            }}
                        >
                            <div>
                                <p style={{ fontSize: 12, fontWeight: 500, color: colors.textPrimary }}>
                                    <code>{key.key_prefix}...</code>
                                    {key.label && <span style={{ color: colors.textSecondary }}> &middot; {key.label}</span>}
                                </p>
                                <p style={{ fontSize: 10, color: colors.textMuted, marginTop: 2 }}>
                                    {key.environment} &middot; {key.status}
                                    {key.last_used_at ? ` · last used ${new Date(key.last_used_at).toLocaleDateString()}` : ' · never used'}
                                </p>
                            </div>
                            {key.status === 'active' && (
                                <button
                                    onClick={() => revokeKey(key.id)}
                                    aria-label={`Revoke API key ${key.key_prefix}`}
                                    style={{ padding: 6 }}
                                    className="hover:opacity-70 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                                    title="Revoke"
                                >
                                    <Trash2 className="h-3.5 w-3.5" style={{ color: colors.error }} aria-hidden="true" />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

function ToggleSetting({
    colors,
    label,
    description,
    enabled,
    onChange,
}: {
    colors: any
    label: string
    description: string
    enabled: boolean
    onChange: (value: boolean) => void
}) {
    return (
        <div
            style={{
                border: `1px solid ${colors.border}`,
                borderRadius: 6,
                padding: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
            }}
        >
            <div>
                <p style={{ fontSize: 13, fontWeight: 500, color: colors.textPrimary }}>{label}</p>
                <p style={{ fontSize: 11, color: colors.textSecondary }}>{description}</p>
            </div>
            <button
                onClick={() => onChange(!enabled)}
                style={{
                    width: 40,
                    height: 22,
                    borderRadius: 11,
                    backgroundColor: enabled ? colors.accent : colors.surfaceAlt,
                    position: 'relative',
                    transition: 'background-color 0.2s',
                }}
            >
                <span
                    style={{
                        position: 'absolute',
                        top: 2,
                        left: enabled ? 20 : 2,
                        width: 18,
                        height: 18,
                        borderRadius: 9,
                        backgroundColor: '#fff',
                        transition: 'left 0.2s',
                    }}
                />
            </button>
        </div>
    )
}

function SelectSetting({
    colors,
    label,
    description,
    options,
    value,
    onChange,
}: {
    colors: any
    label: string
    description: string
    options: { value: string; label: string }[]
    value?: string
    onChange?: (value: string) => void
}) {
    return (
        <div 
            style={{
                border: `1px solid ${colors.border}`,
                borderRadius: 6,
                padding: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
            }}
        >
            <div>
                <p style={{ fontSize: 13, fontWeight: 500, color: colors.textPrimary }}>{label}</p>
                <p style={{ fontSize: 11, color: colors.textSecondary }}>{description}</p>
            </div>
            <select
                value={value}
                onChange={(e) => onChange?.(e.target.value)}
                style={{
                    backgroundColor: colors.surfaceAlt,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 6,
                    padding: '6px 10px',
                    fontSize: 12,
                    color: colors.textPrimary,
                }}
                className="focus:outline-none"
            >
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
            </select>
        </div>
    )
}

function NavigationItem({
    colors,
    icon,
    label,
    description,
    href,
}: {
    colors: any
    icon: React.ReactNode
    label: string
    description: string
    href: string
}) {
    return (
        <a
            href={href}
            style={{
                border: `1px solid ${colors.border}`,
                borderRadius: 6,
                padding: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
            }}
            className="hover:opacity-80 transition-opacity block"
        >
            <div className="flex items-center gap-3">
                <span style={{ color: colors.textMuted }}>{icon}</span>
                <div>
                    <p style={{ fontSize: 13, fontWeight: 500, color: colors.textPrimary }}>{label}</p>
                    <p style={{ fontSize: 11, color: colors.textSecondary }}>{description}</p>
                </div>
            </div>
            <ChevronRight style={{ color: colors.textMuted }} className="h-4 w-4" />
        </a>
    )
}
