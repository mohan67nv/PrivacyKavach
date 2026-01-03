'use client'

import Link from 'next/link'
import { Shield, Building2, User, Globe, Mail, Phone, MapPin } from 'lucide-react'

export default function ImpressumPage() {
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
                    <h1 className="text-4xl font-bold mb-4">Impressum (Legal Notice)</h1>
                    <p className="text-gray-400">Corporate Information & Legal Disclosure</p>
                </div>

                {/* Company Details */}
                <section className="mb-12">
                    <div className="rounded-xl border border-border bg-surface-light p-8">
                        <div className="flex items-start gap-4 mb-6">
                            <div className="rounded-xl bg-primary-500/20 p-4">
                                <Building2 className="h-8 w-8 text-primary-400" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold">Kavach Privacy Technologies Pvt. Ltd.</h2>
                                <p className="text-gray-400">Private Limited Company incorporated in India</p>
                            </div>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                            <div>
                                <p className="text-sm text-gray-400 mb-1">Corporate Identity Number (CIN)</p>
                                <p className="font-medium">[Your CIN Number]</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-400 mb-1">GST Number</p>
                                <p className="font-medium">[Your GST Number]</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Registered Office */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <MapPin className="h-6 w-6 text-emerald-400" />
                        Registered Office (India)
                    </h2>

                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <p className="text-lg font-medium mb-2">India Headquarters</p>
                        <p className="text-gray-300">
                            Kavach Privacy Technologies Pvt. Ltd.<br />
                            [Your Street Address]<br />
                            Hassan, Karnataka - 573201, India
                        </p>
                    </div>
                </section>

                {/* Representation */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <User className="h-6 w-6 text-blue-400" />
                        Represented By
                    </h2>

                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-emerald-500 text-2xl font-bold">
                                MV
                            </div>
                            <div>
                                <p className="text-xl font-bold">Mohana Nyamanahalli Venkatesha</p>
                                <p className="text-gray-400">Managing Director & Founder</p>
                                <p className="text-sm text-primary-400">M.Sc. Data Analytics, University of Hildesheim, Germany</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Contact */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6">Contact Information</h2>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-border bg-surface-light p-5 flex items-center gap-4">
                            <Mail className="h-5 w-5 text-primary-400" />
                            <div>
                                <p className="text-sm text-gray-400">Email</p>
                                <a href="mailto:hello@kavachprivacy.com" className="text-primary-400 hover:underline">
                                    hello@kavachprivacy.com
                                </a>
                            </div>
                        </div>
                        <div className="rounded-xl border border-border bg-surface-light p-5 flex items-center gap-4">
                            <Phone className="h-5 w-5 text-primary-400" />
                            <div>
                                <p className="text-sm text-gray-400">Phone</p>
                                <p className="font-medium">+91 [Your Number]</p>
                            </div>
                        </div>
                        <div className="rounded-xl border border-border bg-surface-light p-5 flex items-center gap-4 md:col-span-2">
                            <Globe className="h-5 w-5 text-primary-400" />
                            <div>
                                <p className="text-sm text-gray-400">Website</p>
                                <a href="https://www.kavachprivacy.com" className="text-primary-400 hover:underline">
                                    www.kavachprivacy.com
                                </a>
                            </div>
                        </div>
                    </div>
                </section>

                {/* German Liaison */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        🇩🇪 German Liaison Office
                    </h2>

                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-6">
                        <p className="text-gray-300">
                            Annenstr 29<br />
                            31134 Hildesheim, Germany
                        </p>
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
