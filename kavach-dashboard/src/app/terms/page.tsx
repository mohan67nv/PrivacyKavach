'use client'

import Link from 'next/link'
import { Shield, FileText, CreditCard, Trash2, Scale, CheckCircle } from 'lucide-react'

export default function TermsPage() {
    return (
        <main className="min-h-screen bg-surface-dark">
            {/* Header */}
            <nav className="border-b border-border/50 bg-surface-dark/80 backdrop-blur-lg sticky top-0 z-50">
                <div className="mx-auto max-w-5xl px-6 py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-emerald-500">
                            <Shield className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-xl font-bold">Privacy Kavach</span>
                    </Link>
                    <Link href="/" className="text-gray-400 hover:text-white transition">← Back to Home</Link>
                </div>
            </nav>

            <div className="mx-auto max-w-4xl px-6 py-16">
                {/* Title */}
                <div className="mb-12">
                    <h1 className="text-4xl font-bold mb-4">Terms of Service</h1>
                    <p className="text-gray-400">Effective Date: January 15, 2026 | Version 2.0</p>
                </div>

                {/* Kannada Summary */}
                <section className="mb-12">
                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-6">
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            🇮🇳 ಸೇವಾ ನಿಯಮಗಳ ಸಾರಾಂಶ (Kannada Summary)
                        </h2>
                        <div className="space-y-4 text-gray-300">
                            <p>
                                <strong>1. ಅಪ್ಲಿಕೇಶನ್ ಬಳಕೆ:</strong> ಕವಚ ಅಪ್ಲಿಕೇಶನ್ ಅನ್ನು ನಿಮ್ಮ ವ್ಯವಹಾರದ ಡೇಟಾ ಸುರಕ್ಷತೆಗಾಗಿ ಮಾತ್ರ ಬಳಸಬೇಕು.
                            </p>
                            <p>
                                <strong>2. ಡೇಟಾ ಸುರಕ್ಷತೆ:</strong> ನಿಮ್ಮ ಸಿಬ್ಬಂದಿಯ ಫೋನ್‌ಗಳಿಂದ ಗ್ರಾಹಕರ ದಾಖಲೆಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಕ್ಲೌಡ್‌ಗೆ ವರ್ಗಾಯಿಸುವುದು ನಮ್ಮ ಜವಾಬ್ದಾರಿ.
                            </p>
                            <p>
                                <strong>3. ಚಂದಾದಾರಿಕೆ:</strong> ಆಯ್ದುಕೊಂಡ ಪ್ಲಾನ್ ಪ್ರಕಾರ ತಿಂಗಳು ಅಥವಾ ವರ್ಷಕ್ಕೊಮ್ಮೆ ಶುಲ್ಕ ಪಾವತಿಸಬೇಕು.
                            </p>
                            <p>
                                <strong>4. ಕಾನೂನು ವ್ಯಾಪ್ತಿ:</strong> ಯಾವುದೇ ವಿವಾದಗಳನ್ನು ಕರ್ನಾಟಕದ ನ್ಯಾಯಾಲಯಗಳಲ್ಲಿ ಬಗೆಹರಿಸಲಾಗುವುದು.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Section 1: App Usage */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <FileText className="h-6 w-6 text-primary-400" />
                        1. Application Usage
                    </h2>
                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <ul className="space-y-3">
                            {[
                                'The Kavach application is licensed, not sold, to you for business data protection purposes only.',
                                'You agree to provide accurate business information during registration.',
                                'You are responsible for maintaining the confidentiality of your account credentials.',
                                'Unauthorized use or distribution of the application is strictly prohibited.',
                            ].map((item, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-gray-300">
                                    <CheckCircle className="h-4 w-4 text-primary-400 mt-1 shrink-0" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* Section 2: Data Security */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Shield className="h-6 w-6 text-emerald-400" />
                        2. Data Security & Responsibility
                    </h2>
                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="rounded-lg bg-surface-dark p-4">
                                <p className="font-bold text-emerald-400 mb-2">Our Responsibility</p>
                                <ul className="space-y-2 text-sm text-gray-400">
                                    <li>• Secure cloud transfer of documents</li>
                                    <li>• Encrypted storage (AES-256)</li>
                                    <li>• Gallery wipe execution</li>
                                    <li>• DPDP Act compliance</li>
                                </ul>
                            </div>
                            <div className="rounded-lg bg-surface-dark p-4">
                                <p className="font-bold text-amber-400 mb-2">Your Responsibility</p>
                                <ul className="space-y-2 text-sm text-gray-400">
                                    <li>• Keeping credentials confidential</li>
                                    <li>• Managing staff device access</li>
                                    <li>• Obtaining customer consent</li>
                                    <li>• Reporting security incidents</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 3: Subscription */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <CreditCard className="h-6 w-6 text-blue-400" />
                        3. Subscription & Payments
                    </h2>
                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <ul className="space-y-3">
                            {[
                                'Subscription fees are billed monthly or annually based on your selected plan.',
                                'Prices are displayed in INR and are subject to applicable taxes (GST 18%).',
                                'Failure to pay may result in service suspension after a 7-day grace period.',
                                'Enterprise clients may be invoiced separately as per their contract terms.',
                            ].map((item, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-gray-300">
                                    <CheckCircle className="h-4 w-4 text-blue-400 mt-1 shrink-0" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* Section 4: Data Erasure */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Trash2 className="h-6 w-6 text-red-400" />
                        4. Data Erasure
                    </h2>
                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <p className="text-gray-300 mb-4">
                            Upon subscription cancellation, your data will be permanently erased from our servers
                            within <strong className="text-red-400">180 days</strong>, unless retention is required by:
                        </p>
                        <ul className="space-y-2 text-gray-400">
                            <li>• Indian Income Tax Act</li>
                            <li>• Healthcare record retention laws</li>
                            <li>• RBI/SEBI compliance requirements</li>
                        </ul>
                    </div>
                </section>

                {/* Section 5: Jurisdiction */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Scale className="h-6 w-6 text-purple-400" />
                        5. Legal Jurisdiction
                    </h2>
                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <p className="text-gray-300">
                            These Terms shall be governed by and construed in accordance with the laws of India.
                            Any disputes arising shall be subject to the exclusive jurisdiction of the courts in
                            <strong className="text-purple-400"> Hassan or Bengaluru, Karnataka</strong>.
                        </p>
                    </div>
                </section>

                {/* Links */}
                <section className="mb-12">
                    <h2 className="text-xl font-bold mb-4">Related Documents</h2>
                    <div className="flex flex-wrap gap-3">
                        <Link href="/privacy" className="rounded-lg bg-surface-light px-4 py-2 text-primary-400 hover:bg-surface-light/80 transition">
                            Privacy Policy
                        </Link>
                        <Link href="/grievance" className="rounded-lg bg-surface-light px-4 py-2 text-primary-400 hover:bg-surface-light/80 transition">
                            Grievance Redressal
                        </Link>
                        <Link href="/sla" className="rounded-lg bg-surface-light px-4 py-2 text-primary-400 hover:bg-surface-light/80 transition">
                            Service Level Agreement
                        </Link>
                    </div>
                </section>

                {/* Footer */}
                <div className="border-t border-border pt-8 text-center text-sm text-gray-500">
                    <p>© 2026 Kavach Privacy Technologies Pvt. Ltd. All Rights Reserved.</p>
                </div>
            </div>
        </main>
    )
}
