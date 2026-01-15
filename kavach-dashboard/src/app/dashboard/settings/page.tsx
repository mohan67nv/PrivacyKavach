'use client'

import { useState } from 'react'
import {
    Bell,
    Shield,
    Lock,
    Moon,
    Globe,
    Smartphone,
    CreditCard,
    Users,
    FileText,
    Download,
    Trash2,
    ChevronRight,
    Check,
    X
} from 'lucide-react'

export default function SettingsPage() {
    const [notifications, setNotifications] = useState({
        email: true,
        push: true,
        whatsapp: true,
        weeklyReport: true,
        anomalyAlerts: true,
        consentUpdates: false,
    })

    const [security, setSecurity] = useState({
        twoFactor: true,
        sessionTimeout: 30,
        biometric: false,
    })

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold">Settings</h1>
                <p className="mt-1 text-gray-400">
                    Manage your account preferences and application settings
                </p>
            </div>

            {/* Notifications */}
            <div className="bento-card">
                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-500/10 text-primary-400">
                        <Bell className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold">Notifications</h2>
                        <p className="text-sm text-gray-400">Configure how you receive alerts and updates</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <ToggleSetting
                        label="Email Notifications"
                        description="Receive important updates via email"
                        enabled={notifications.email}
                        onChange={(v) => setNotifications({ ...notifications, email: v })}
                    />
                    <ToggleSetting
                        label="Push Notifications"
                        description="Get real-time alerts on your device"
                        enabled={notifications.push}
                        onChange={(v) => setNotifications({ ...notifications, push: v })}
                    />
                    <ToggleSetting
                        label="WhatsApp Alerts"
                        description="Receive consent updates via WhatsApp"
                        enabled={notifications.whatsapp}
                        onChange={(v) => setNotifications({ ...notifications, whatsapp: v })}
                    />
                    <ToggleSetting
                        label="Weekly Compliance Report"
                        description="Get a summary report every Monday"
                        enabled={notifications.weeklyReport}
                        onChange={(v) => setNotifications({ ...notifications, weeklyReport: v })}
                    />
                    <ToggleSetting
                        label="Anomaly Detection Alerts"
                        description="Immediate alerts for suspicious activity"
                        enabled={notifications.anomalyAlerts}
                        onChange={(v) => setNotifications({ ...notifications, anomalyAlerts: v })}
                    />
                </div>
            </div>

            {/* Security */}
            <div className="bento-card">
                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                        <Shield className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold">Security</h2>
                        <p className="text-sm text-gray-400">Protect your account and data</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <ToggleSetting
                        label="Two-Factor Authentication"
                        description="Add an extra layer of security with OTP"
                        enabled={security.twoFactor}
                        onChange={(v) => setSecurity({ ...security, twoFactor: v })}
                    />
                    <div className="flex items-center justify-between rounded-lg border border-border p-4">
                        <div>
                            <p className="font-medium">Session Timeout</p>
                            <p className="text-sm text-gray-400">Auto-logout after inactivity</p>
                        </div>
                        <select
                            value={security.sessionTimeout}
                            onChange={(e) => setSecurity({ ...security, sessionTimeout: parseInt(e.target.value) })}
                            className="rounded-lg border border-border bg-surface-lighter px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
                        >
                            <option value={15}>15 minutes</option>
                            <option value={30}>30 minutes</option>
                            <option value={60}>1 hour</option>
                            <option value={120}>2 hours</option>
                        </select>
                    </div>
                    <NavigationItem
                        icon={<Lock />}
                        label="Change Password"
                        description="Update your account password"
                        href="/dashboard/settings/password"
                    />
                </div>
            </div>

            {/* Appearance */}
            <div className="bento-card">
                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                        <Moon className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold">Appearance</h2>
                        <p className="text-sm text-gray-400">Customize the look and feel</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between rounded-lg border border-border p-4">
                        <div>
                            <p className="font-medium">Theme</p>
                            <p className="text-sm text-gray-400">Choose your preferred color scheme</p>
                        </div>
                        <div className="flex gap-2">
                            <button className="rounded-lg bg-primary-500/20 px-4 py-2 text-sm font-medium text-primary-400">
                                Dark
                            </button>
                            <button className="rounded-lg bg-surface-lighter px-4 py-2 text-sm font-medium text-gray-400 hover:bg-surface-light">
                                Light
                            </button>
                            <button className="rounded-lg bg-surface-lighter px-4 py-2 text-sm font-medium text-gray-400 hover:bg-surface-light">
                                System
                            </button>
                        </div>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-border p-4">
                        <div>
                            <p className="font-medium">Language</p>
                            <p className="text-sm text-gray-400">Select your preferred language</p>
                        </div>
                        <select className="rounded-lg border border-border bg-surface-lighter px-3 py-2 text-sm focus:border-primary-500 focus:outline-none">
                            <option value="en">English</option>
                            <option value="hi">हिन्दी</option>
                            <option value="ta">தமிழ்</option>
                            <option value="te">తెలుగు</option>
                            <option value="mr">मराठी</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Data & Privacy */}
            <div className="bento-card">
                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400">
                        <FileText className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold">Data & Privacy</h2>
                        <p className="text-sm text-gray-400">Manage your data and privacy preferences</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <NavigationItem
                        icon={<Download />}
                        label="Export Data"
                        description="Download all your data in a portable format"
                        href="/dashboard/settings/export"
                    />
                    <NavigationItem
                        icon={<FileText />}
                        label="Privacy Policy"
                        description="Read our privacy policy and terms"
                        href="/privacy"
                    />
                    <NavigationItem
                        icon={<Shield />}
                        label="DPDP Compliance"
                        description="View your compliance status and certificates"
                        href="/dashboard/certificates"
                    />
                </div>
            </div>

            {/* Billing (for CA Partners and Enterprise) */}
            <div className="bento-card">
                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
                        <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold">Billing & Subscription</h2>
                        <p className="text-sm text-gray-400">Manage your plan and payment methods</p>
                    </div>
                </div>

                <div className="mb-4 rounded-lg bg-primary-500/10 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-sm text-gray-400">Current Plan</span>
                            <p className="text-xl font-bold text-primary-400">Professional</p>
                        </div>
                        <button className="rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-600">
                            Upgrade Plan
                        </button>
                    </div>
                </div>

                <div className="space-y-4">
                    <NavigationItem
                        icon={<CreditCard />}
                        label="Payment Methods"
                        description="Add or update payment methods"
                        href="/dashboard/settings/billing"
                    />
                    <NavigationItem
                        icon={<FileText />}
                        label="Invoices"
                        description="View and download past invoices"
                        href="/dashboard/settings/invoices"
                    />
                </div>
            </div>

            {/* Danger Zone */}
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
                <h2 className="mb-2 text-lg font-semibold text-red-400">Danger Zone</h2>
                <p className="mb-4 text-sm text-gray-400">
                    These actions are irreversible. Please proceed with caution.
                </p>
                <div className="flex gap-3">
                    <button className="rounded-lg border border-red-500/50 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10">
                        Delete All Data
                    </button>
                    <button className="rounded-lg border border-red-500/50 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10">
                        Delete Account
                    </button>
                </div>
            </div>
        </div>
    )
}

function ToggleSetting({
    label,
    description,
    enabled,
    onChange,
}: {
    label: string
    description: string
    enabled: boolean
    onChange: (value: boolean) => void
}) {
    return (
        <div className="flex items-center justify-between rounded-lg border border-border p-4">
            <div>
                <p className="font-medium">{label}</p>
                <p className="text-sm text-gray-400">{description}</p>
            </div>
            <button
                onClick={() => onChange(!enabled)}
                className={`relative h-6 w-11 rounded-full transition ${enabled ? 'bg-primary-500' : 'bg-gray-600'
                    }`}
            >
                <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${enabled ? 'left-5' : 'left-0.5'
                        }`}
                />
            </button>
        </div>
    )
}

function NavigationItem({
    icon,
    label,
    description,
    href,
}: {
    icon: React.ReactNode
    label: string
    description: string
    href: string
}) {
    return (
        <a
            href={href}
            className="flex items-center justify-between rounded-lg border border-border p-4 transition hover:border-primary-500/30 hover:bg-surface-light"
        >
            <div className="flex items-center gap-3">
                <div className="text-gray-400">{icon}</div>
                <div>
                    <p className="font-medium">{label}</p>
                    <p className="text-sm text-gray-400">{description}</p>
                </div>
            </div>
            <ChevronRight className="h-5 w-5 text-gray-400" />
        </a>
    )
}
