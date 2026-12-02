import { Shield, Smartphone } from 'lucide-react'
import Link from 'next/link'

export default function MobileOnlyPage() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-surface-dark p-8 text-center">
            <div className="mx-auto max-w-md space-y-6">
                {/* Icon */}
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-2xl bg-primary-500/10">
                    <Smartphone className="h-12 w-12 text-primary-500" />
                </div>

                {/* Title */}
                <h1 className="text-3xl font-bold">Mobile App Only</h1>

                {/* Description */}
                <p className="text-gray-400">
                    As a <strong className="text-white">Solo Business Owner</strong>, you have full access
                    to all Surety features through our mobile app. The web dashboard is reserved for
                    CA Partners and Enterprise accounts.
                </p>

                {/* Mobile Features */}
                <div className="rounded-xl border border-border bg-surface-light p-6 text-left">
                    <h2 className="mb-4 font-semibold">Available on Mobile:</h2>
                    <ul className="space-y-3 text-sm text-gray-300">
                        <li className="flex items-center gap-2">
                            <span className="text-emerald-400">✓</span>
                            Auto-detect & vault PII documents
                        </li>
                        <li className="flex items-center gap-2">
                            <span className="text-emerald-400">✓</span>
                            View encrypted vault
                        </li>
                        <li className="flex items-center gap-2">
                            <span className="text-emerald-400">✓</span>
                            Send consent requests via WhatsApp
                        </li>
                        <li className="flex items-center gap-2">
                            <span className="text-emerald-400">✓</span>
                            Track compliance score
                        </li>
                        <li className="flex items-center gap-2">
                            <span className="text-emerald-400">✓</span>
                            Generate certificates & ROPA
                        </li>
                    </ul>
                </div>

                {/* Download CTA */}
                <div className="space-y-4">
                    <p className="text-sm text-gray-500">
                        Download the Surety app to get started:
                    </p>
                    <div className="flex justify-center gap-4">
                        <a
                            href="#"
                            className="rounded-xl bg-surface-light px-6 py-3 font-medium transition hover:bg-surface-lighter"
                        >
                            <span className="flex items-center gap-2">
                                📱 App Store
                            </span>
                        </a>
                        <a
                            href="#"
                            className="rounded-xl bg-surface-light px-6 py-3 font-medium transition hover:bg-surface-lighter"
                        >
                            <span className="flex items-center gap-2">
                                🤖 Play Store
                            </span>
                        </a>
                    </div>
                </div>

                {/* Upgrade CTA */}
                <div className="rounded-xl border border-primary-500/30 bg-primary-500/5 p-4">
                    <p className="text-sm text-primary-300">
                        Need web dashboard access?{' '}
                        <Link href="/pricing" className="font-medium underline">
                            Upgrade to Enterprise
                        </Link>{' '}
                        or{' '}
                        <Link href="/contact" className="font-medium underline">
                            partner with a CA
                        </Link>.
                    </p>
                </div>
            </div>
        </div>
    )
}
