'use client'

import Link from 'next/link'
import { Shield, Mail, Phone, MapPin, MessageSquare, Headphones, Globe } from 'lucide-react'

export default function ContactPage() {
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
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold mb-4">Get in Touch</h1>
                    <p className="text-gray-400 text-lg">We'd love to hear from you</p>
                </div>

                {/* Contact Cards */}
                <div className="grid gap-6 md:grid-cols-2 mb-12">
                    {/* Sales */}
                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="rounded-lg bg-primary-500/20 p-3">
                                <MessageSquare className="h-6 w-6 text-primary-400" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">Sales & Partnerships</h3>
                                <p className="text-sm text-gray-400">Enterprise deals, CA partnerships</p>
                            </div>
                        </div>
                        <a href="mailto:sales@kavachprivacy.com" className="text-primary-400 hover:underline text-lg">
                            sales@kavachprivacy.com
                        </a>
                    </div>

                    {/* Support */}
                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="rounded-lg bg-emerald-500/20 p-3">
                                <Headphones className="h-6 w-6 text-emerald-400" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">Technical Support</h3>
                                <p className="text-sm text-gray-400">App issues, dashboard help</p>
                            </div>
                        </div>
                        <a href="mailto:support@kavachprivacy.com" className="text-emerald-400 hover:underline text-lg">
                            support@kavachprivacy.com
                        </a>
                    </div>

                    {/* Press */}
                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="rounded-lg bg-amber-500/20 p-3">
                                <Globe className="h-6 w-6 text-amber-400" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">Media & Press</h3>
                                <p className="text-sm text-gray-400">Interview requests, press kits</p>
                            </div>
                        </div>
                        <a href="mailto:press@kavachprivacy.com" className="text-amber-400 hover:underline text-lg">
                            press@kavachprivacy.com
                        </a>
                    </div>

                    {/* General */}
                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="rounded-lg bg-blue-500/20 p-3">
                                <Mail className="h-6 w-6 text-blue-400" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">General Inquiries</h3>
                                <p className="text-sm text-gray-400">Everything else</p>
                            </div>
                        </div>
                        <a href="mailto:hello@kavachprivacy.com" className="text-blue-400 hover:underline text-lg">
                            hello@kavachprivacy.com
                        </a>
                    </div>
                </div>

                {/* Offices */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6">Our Offices</h2>

                    <div className="grid gap-6 md:grid-cols-2">
                        {/* India HQ */}
                        <div className="rounded-xl border border-border bg-surface-light p-6">
                            <div className="flex items-start gap-4 mb-4">
                                <div className="rounded-lg bg-emerald-500/20 p-2">
                                    <MapPin className="h-5 w-5 text-emerald-400" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg flex items-center gap-2">
                                        🇮🇳 India Headquarters
                                    </h3>
                                    <p className="text-sm text-gray-400">Registered Office</p>
                                </div>
                            </div>
                            <p className="text-gray-300">
                                Kavach Privacy Technologies Pvt. Ltd.<br />
                                [Your Street Address]<br />
                                Hassan, Karnataka - 573201<br />
                                India
                            </p>
                        </div>

                        {/* Germany */}
                        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-6">
                            <div className="flex items-start gap-4 mb-4">
                                <div className="rounded-lg bg-amber-500/20 p-2">
                                    <MapPin className="h-5 w-5 text-amber-400" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg flex items-center gap-2">
                                        🇩🇪 German Liaison Office
                                    </h3>
                                    <p className="text-sm text-gray-400">European Contact</p>
                                </div>
                            </div>
                            <p className="text-gray-300">
                                Annenstr 29<br />
                                31134 Hildesheim<br />
                                Germany
                            </p>
                        </div>
                    </div>
                </section>

                {/* Phone */}
                <section className="mb-12">
                    <div className="rounded-xl border border-border bg-surface-light p-6 flex items-center gap-4">
                        <div className="rounded-lg bg-primary-500/20 p-3">
                            <Phone className="h-6 w-6 text-primary-400" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Phone</p>
                            <p className="text-xl font-bold">+91 [Your Number]</p>
                        </div>
                    </div>
                </section>

                {/* Quick Links */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6">Quick Links</h2>
                    <div className="flex flex-wrap gap-3">
                        <Link href="/grievance" className="rounded-lg bg-surface-light px-4 py-2 text-gray-400 hover:text-white transition">
                            Grievance Redressal
                        </Link>
                        <Link href="/rights" className="rounded-lg bg-surface-light px-4 py-2 text-gray-400 hover:text-white transition">
                            Data Rights
                        </Link>
                        <Link href="/sla" className="rounded-lg bg-surface-light px-4 py-2 text-gray-400 hover:text-white transition">
                            SLA
                        </Link>
                        <Link href="/#faq" className="rounded-lg bg-surface-light px-4 py-2 text-gray-400 hover:text-white transition">
                            FAQ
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
