'use client'

import Link from 'next/link'
import { Shield, Mail, Phone, MapPin, Clock, ArrowRight, AlertTriangle } from 'lucide-react'

export default function GrievancePage() {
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
                    <h1 className="text-4xl font-bold mb-4">Grievance Redressal Mechanism</h1>
                    <p className="text-gray-400">Last Updated: January 15, 2026</p>
                </div>

                {/* DPDP Notice */}
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-6 mb-8">
                    <p className="text-gray-300">
                        In accordance with <strong className="text-amber-400">Section 13 of the Digital Personal Data Protection (DPDP) Act, 2023</strong>,
                        Kavach Privacy Technologies Pvt. Ltd. has established a dedicated channel for the redressal of any grievances
                        you may have regarding the processing of your personal data.
                    </p>
                </div>

                {/* Tier 1: Internal */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-500 text-sm font-bold">1</span>
                        Tier 1: Internal Nodal Officer
                    </h2>

                    <p className="text-gray-300 mb-6">
                        If you believe your data rights have been infringed, please contact our designated <strong>Grievance Officer</strong> first.
                    </p>

                    <div className="rounded-xl border border-border bg-surface-light p-6 space-y-4">
                        <div className="flex items-start gap-4">
                            <div className="rounded-lg bg-primary-500/20 p-2">
                                <Mail className="h-5 w-5 text-primary-400" />
                            </div>
                            <div>
                                <p className="font-semibold">Mohana N. Venkatesha</p>
                                <p className="text-sm text-gray-400">Nodal Grievance Officer</p>
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="flex items-center gap-3">
                                <Mail className="h-4 w-4 text-gray-400" />
                                <a href="mailto:grievance@kavachprivacy.com" className="text-primary-400 hover:underline">
                                    grievance@kavachprivacy.com
                                </a>
                            </div>
                            <div className="flex items-center gap-3">
                                <Phone className="h-4 w-4 text-gray-400" />
                                <span className="text-gray-300">+91 [Contact Number]</span>
                            </div>
                            <div className="flex items-start gap-3 md:col-span-2">
                                <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                                <span className="text-gray-300">
                                    Kavach Privacy Technologies Pvt. Ltd.<br />
                                    Hassan, Karnataka - 573201, India
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Kannada Section */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6">ದೂರು ನಿವಾರಣಾ ಮಾಹಿತಿ (Kannada Version)</h2>

                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <p className="text-gray-300 mb-4">
                            ಡಿಜಿಟಲ್ ವೈಯಕ್ತಿಕ ಡೇಟಾ ಸಂರಕ್ಷಣಾ ಕಾಯಿದೆ (DPDP), 2023 ರ ಅಡಿಯಲ್ಲಿ, ನಿಮ್ಮ ಡೇಟಾ ಹಕ್ಕುಗಳಿಗೆ ಸಂಬಂಧಿಸಿದ
                            ಯಾವುದೇ ದೂರುಗಳನ್ನು ಪರಿಹರಿಸಲು ನಾವು ಬದ್ಧರಾಗಿದ್ದೇವೆ.
                        </p>
                        <ul className="space-y-2 text-gray-300">
                            <li><strong>ಹೆಸರು:</strong> ಮೋಹನ ಎನ್. ವೆಂಕಟೇಶ</li>
                            <li><strong>ಇಮೇಲ್:</strong> grievance@kavachprivacy.com</li>
                        </ul>
                    </div>
                </section>

                {/* Timelines */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Clock className="h-6 w-6 text-primary-400" />
                        Grievance Timelines
                    </h2>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-border bg-surface-light p-6">
                            <p className="text-3xl font-bold text-primary-400 mb-2">24 Hours</p>
                            <p className="text-gray-400">Acknowledgment with Tracking Number</p>
                        </div>
                        <div className="rounded-xl border border-border bg-surface-light p-6">
                            <p className="text-3xl font-bold text-emerald-400 mb-2">7-30 Days</p>
                            <p className="text-gray-400">Resolution depending on complexity</p>
                        </div>
                    </div>
                </section>

                {/* Tier 2: Escalation */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 text-sm font-bold text-black">2</span>
                        Tier 2: Escalation to Data Protection Board
                    </h2>

                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-6">
                        <div className="flex items-start gap-4">
                            <AlertTriangle className="h-6 w-6 text-amber-400 shrink-0 mt-1" />
                            <div>
                                <p className="text-gray-300 mb-4">
                                    If you are not satisfied with our internal resolution, or if you do not receive a response within 30 days,
                                    you may approach the <strong className="text-amber-400">Data Protection Board of India (DPB)</strong>.
                                </p>
                                <a
                                    href="https://www.dpb.gov.in"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 font-medium text-black hover:bg-amber-400 transition"
                                >
                                    Visit DPB Portal <ArrowRight className="h-4 w-4" />
                                </a>
                            </div>
                        </div>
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
