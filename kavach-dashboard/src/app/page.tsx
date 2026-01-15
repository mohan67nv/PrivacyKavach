import Link from 'next/link'
import { ArrowRight, Shield, Lock, FileCheck, Users } from 'lucide-react'

export default function HomePage() {
    return (
        <main className="min-h-screen bg-surface-dark">
            {/* Hero Section */}
            <section className="relative overflow-hidden px-6 py-24 sm:py-32 lg:px-8">
                {/* Background gradient */}
                <div className="absolute inset-0 -z-10">
                    <div className="absolute inset-0 bg-gradient-radial from-primary/10 via-transparent to-transparent" />
                    <div className="absolute right-0 top-0 h-96 w-96 bg-primary/5 blur-3xl" />
                    <div className="absolute bottom-0 left-0 h-96 w-96 bg-accent/5 blur-3xl" />
                </div>

                <div className="mx-auto max-w-4xl text-center">
                    {/* Badge */}
                    <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-sm text-primary-400">
                        <Shield className="h-4 w-4" />
                        DPDP Act 2023 Compliant
                    </div>

                    {/* Main heading */}
                    <h1 className="text-5xl font-bold tracking-tight text-white sm:text-7xl">
                        Protect Your
                        <span className="gradient-text"> Business Data</span>
                    </h1>

                    <p className="mt-6 text-lg leading-8 text-gray-400">
                        India's first enterprise-grade data privacy platform for MSMEs.
                        Auto-detect, encrypt, and vault sensitive PII documents.
                        Get compliant in minutes, not months.
                    </p>

                    {/* CTA buttons */}
                    <div className="mt-10 flex items-center justify-center gap-4">
                        <Link
                            href="/login"
                            className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-3 text-base font-semibold text-white transition hover:bg-primary-600 glow-primary"
                        >
                            Get Started <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                            href="/demo"
                            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-6 py-3 text-base font-semibold text-white transition hover:border-primary/50"
                        >
                            Request Demo
                        </Link>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
                <div className="mb-16 text-center">
                    <h2 className="text-3xl font-bold text-white sm:text-4xl">
                        Everything you need for DPDP compliance
                    </h2>
                    <p className="mt-4 text-lg text-gray-400">
                        From detection to deletion, we handle the entire privacy lifecycle.
                    </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    <FeatureCard
                        icon={<Shield className="h-6 w-6" />}
                        title="Auto-Detection"
                        description="AI-powered scanner monitors WhatsApp, Camera, Downloads for PII documents."
                    />
                    <FeatureCard
                        icon={<Lock className="h-6 w-6" />}
                        title="Military Encryption"
                        description="ChaCha20-Poly1305 encryption before any data leaves your device."
                    />
                    <FeatureCard
                        icon={<FileCheck className="h-6 w-6" />}
                        title="Consent Management"
                        description="WhatsApp bot collects customer consent in 22 Indian languages."
                    />
                    <FeatureCard
                        icon={<Users className="h-6 w-6" />}
                        title="Team Management"
                        description="Role-based access with blind vault for staff privacy."
                    />
                </div>
            </section>

            {/* Industries section */}
            <section className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
                <div className="mb-12 text-center">
                    <h2 className="text-3xl font-bold text-white">
                        Built for 13+ Industries
                    </h2>
                </div>

                <div className="flex flex-wrap justify-center gap-4">
                    {industries.map((industry) => (
                        <span
                            key={industry.name}
                            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm text-gray-300"
                        >
                            <span>{industry.icon}</span>
                            {industry.name}
                        </span>
                    ))}
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-border bg-surface-dark px-6 py-12">
                <div className="mx-auto max-w-7xl text-center text-sm text-gray-500">
                    <p>© 2024 Privacy Kavach. All rights reserved.</p>
                    <p className="mt-2">
                        Made with ❤️ for 7.5 Crore Indian MSMEs
                    </p>
                </div>
            </footer>
        </main>
    )
}

function FeatureCard({
    icon,
    title,
    description,
}: {
    icon: React.ReactNode
    title: string
    description: string
}) {
    return (
        <div className="bento-card">
            <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-3 text-primary-400">
                {icon}
            </div>
            <h3 className="mb-2 text-lg font-semibold text-white">{title}</h3>
            <p className="text-sm text-gray-400">{description}</p>
        </div>
    )
}

const industries = [
    { icon: '🧪', name: 'Diagnostic Labs' },
    { icon: '🏥', name: 'Hospitals' },
    { icon: '📋', name: 'CA Firms' },
    { icon: '✈️', name: 'Visa Agents' },
    { icon: '🏠', name: 'Real Estate' },
    { icon: '💎', name: 'Jewelry' },
    { icon: '🏦', name: 'NBFCs' },
    { icon: '📚', name: 'Coaching Centers' },
    { icon: '🎓', name: 'Schools' },
    { icon: '💒', name: 'Marriage Bureaus' },
    { icon: '🛒', name: 'E-commerce' },
    { icon: '🚗', name: 'Automotive' },
    { icon: '💰', name: 'Finance' },
]
