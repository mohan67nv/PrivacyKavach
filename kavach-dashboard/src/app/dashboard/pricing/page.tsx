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
    Phone,
    Award
} from 'lucide-react'

// This would come from auth context in production
const mockCurrentPlan = {
    tier: 'basic', // 'basic' | 'premium'
    type: 'solo_owner', // 'solo_owner' | 'ca_partner' | 'enterprise_owner'
    price: 499,
    staffLimit: 3,
    validUntil: '2026-02-15',
}

export default function CurrentPlanPage() {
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
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold">Your Plan</h1>
                <p className="mt-1 text-gray-400">Manage your subscription and billing</p>
            </div>

            {/* Current Plan Card */}
            <div className={`rounded-2xl border-2 p-6 ${isPremium
                    ? 'border-amber-500 bg-gradient-to-br from-amber-500/10 to-amber-600/5'
                    : 'border-border bg-surface-light'
                }`}>
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                        <div className={`rounded-xl p-4 ${isPremium ? 'bg-amber-500/20' : 'bg-primary-500/20'}`}>
                            {isPremium ? (
                                <Crown className="h-8 w-8 text-amber-400" />
                            ) : (
                                <Shield className="h-8 w-8 text-primary-400" />
                            )}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-2xl font-bold">
                                    {isPremium ? 'Premium Plan' : 'Basic Plan'}
                                </h2>
                                {isPremium && (
                                    <span className="rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-black">
                                        ACTIVE
                                    </span>
                                )}
                            </div>
                            <p className="text-gray-400">
                                {mockCurrentPlan.type === 'solo_owner' && 'Solo Business Owner'}
                                {mockCurrentPlan.type === 'ca_partner' && 'CA Partner'}
                                {mockCurrentPlan.type === 'enterprise_owner' && 'Enterprise'}
                            </p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-3xl font-bold">
                            ₹{isPremium ? 999 : 499}
                            <span className="text-lg text-gray-400">/mo</span>
                        </p>
                        <p className="text-sm text-gray-500">Renews {mockCurrentPlan.validUntil}</p>
                    </div>
                </div>

                {/* Current Plan Features */}
                <div className="mt-6 grid gap-2 sm:grid-cols-2">
                    {(isPremium ? premiumFeatures : basicFeatures).map((feature) => (
                        <div key={feature} className="flex items-center gap-2 text-sm">
                            <CheckCircle className={`h-4 w-4 ${isPremium ? 'text-amber-400' : 'text-emerald-400'}`} />
                            <span className="text-gray-300">{feature}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Upgrade Section (only if Basic) */}
            {!isPremium && (
                <div className="rounded-2xl border-2 border-dashed border-amber-500/50 bg-amber-500/5 p-6">
                    <div className="flex items-start gap-4">
                        <div className="rounded-xl bg-amber-500/20 p-3">
                            <Star className="h-6 w-6 text-amber-400" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-bold text-amber-300">Upgrade to Premium</h3>
                            <p className="mt-1 text-sm text-gray-400">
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
                                    <div key={feature} className="flex items-center gap-2 text-sm">
                                        <Zap className="h-4 w-4 text-amber-400" />
                                        <span className="text-gray-300">{feature}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6 flex items-center gap-4">
                                <button
                                    onClick={handleUpgrade}
                                    disabled={upgrading}
                                    className="flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 font-semibold text-black transition hover:bg-amber-400 disabled:opacity-50"
                                >
                                    {upgrading ? (
                                        'Processing...'
                                    ) : (
                                        <>
                                            Upgrade to Premium <ArrowRight className="h-4 w-4" />
                                        </>
                                    )}
                                </button>
                                <p className="text-sm text-gray-500">₹999/month • Cancel anytime</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Premium Customer Message */}
            {isPremium && (
                <div className="rounded-2xl border border-emerald-500/50 bg-emerald-500/5 p-6">
                    <div className="flex items-center gap-4">
                        <div className="rounded-full bg-emerald-500/20 p-3">
                            <Award className="h-6 w-6 text-emerald-400" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-emerald-300">You're a Premium Customer!</h3>
                            <p className="text-sm text-gray-400">
                                Thank you for supporting Kavach. You have access to all premium features and priority support.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Usage Stats */}
            <div className="rounded-xl border border-border bg-surface-light p-6">
                <h3 className="mb-4 text-lg font-semibold">Current Usage</h3>
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-lg bg-surface-dark p-4">
                        <div className="flex items-center gap-2 text-gray-400">
                            <Users className="h-4 w-4" />
                            <span className="text-sm">Staff Devices</span>
                        </div>
                        <p className="mt-2 text-2xl font-bold">2 / {isPremium ? 10 : 3}</p>
                    </div>
                    <div className="rounded-lg bg-surface-dark p-4">
                        <div className="flex items-center gap-2 text-gray-400">
                            <FileText className="h-4 w-4" />
                            <span className="text-sm">Documents Vaulted</span>
                        </div>
                        <p className="mt-2 text-2xl font-bold">47 / {isPremium ? '∞' : 100}</p>
                    </div>
                    <div className="rounded-lg bg-surface-dark p-4">
                        <div className="flex items-center gap-2 text-gray-400">
                            <Clock className="h-4 w-4" />
                            <span className="text-sm">Last Gallery Wipe</span>
                        </div>
                        <p className="mt-2 text-2xl font-bold">2h ago</p>
                    </div>
                </div>
            </div>

            {/* Billing Info */}
            <div className="rounded-xl border border-border bg-surface-light p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-semibold">Billing</h3>
                        <p className="text-sm text-gray-400">Manage payment method and invoices</p>
                    </div>
                    <button className="rounded-lg bg-surface-dark px-4 py-2 text-sm font-medium text-gray-400 transition hover:text-white">
                        Manage Billing
                    </button>
                </div>
            </div>
        </div>
    )
}
