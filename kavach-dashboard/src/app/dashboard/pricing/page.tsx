'use client'

import { useState } from 'react'
import {
    Crown,
    CheckCircle,
    Star,
    ArrowRight,
    Shield,
    Zap,
    Clock,
    Users,
    FileText,
    Award
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

// This would come from auth context in production
const mockCurrentPlan = {
    tier: 'basic', // 'basic' | 'premium'
    type: 'solo_owner', // 'solo_owner' | 'ca_partner' | 'enterprise_owner'
    price: 499,
    staffLimit: 3,
    validUntil: '2026-02-15',
}

export default function CurrentPlanPage() {
    const { colors } = useTheme()
    const [upgrading, setUpgrading] = useState(false)
    const isPremium = mockCurrentPlan.tier === 'premium'

    const handleUpgrade = async () => {
        setUpgrading(true)
        await new Promise((r) => setTimeout(r, 2000))
        setUpgrading(false)
        // In production: redirect to payment gateway
    }

    const basicFeatures = [
        'Gallery scanner',
        '100 document vault',
        'Daily wipe schedule',
        'Email support',
        'Standard badge',
        `Up to ${mockCurrentPlan.staffLimit} staff devices`,
    ]

    const premiumFeatures = [
        'Everything in Basic',
        'Unlimited document vault',
        'Hourly wipe schedule',
        'WhatsApp priority support',
        'Gold verified badge',
        'Up to 10 staff devices',
        'Real-time alerts',
        'CA audit support',
    ]

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 style={{ color: colors.textPrimary, fontSize: 24, fontWeight: 700 }}>Your Plan</h1>
                <p style={{ color: colors.textSecondary, fontSize: 13, marginTop: 4 }}>Manage your subscription and billing</p>
            </div>

            {/* Current Plan Card */}
            <div style={{
                borderRadius: 12,
                border: `2px solid ${isPremium ? '#f59e0b' : colors.border}`,
                backgroundColor: isPremium ? '#f59e0b10' : colors.surface,
                padding: 20,
            }}>
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                        <div style={{
                            backgroundColor: isPremium ? '#f59e0b20' : `${colors.accent}20`,
                            borderRadius: 12,
                            padding: 16,
                        }}>
                            {isPremium ? (
                                <Crown className="h-8 w-8" style={{ color: '#f59e0b' }} />
                            ) : (
                                <Shield className="h-8 w-8" style={{ color: colors.accent }} />
                            )}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 style={{ color: colors.textPrimary, fontSize: 22, fontWeight: 700 }}>
                                    {isPremium ? 'Premium Plan' : 'Basic Plan'}
                                </h2>
                                {isPremium && (
                                    <span style={{
                                        backgroundColor: '#f59e0b',
                                        color: '#000',
                                        padding: '3px 8px',
                                        borderRadius: 12,
                                        fontSize: 10,
                                        fontWeight: 700,
                                    }}>
                                        ACTIVE
                                    </span>
                                )}
                            </div>
                            <p style={{ color: colors.textSecondary, fontSize: 13 }}>
                                {mockCurrentPlan.type === 'solo_owner' && 'Solo Business Owner'}
                                {mockCurrentPlan.type === 'ca_partner' && 'CA Partner'}
                                {mockCurrentPlan.type === 'enterprise_owner' && 'Enterprise'}
                            </p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p style={{ color: colors.textPrimary, fontSize: 28, fontWeight: 700 }}>
                            ₹{isPremium ? 999 : 499}
                            <span style={{ fontSize: 16, color: colors.textMuted }}>/mo</span>
                        </p>
                        <p style={{ color: colors.textMuted, fontSize: 12 }}>Renews {mockCurrentPlan.validUntil}</p>
                    </div>
                </div>

                {/* Current Plan Features */}
                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                    {(isPremium ? premiumFeatures : basicFeatures).map((feature) => (
                        <div key={feature} className="flex items-center gap-2" style={{ fontSize: 13 }}>
                            <CheckCircle className="h-4 w-4" style={{ color: isPremium ? '#f59e0b' : colors.success }} />
                            <span style={{ color: colors.textSecondary }}>{feature}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Upgrade Section (only if Basic) */}
            {!isPremium && (
                <div style={{
                    borderRadius: 12,
                    border: `2px dashed #f59e0b50`,
                    backgroundColor: '#f59e0b08',
                    padding: 20,
                }}>
                    <div className="flex items-start gap-4">
                        <div style={{ backgroundColor: '#f59e0b20', borderRadius: 12, padding: 12 }}>
                            <Star className="h-6 w-6" style={{ color: '#f59e0b' }} />
                        </div>
                        <div className="flex-1">
                            <h3 style={{ color: '#fbbf24', fontSize: 17, fontWeight: 700 }}>Upgrade to Premium</h3>
                            <p style={{ color: colors.textSecondary, fontSize: 13, marginTop: 4 }}>
                                Unlock unlimited vault, priority support, gold badge, and more.
                            </p>

                            {/* Premium-only features */}
                            <div className="mt-4 space-y-2">
                                {[
                                    'Unlimited document vault',
                                    'Hourly gallery wipe',
                                    'WhatsApp priority support',
                                    'Gold verified badge',
                                    'Up to 10 staff devices',
                                    'Real-time compliance alerts',
                                ].map((feature) => (
                                    <div key={feature} className="flex items-center gap-2" style={{ fontSize: 13 }}>
                                        <Zap className="h-4 w-4" style={{ color: '#f59e0b' }} />
                                        <span style={{ color: colors.textSecondary }}>{feature}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-5 flex items-center gap-4">
                                <button
                                    onClick={handleUpgrade}
                                    disabled={upgrading}
                                    style={{
                                        backgroundColor: '#f59e0b',
                                        color: '#000',
                                        borderRadius: 10,
                                        padding: '12px 24px',
                                        fontSize: 14,
                                        fontWeight: 600,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8,
                                        opacity: upgrading ? 0.5 : 1,
                                    }}
                                    className="hover:opacity-90 transition-opacity"
                                >
                                    {upgrading ? 'Processing...' : (
                                        <>Upgrade to Premium <ArrowRight className="h-4 w-4" /></>
                                    )}
                                </button>
                                <p style={{ color: colors.textMuted, fontSize: 13 }}>₹999/month • Cancel anytime</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Premium Customer Message */}
            {isPremium && (
                <div style={{
                    borderRadius: 12,
                    border: `1px solid ${colors.success}50`,
                    backgroundColor: `${colors.success}08`,
                    padding: 20,
                }}>
                    <div className="flex items-center gap-4">
                        <div style={{ backgroundColor: `${colors.success}20`, borderRadius: 999, padding: 12 }}>
                            <Award className="h-6 w-6" style={{ color: colors.success }} />
                        </div>
                        <div>
                            <h3 style={{ color: colors.success, fontSize: 17, fontWeight: 700 }}>You're a Premium Customer!</h3>
                            <p style={{ color: colors.textSecondary, fontSize: 13 }}>
                                Thank you for supporting Kavach. You have access to all premium features and priority support.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Usage Stats */}
            <div style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: 12,
                padding: 20,
            }}>
                <h3 style={{ color: colors.textPrimary, fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Current Usage</h3>
                <div className="grid gap-4 sm:grid-cols-3">
                    <UsageCard colors={colors} icon={<Users className="h-4 w-4" />} label="Staff Devices" value={`2 / ${isPremium ? 10 : 3}`} />
                    <UsageCard colors={colors} icon={<FileText className="h-4 w-4" />} label="Documents Vaulted" value={`47 / ${isPremium ? '∞' : 100}`} />
                    <UsageCard colors={colors} icon={<Clock className="h-4 w-4" />} label="Last Gallery Wipe" value="2h ago" />
                </div>
            </div>

            {/* Billing Info */}
            <div style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: 12,
                padding: 20,
            }}>
                <div className="flex items-center justify-between">
                    <div>
                        <h3 style={{ color: colors.textPrimary, fontSize: 16, fontWeight: 600 }}>Billing</h3>
                        <p style={{ color: colors.textSecondary, fontSize: 13 }}>Manage payment method and invoices</p>
                    </div>
                    <button
                        style={{
                            backgroundColor: colors.surfaceAlt,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 8,
                            padding: '10px 16px',
                            fontSize: 13,
                            color: colors.textSecondary,
                        }}
                        className="hover:opacity-80 transition-opacity"
                    >
                        Manage Billing
                    </button>
                </div>
            </div>
        </div>
    )
}

function UsageCard({ colors, icon, label, value }: { colors: any; icon: React.ReactNode; label: string; value: string }) {
    return (
        <div style={{
            backgroundColor: colors.surfaceAlt,
            borderRadius: 10,
            padding: 16,
        }}>
            <div className="flex items-center gap-2" style={{ color: colors.textMuted }}>
                {icon}
                <span style={{ fontSize: 12 }}>{label}</span>
            </div>
            <p style={{ color: colors.textPrimary, fontSize: 22, fontWeight: 700, marginTop: 8 }}>{value}</p>
        </div>
    )
}
