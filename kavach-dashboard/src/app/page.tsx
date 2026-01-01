import Link from 'next/link'
import {
    ArrowRight,
    Shield,
    Lock,
    FileCheck,
    Users,
    Building2,
    Briefcase,
    User,
    CheckCircle,
    ChevronDown,
    Phone,
    Mail,
    MessageCircle,
    Smartphone,
    Monitor,
    Zap,
    Clock,
    Star,
    Award
} from 'lucide-react'

export default function HomePage() {
    return (
        <main className="min-h-screen bg-surface-dark">
            {/* Navigation */}
            <nav className="border-b border-border/50 bg-surface-dark/80 backdrop-blur-lg sticky top-0 z-50">
                <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-emerald-500">
                            <Shield className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-xl font-bold">Privacy Kavach</span>
                    </Link>

                    <div className="hidden md:flex items-center gap-8">
                        <a href="#about" className="text-gray-400 hover:text-white transition">About</a>
                        <a href="#products" className="text-gray-400 hover:text-white transition">Products</a>
                        <a href="#pricing" className="text-gray-400 hover:text-white transition">Pricing</a>
                        <a href="#faq" className="text-gray-400 hover:text-white transition">FAQ</a>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link href="/login" className="text-gray-400 hover:text-white transition px-4 py-2">
                            Login
                        </Link>
                        <Link
                            href="/register"
                            className="rounded-lg bg-primary-500 px-4 py-2 font-medium text-white hover:bg-primary-600 transition"
                        >
                            Get Started
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative overflow-hidden px-6 py-24 sm:py-32 lg:px-8">
                <div className="absolute inset-0 -z-10">
                    <div className="absolute inset-0 bg-gradient-radial from-primary/10 via-transparent to-transparent" />
                    <div className="absolute right-0 top-0 h-96 w-96 bg-primary/5 blur-3xl" />
                    <div className="absolute bottom-0 left-0 h-96 w-96 bg-accent/5 blur-3xl" />
                </div>

                <div className="mx-auto max-w-4xl text-center">
                    <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-sm text-primary-400">
                        <Shield className="h-4 w-4" />
                        DPDP Act 2026 Compliant
                    </div>

                    <h1 className="text-5xl font-bold tracking-tight text-white sm:text-7xl">
                        Protect Your
                        <span className="gradient-text"> Business Data</span>
                    </h1>

                    <p className="mt-6 text-lg leading-8 text-gray-400">
                        India's first enterprise-grade data privacy platform for MSMEs.
                        Auto-detect, encrypt, and vault sensitive PII documents.
                        Avoid ₹250 Crore penalties - Get compliant in minutes.
                    </p>

                    <div className="mt-10 flex items-center justify-center gap-4">
                        <Link
                            href="/register"
                            className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-3 text-base font-semibold text-white transition hover:bg-primary-600 glow-primary"
                        >
                            Get Started Free <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                            href="#products"
                            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-6 py-3 text-base font-semibold text-white transition hover:border-primary/50"
                        >
                            See How It Works
                        </Link>
                    </div>
                </div>
            </section>

            {/* About Section */}
            <section id="about" className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
                <div className="grid gap-12 lg:grid-cols-2 items-center">
                    <div>
                        <h2 className="text-3xl font-bold text-white sm:text-4xl">
                            Why Privacy Kavach?
                        </h2>
                        <p className="mt-4 text-lg text-gray-400">
                            Under the <strong className="text-white">DPDP Act 2026</strong>, businesses that collect customer IDs
                            (Aadhaar, PAN, Medical Reports) face fines up to ₹250 Crore if data is leaked
                            from staff phones.
                        </p>
                        <p className="mt-4 text-lg text-gray-400">
                            <strong className="text-primary-400">Kavach</strong> is your legal shield. Our C++ native scanner
                            automatically detects, encrypts, and vaults sensitive documents - removing them
                            from staff galleries instantly.
                        </p>
                        <div className="mt-8 grid grid-cols-2 gap-4">
                            <div className="rounded-xl border border-border bg-surface-light p-4">
                                <p className="text-3xl font-bold text-primary-400">7.5 Cr+</p>
                                <p className="text-sm text-gray-400">MSMEs at Risk in India</p>
                            </div>
                            <div className="rounded-xl border border-border bg-surface-light p-4">
                                <p className="text-3xl font-bold text-emerald-400">₹250 Cr</p>
                                <p className="text-sm text-gray-400">Maximum Penalty per Breach</p>
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <FeatureCard
                            icon={<Shield className="h-6 w-6" />}
                            title="Auto-Detection"
                            description="AI-powered scanner monitors gallery for PII documents"
                        />
                        <FeatureCard
                            icon={<Lock className="h-6 w-6" />}
                            title="Military Encryption"
                            description="ChaCha20-Poly1305 encryption on device"
                        />
                        <FeatureCard
                            icon={<FileCheck className="h-6 w-6" />}
                            title="Consent Management"
                            description="WhatsApp bot collects consent in 22 languages"
                        />
                        <FeatureCard
                            icon={<Users className="h-6 w-6" />}
                            title="Blind Vault"
                            description="Staff privacy protected from admin oversight"
                        />
                    </div>
                </div>
            </section>

            {/* Security Section */}
            <section id="security" className="bg-surface-light/30 px-6 py-24 lg:px-8">
                <div className="mx-auto max-w-7xl">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-white sm:text-4xl">Enterprise-Grade Security</h2>
                        <p className="mt-4 text-lg text-gray-400">Multi-layered protection for staff, business, and cloud</p>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-border bg-surface-light p-5">
                            <div className="mb-3 inline-flex rounded-lg bg-emerald-500/20 p-3 text-emerald-400">
                                <Zap className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 font-semibold text-white">C++ Native Engine</h3>
                            <p className="text-sm text-gray-400">Memory-isolated on-device AI. Scans locally - no images sent to cloud.</p>
                        </div>
                        <div className="rounded-xl border border-border bg-surface-light p-5">
                            <div className="mb-3 inline-flex rounded-lg bg-blue-500/20 p-3 text-blue-400">
                                <Lock className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 font-semibold text-white">AES-256 Encryption</h3>
                            <p className="text-sm text-gray-400">Bank-grade encryption at rest. TLS 1.3 in transit. Military standard.</p>
                        </div>
                        <div className="rounded-xl border border-border bg-surface-light p-5">
                            <div className="mb-3 inline-flex rounded-lg bg-amber-500/20 p-3 text-amber-400">
                                <Building2 className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 font-semibold text-white">Sovereign Cloud</h3>
                            <p className="text-sm text-gray-400">Indian data centers only. Never leaves borders. DPDP 2026 compliant.</p>
                        </div>
                        <div className="rounded-xl border border-border bg-surface-light p-5">
                            <div className="mb-3 inline-flex rounded-lg bg-purple-500/20 p-3 text-purple-400">
                                <FileCheck className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 font-semibold text-white">Immutable Audit Logs</h3>
                            <p className="text-sm text-gray-400">WORM database. Every click recorded. Admin cannot delete logs.</p>
                        </div>
                    </div>

                    {/* Security Table */}
                    <div className="mt-12 rounded-xl border border-border bg-surface-light overflow-hidden">
                        <div className="grid grid-cols-4 gap-4 p-4 border-b border-border text-sm font-medium text-gray-400">
                            <div>Protection Level</div>
                            <div>Technology</div>
                            <div>Standard</div>
                            <div>Legal Goal</div>
                        </div>
                        <div className="grid grid-cols-4 gap-4 p-4 border-b border-border/50">
                            <div className="font-medium">Mobile App</div>
                            <div className="text-gray-400">C++ Native + Biometrics</div>
                            <div className="text-emerald-400">LiteRT AI</div>
                            <div className="text-primary-400">Prevent Local Leaks</div>
                        </div>
                        <div className="grid grid-cols-4 gap-4 p-4 border-b border-border/50">
                            <div className="font-medium">Cloud Vault</div>
                            <div className="text-gray-400">AES-256 + Indian Hosting</div>
                            <div className="text-emerald-400">E2E Networks</div>
                            <div className="text-primary-400">Data Sovereignty</div>
                        </div>
                        <div className="grid grid-cols-4 gap-4 p-4 border-b border-border/50">
                            <div className="font-medium">CA Dashboard</div>
                            <div className="text-gray-400">RBAC + Immutable Logs</div>
                            <div className="text-emerald-400">Zero Trust</div>
                            <div className="text-primary-400">Accountability</div>
                        </div>
                        <div className="grid grid-cols-4 gap-4 p-4">
                            <div className="font-medium">Customer Bot</div>
                            <div className="text-gray-400">WhatsApp OTP + Consent</div>
                            <div className="text-emerald-400">Bilingual</div>
                            <div className="text-primary-400">Valid Consent</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Products Section */}
            <section id="products" className="px-6 py-24 lg:px-8">
                <div className="mx-auto max-w-7xl">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-white sm:text-4xl">Two Products, One Solution</h2>
                        <p className="mt-4 text-lg text-gray-400">Mobile app for staff, Web dashboard for management</p>
                    </div>

                    <div className="grid gap-8 lg:grid-cols-2">
                        {/* Mobile App */}
                        <div className="rounded-2xl border border-border bg-surface-light p-8">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="rounded-xl bg-emerald-500/20 p-4">
                                    <Smartphone className="h-8 w-8 text-emerald-400" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold">Kavach Mobile App</h3>
                                    <p className="text-gray-400">For Staff Devices</p>
                                </div>
                            </div>
                            <ul className="space-y-3">
                                {[
                                    'C++ native gallery scanner (zero battery drain)',
                                    'Auto-detect Aadhaar, PAN, Medical Reports',
                                    'Instant vault & wipe from gallery',
                                    'WhatsApp consent collection',
                                    'Works offline - syncs when online',
                                ].map((feature) => (
                                    <li key={feature} className="flex items-start gap-2 text-gray-300">
                                        <CheckCircle className="h-5 w-5 mt-0.5 text-emerald-400 shrink-0" />
                                        {feature}
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-6 flex gap-3">
                                <button className="flex-1 rounded-lg bg-surface-dark py-3 text-center font-medium">
                                    📱 iOS App
                                </button>
                                <button className="flex-1 rounded-lg bg-surface-dark py-3 text-center font-medium">
                                    🤖 Android App
                                </button>
                            </div>
                        </div>

                        {/* Web Dashboard */}
                        <div className="rounded-2xl border border-border bg-surface-light p-8">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="rounded-xl bg-blue-500/20 p-4">
                                    <Monitor className="h-8 w-8 text-blue-400" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold">Kavach Dashboard</h3>
                                    <p className="text-gray-400">For Owners, CAs, Enterprise</p>
                                </div>
                            </div>
                            <ul className="space-y-3">
                                {[
                                    'Fleet view of all staff compliance',
                                    'Real-time privacy health monitoring',
                                    'One-click government audit reports',
                                    'Team & department management',
                                    'CA partner portal for multi-client view',
                                ].map((feature) => (
                                    <li key={feature} className="flex items-start gap-2 text-gray-300">
                                        <CheckCircle className="h-5 w-5 mt-0.5 text-blue-400 shrink-0" />
                                        {feature}
                                    </li>
                                ))}
                            </ul>
                            <Link
                                href="/register"
                                className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-primary-500 py-3 font-medium text-white hover:bg-primary-600 transition"
                            >
                                Access Dashboard <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold text-white sm:text-4xl">Simple, Transparent Pricing</h2>
                    <p className="mt-4 text-lg text-gray-400">Choose the plan that fits your business</p>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Solo Owner */}
                    <div className="rounded-2xl border border-border bg-surface-light p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="rounded-lg bg-emerald-500/20 p-2">
                                <User className="h-6 w-6 text-emerald-400" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">Solo Owner</h3>
                                <p className="text-sm text-gray-400">Shops, Clinics, Freelancers</p>
                            </div>
                        </div>

                        <div className="mb-6">
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-bold">₹499</span>
                                <span className="text-gray-400">/month</span>
                            </div>
                            <p className="text-sm text-gray-500">Up to 3 staff devices</p>
                        </div>

                        <ul className="space-y-2 mb-6">
                            {['Gallery scanner', '100 doc vault', 'Daily wipe', 'Email support', 'Standard badge'].map((f) => (
                                <li key={f} className="flex items-center gap-2 text-sm">
                                    <CheckCircle className="h-4 w-4 text-emerald-400" /> {f}
                                </li>
                            ))}
                        </ul>

                        <div className="border-t border-border pt-4 mb-4">
                            <p className="text-sm text-amber-400 font-medium">Premium ₹999/mo</p>
                            <p className="text-xs text-gray-500">10 staff, Hourly wipe, WhatsApp support, Gold badge</p>
                        </div>

                        <Link
                            href="/register?role=solo"
                            className="block w-full rounded-lg bg-emerald-500/20 py-2.5 text-center font-medium text-emerald-400 hover:bg-emerald-500/30 transition"
                        >
                            Start Free Trial
                        </Link>
                    </div>

                    {/* CA Partner */}
                    <div className="rounded-2xl border-2 border-primary-500 bg-primary-500/5 p-6 relative">
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary-500 px-4 py-1 text-xs font-medium text-white">
                            Most Popular
                        </div>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="rounded-lg bg-blue-500/20 p-2">
                                <Briefcase className="h-6 w-6 text-blue-400" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">CA Partner</h3>
                                <p className="text-sm text-gray-400">Manage Multiple Clients</p>
                            </div>
                        </div>

                        <div className="mb-6">
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-bold">₹499</span>
                                <span className="text-gray-400">/client/month</span>
                            </div>
                            <p className="text-sm text-gray-500">Unlimited clients</p>
                        </div>

                        <ul className="space-y-2 mb-6">
                            {['Fleet dashboard', 'Compliance scores', 'Consent logs', 'Audit reports', 'Partner badge'].map((f) => (
                                <li key={f} className="flex items-center gap-2 text-sm">
                                    <CheckCircle className="h-4 w-4 text-primary-400" /> {f}
                                </li>
                            ))}
                        </ul>

                        <div className="border-t border-border pt-4 mb-4">
                            <p className="text-sm text-amber-400 font-medium">Premium ₹999/client</p>
                            <p className="text-xs text-gray-500">Real-time alerts, Doc access, CA Verified Gold Badge</p>
                        </div>

                        <Link
                            href="/register?role=ca"
                            className="block w-full rounded-lg bg-primary-500 py-2.5 text-center font-medium text-white hover:bg-primary-600 transition"
                        >
                            Become a Partner
                        </Link>
                    </div>

                    {/* Enterprise */}
                    <div className="rounded-2xl border border-border bg-surface-light p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="rounded-lg bg-amber-500/20 p-2">
                                <Building2 className="h-6 w-6 text-amber-400" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">Enterprise</h3>
                                <p className="text-sm text-gray-400">Hospitals, NBFCs, Schools</p>
                            </div>
                        </div>

                        <div className="mb-6">
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-bold">Custom</span>
                            </div>
                            <p className="text-sm text-gray-500">Based on company size</p>
                        </div>

                        <div className="space-y-2 mb-6 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-400">50-200 staff</span>
                                <span className="font-medium">₹9,999/mo</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">200-500 staff</span>
                                <span className="font-medium">₹24,999/mo</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">500+ staff</span>
                                <span className="font-medium">Contact Sales</span>
                            </div>
                        </div>

                        <ul className="space-y-2 mb-6">
                            {['Department isolation', 'QR onboarding', 'Custom wipe policies', 'Dedicated manager'].map((f) => (
                                <li key={f} className="flex items-center gap-2 text-sm">
                                    <CheckCircle className="h-4 w-4 text-amber-400" /> {f}
                                </li>
                            ))}
                        </ul>

                        <Link
                            href="/register?role=enterprise"
                            className="block w-full rounded-lg bg-amber-500/20 py-2.5 text-center font-medium text-amber-400 hover:bg-amber-500/30 transition"
                        >
                            Contact Sales
                        </Link>
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section id="faq" className="bg-surface-light/30 px-6 py-24 lg:px-8">
                <div className="mx-auto max-w-4xl">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-white sm:text-4xl">Frequently Asked Questions</h2>
                        <p className="mt-4 text-lg text-gray-400">Everything you need to know about Kavach</p>
                    </div>

                    <div className="space-y-4">
                        <FAQItem
                            question="Why should I pay for Kavach when WhatsApp is free?"
                            answer="WhatsApp is a communication tool; Kavach is a Legal Shield. In 2026, the DPDP Act makes you responsible for any customer data (Aadhaar, reports) on your staff's phones. Kavach automates compliance, saving you from fines of up to ₹250 Crore."
                            category="Business Owner"
                        />
                        <FAQItem
                            question="Will I lose access to my customer's documents?"
                            answer="No. Kavach moves the documents from a staff member's risky 'Phone Gallery' to your Secure Business Vault. You have more control and better organization than ever before."
                            category="Business Owner"
                        />
                        <FAQItem
                            question="Can I manage all my clients from one place?"
                            answer="Yes. The CA Web Command Center gives you a 'Fleet View.' You can monitor the privacy health of 100+ clients (Hospitals, Jewellers, etc.) without having to visit their offices."
                            category="CA Partner"
                        />
                        <FAQItem
                            question="Is Kavach spying on my personal photos and WhatsApp chats?"
                            answer="Absolutely not. Kavach uses 'Secure Enclave' technology that creates a digital wall on your phone. The AI is specifically trained to only detect Work Documents (Aadhaar, Medical Reports). It ignores your selfies, family photos, and private messages."
                            category="Employee"
                        />
                        <FAQItem
                            question="Will this app drain my battery or slow down my phone?"
                            answer="No. Kavach uses Native C++ code—the most efficient tech available in 2026. It runs silently in the background and uses less battery than a standard weather app."
                            category="Employee"
                        />
                        <FAQItem
                            question="Where is the data stored?"
                            answer="Kavach is a 'Sovereign First' platform. All data is stored on Indian Cloud Nodes and never leaves Indian borders, complying with 2026 Data Residency rules."
                            category="Government"
                        />
                    </div>
                </div>
            </section>

            {/* Industries Section */}
            <section className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
                <div className="mb-12 text-center">
                    <h2 className="text-3xl font-bold text-white">Built for 13+ Industries</h2>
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

            {/* CTA Section */}
            <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
                <div className="rounded-2xl bg-gradient-to-r from-primary-500 to-emerald-500 p-12 text-center">
                    <h2 className="text-3xl font-bold text-white sm:text-4xl">
                        Ready to Protect Your Business?
                    </h2>
                    <p className="mt-4 text-lg text-white/80">
                        Start your free trial today. No credit card required.
                    </p>
                    <Link
                        href="/register"
                        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 text-lg font-semibold text-primary-600 transition hover:bg-gray-100"
                    >
                        Get Started Free <ArrowRight className="h-5 w-5" />
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-border bg-surface-dark px-6 py-12">
                <div className="mx-auto max-w-7xl">
                    <div className="grid gap-8 md:grid-cols-4">
                        <div>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="relative">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-emerald-500">
                                        <Shield className="h-6 w-6 text-white" />
                                    </div>
                                    <div className="absolute -right-0.5 -bottom-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500">
                                        <Lock className="h-2 w-2 text-white" />
                                    </div>
                                </div>
                                <span className="text-lg font-bold">Privacy Kavach</span>
                            </div>
                            <p className="text-sm text-gray-400">
                                India's first DPDP 2026 compliant privacy platform for MSMEs.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Product</h4>
                            <ul className="space-y-2 text-sm text-gray-400">
                                <li><a href="#products" className="hover:text-white">Mobile App</a></li>
                                <li><a href="#products" className="hover:text-white">Web Dashboard</a></li>
                                <li><a href="#pricing" className="hover:text-white">Pricing</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Company</h4>
                            <ul className="space-y-2 text-sm text-gray-400">
                                <li><a href="#about" className="hover:text-white">About Us</a></li>
                                <li><a href="#faq" className="hover:text-white">FAQ</a></li>
                                <li><a href="#" className="hover:text-white">Contact</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Legal</h4>
                            <ul className="space-y-2 text-sm text-gray-400">
                                <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                                <li><a href="#" className="hover:text-white">Terms of Service</a></li>
                                <li><a href="#" className="hover:text-white">DPDP Compliance</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="mt-12 pt-8 border-t border-border text-center text-sm text-gray-500">
                        <p>© 2026 Kavach Privacy Technologies Pvt. Ltd. All Rights Reserved. | Kavach™ is a registered trademark. | Patent Pending</p>
                        <p className="mt-2">Made with ❤️ for 7.5 Crore Indian MSMEs</p>
                    </div>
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
        <div className="rounded-xl border border-border bg-surface-light p-5">
            <div className="mb-3 inline-flex rounded-lg bg-primary/10 p-3 text-primary-400">
                {icon}
            </div>
            <h3 className="mb-2 font-semibold text-white">{title}</h3>
            <p className="text-sm text-gray-400">{description}</p>
        </div>
    )
}

function FAQItem({
    question,
    answer,
    category,
}: {
    question: string
    answer: string
    category: string
}) {
    return (
        <details className="group rounded-xl border border-border bg-surface-light">
            <summary className="flex cursor-pointer items-center justify-between p-5">
                <div className="flex items-center gap-3">
                    <span className="rounded-full bg-primary-500/10 px-2 py-1 text-xs text-primary-400">
                        {category}
                    </span>
                    <span className="font-medium">{question}</span>
                </div>
                <ChevronDown className="h-5 w-5 text-gray-400 transition group-open:rotate-180" />
            </summary>
            <div className="border-t border-border px-5 py-4 text-gray-400">
                {answer}
            </div>
        </details>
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
