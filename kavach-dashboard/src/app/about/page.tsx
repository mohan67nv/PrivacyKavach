'use client'

import Link from 'next/link'
import { Shield, Target, GraduationCap, Cpu, Heart, Globe, ArrowRight } from 'lucide-react'

export default function AboutPage() {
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
                {/* Hero */}
                <div className="text-center mb-16">
                    <h1 className="text-4xl font-bold mb-4">From Germany to Bharat</h1>
                    <p className="text-xl text-primary-400">The Kavach Story</p>
                </div>

                {/* Origin Story */}
                <section className="mb-16">
                    <div className="rounded-2xl border border-border bg-surface-light p-8">
                        <div className="flex items-start gap-4 mb-6">
                            <div className="rounded-xl bg-blue-500/20 p-4">
                                <GraduationCap className="h-8 w-8 text-blue-400" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold">The Beginning</h2>
                                <p className="text-sm text-gray-400">University of Hildesheim, Germany</p>
                            </div>
                        </div>

                        <p className="text-gray-300 text-lg leading-relaxed">
                            Kavach was born out of a simple observation at the <strong className="text-blue-400">University of Hildesheim, Germany</strong>.
                            Our founder, <strong className="text-primary-400">Mohana Nyamanahalli Venkatesha</strong>, while pursuing his M.Sc. in Data Analytics,
                            realized that while Europe was protected by GDPR, Indian small and medium enterprises (MSMEs) were dangerously
                            exposed to data leaks via common apps like WhatsApp.
                        </p>
                    </div>
                </section>

                {/* Mission */}
                <section className="mb-16">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Target className="h-6 w-6 text-emerald-400" />
                        Our Mission
                    </h2>

                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-8">
                        <p className="text-xl text-gray-300 leading-relaxed">
                            To bring <strong className="text-emerald-400">world-class, German-standard data privacy</strong> to the heart of India.
                            We started in <strong className="text-emerald-400">Hassan, Karnataka</strong>, with a vision to protect
                            <strong className="text-emerald-400"> 7.5 crore Indian businesses</strong> from regulatory fines and digital identity theft.
                        </p>
                    </div>
                </section>

                {/* Technology */}
                <section className="mb-16">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Cpu className="h-6 w-6 text-blue-400" />
                        Our Technology
                    </h2>

                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <p className="text-gray-300 text-lg mb-6">
                            We don't just build apps; we build <strong className="text-blue-400">"Unkillable" C++ engines</strong> that run silently
                            in the background, ensuring that a staff member's convenience never becomes a business owner's legal nightmare.
                        </p>

                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="rounded-lg bg-surface-dark p-4 text-center">
                                <p className="text-2xl font-bold text-primary-400 mb-1">C++</p>
                                <p className="text-sm text-gray-500">Native Engine</p>
                            </div>
                            <div className="rounded-lg bg-surface-dark p-4 text-center">
                                <p className="text-2xl font-bold text-primary-400 mb-1">LiteRT</p>
                                <p className="text-sm text-gray-500">On-Device AI</p>
                            </div>
                            <div className="rounded-lg bg-surface-dark p-4 text-center">
                                <p className="text-2xl font-bold text-primary-400 mb-1">AES-256</p>
                                <p className="text-sm text-gray-500">Military Encryption</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Founder */}
                <section className="mb-16">
                    <h2 className="text-2xl font-bold mb-6">The Founder</h2>

                    <div className="rounded-xl border border-border bg-surface-light p-8">
                        <div className="flex flex-col md:flex-row items-center gap-6">
                            <div className="flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-emerald-500 text-5xl font-bold shrink-0">
                                MV
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold mb-2">Mohana Nyamanahalli Venkatesha</h3>
                                <p className="text-primary-400 mb-4">Founder & Managing Director</p>
                                <div className="flex flex-wrap gap-2">
                                    <span className="rounded-full bg-blue-500/20 px-3 py-1 text-sm text-blue-400">M.Sc. Data Analytics</span>
                                    <span className="rounded-full bg-amber-500/20 px-3 py-1 text-sm text-amber-400">Hildesheim, Germany</span>
                                    <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-sm text-emerald-400">Hassan, Karnataka</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Values */}
                <section className="mb-16">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Heart className="h-6 w-6 text-red-400" />
                        Our Values
                    </h2>

                    <div className="grid gap-4 md:grid-cols-2">
                        {[
                            { title: 'Privacy First', desc: 'Your data never leaves your device unless encrypted' },
                            { title: 'Transparency', desc: 'Clear policies in English and Kannada' },
                            { title: 'Local Focus', desc: 'Built for Indian businesses, by Indians' },
                            { title: 'German Engineering', desc: 'World-class standards, Bharat pricing' },
                        ].map((value, idx) => (
                            <div key={idx} className="rounded-xl border border-border bg-surface-light p-5">
                                <h3 className="font-bold mb-1">{value.title}</h3>
                                <p className="text-sm text-gray-400">{value.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* CTA */}
                <section className="mb-12">
                    <div className="rounded-xl bg-gradient-to-r from-primary-500/20 to-emerald-500/20 border border-primary-500/30 p-8 text-center">
                        <h2 className="text-2xl font-bold mb-4">Ready to Protect Your Business?</h2>
                        <p className="text-gray-400 mb-6">Join 7.5 lakh Indian MSMEs on the path to DPDP 2026 compliance.</p>
                        <Link
                            href="/#pricing"
                            className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-3 font-semibold text-white hover:bg-primary-600 transition"
                        >
                            Get Started <ArrowRight className="h-4 w-4" />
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
