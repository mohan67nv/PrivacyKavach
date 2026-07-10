'use client'

import Link from 'next/link'
import {
  Shield,
  ArrowRight,
  CheckCircle,
  Cpu,
  Lock,
  Users,
  Server,
  FileCheck,
  Bot,
  Smartphone,
  Monitor,
  ChevronRight,
  ExternalLink,
  Zap,
  Globe,
  Database,
  Key,
  Bell,
  Layers,
  GitBranch,
  Terminal,
  Github,
  Twitter,
  Linkedin,
  Play,
  AlertTriangle,
  Building,
  GraduationCap,
  Code,
  FileText,
  Heart
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'
import KavachLogo from '@/components/KavachLogo'

export default function HomeDesign2() {
  const { colors, isDark } = useTheme()

  return (
    <main
      className="min-h-screen"
      style={{ backgroundColor: colors.bg }}
    >
      {/* Grid Background - Supabase Style */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `
                        linear-gradient(${colors.border}40 1px, transparent 1px),
                        linear-gradient(90deg, ${colors.border}40 1px, transparent 1px)
                    `,
          backgroundSize: '24px 24px',
          maskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black, transparent)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black, transparent)',
        }}
      />

      {/* Navigation */}
      <nav
        className="sticky top-0 z-50 h-14 px-4 border-b backdrop-blur-xl"
        style={{
          backgroundColor: `${colors.bg}e6`,
          borderColor: colors.border
        }}
      >
        <div className="mx-auto max-w-[1400px] h-full flex items-center justify-between">
          <div className="flex items-center gap-8">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <KavachLogo size="sm" />
            </Link>

            {/* Nav Links */}
            <div className="hidden md:flex items-center gap-1">
              {['Product', 'Developers', 'Pricing', 'Docs', 'Blog'].map((item) => (
                <Link
                  key={item}
                  href={`/${item.toLowerCase()}`}
                  className="px-3 py-1.5 rounded-md text-[13px] transition-colors"
                  style={{ color: colors.textSecondary }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = colors.textPrimary
                    e.currentTarget.style.backgroundColor = colors.surfaceAlt
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = colors.textSecondary
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                >
                  {item}
                </Link>
              ))}
            </div>
          </div>


          <div className="flex items-center gap-3">
            <ThemeSwitcher />
            <Link
              href="/login"
              className="px-3 py-1.5 text-[13px] rounded-md transition-colors"
              style={{ color: colors.textSecondary }}
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="px-3 py-1.5 text-[13px] font-medium rounded-md transition-all"
              style={{
                backgroundColor: colors.accent,
                color: colors.bg
              }}
            >
              Start your project
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section - Two Column */}
      <section className="relative pt-16 pb-12 px-4">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            {/* Left - Text Content */}
            <div>
              {/* Announcement Pill */}
              <Link
                href="#"
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12px] mb-6 transition-colors"
                style={{
                  backgroundColor: colors.surfaceAlt,
                  border: `1px solid ${colors.border}`,
                  color: colors.textSecondary
                }}
              >
                <span
                  className="px-1.5 py-0.5 rounded text-[10px] font-medium"
                  style={{ backgroundColor: colors.accent, color: colors.bg }}
                >
                  NEW
                </span>
                DPDP 2026 Compliance Ready
                <ChevronRight className="w-3 h-3" />
              </Link>

              {/* Main Headline */}
              <h1
                className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4"
                style={{ color: colors.textPrimary }}
              >
                Privacy compliance
                <br />
                <span style={{ color: colors.accent }}>before the ₹250Cr fine</span>
              </h1>

              {/* Fine Warning */}
              <div
                className="flex items-center gap-2 mb-4 px-3 py-2 rounded-md w-fit"
                style={{
                  backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : 'rgba(239, 68, 68, 0.05)',
                  border: '1px solid rgba(239, 68, 68, 0.3)'
                }}
              >
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <span className="text-[12px] text-red-500 font-medium">
                  DPDP Act 2023: Up to ₹250 crore penalty for non-compliance
                </span>
              </div>

              <p
                className="text-[15px] leading-relaxed mb-8 max-w-[500px]"
                style={{ color: colors.textSecondary }}
              >
                India's first end-to-end privacy platform. On-device PII detection,
                encrypted vaults, automated consent, and audit-ready compliance—all before your next government inspection.
              </p>

              {/* CTA Buttons */}
              <div className="flex items-center gap-3 mb-8">
                <Link
                  href="/register"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-md text-[14px] font-medium transition-all hover:opacity-90"
                  style={{ backgroundColor: colors.accent, color: colors.bg }}
                >
                  Start your project
                </Link>
                <Link
                  href="/docs"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-md text-[14px] transition-colors"
                  style={{
                    border: `1px solid ${colors.border}`,
                    color: colors.textSecondary
                  }}
                >
                  <Play className="w-4 h-4" />
                  Watch demo
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4" style={{ color: colors.accent }} />
                  <span className="text-[12px]" style={{ color: colors.textMuted }}>DPDP Compliant</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4" style={{ color: colors.accent }} />
                  <span className="text-[12px]" style={{ color: colors.textMuted }}>Bank-Grade Security</span>
                </div>
                <div className="flex items-center gap-2">
                  <Server className="w-4 h-4" style={{ color: colors.accent }} />
                  <span className="text-[12px]" style={{ color: colors.textMuted }}>Indian Cloud</span>
                </div>
              </div>
            </div>

            {/* Right - Mobile App Preview */}
            <div className="relative flex justify-center lg:justify-end">
              {/* Phone Frame - Compact */}
              <div
                className="relative w-[260px] h-[480px] rounded-[36px] p-2"
                style={{
                  backgroundColor: isDark ? '#1a1a1a' : '#2a2a2a',
                  boxShadow: '0 25px 60px -15px rgba(0,0,0,0.4)'
                }}
              >
                {/* Screen */}
                <div
                  className="w-full h-full rounded-[28px] overflow-hidden"
                  style={{ backgroundColor: colors.bg }}
                >
                  {/* Status Bar */}
                  <div
                    className="flex items-center justify-between px-5 py-2"
                    style={{ backgroundColor: colors.surface }}
                  >
                    <span className="text-[10px] font-medium" style={{ color: colors.textMuted }}>9:41</span>
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-2 rounded-sm" style={{ backgroundColor: colors.accent }} />
                    </div>
                  </div>

                  {/* App Content */}
                  <div className="px-4 py-3">
                    {/* App Header */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-7 h-7 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: colors.accent }}
                        >
                          <Shield className="w-3.5 h-3.5 text-white" />
                        </div>
                        <span className="text-[13px] font-semibold" style={{ color: colors.textPrimary }}>Kavach</span>
                      </div>
                      <span className="text-[9px] px-2 py-0.5 rounded-full" style={{ backgroundColor: `${colors.accent}20`, color: colors.accent }}>Protected</span>
                    </div>

                    {/* Compliance Score - Main Focus */}
                    <div
                      className="rounded-xl p-4 mb-3 text-center"
                      style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                    >
                      {/* Encrypted Badge inside */}
                      <div className="flex justify-center mb-2">
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px]"
                          style={{ backgroundColor: `${colors.success}15`, color: colors.success }}
                        >
                          <Lock className="w-2.5 h-2.5" />
                          Encrypted
                        </span>
                      </div>
                      <div className="relative w-20 h-20 mx-auto mb-2">
                        <svg className="w-20 h-20 -rotate-90">
                          <circle cx="40" cy="40" r="34" fill="none" stroke={colors.surfaceAlt} strokeWidth="6" />
                          <circle cx="40" cy="40" r="34" fill="none" stroke={colors.accent} strokeWidth="6" strokeDasharray="214" strokeDashoffset="21" strokeLinecap="round" />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-xl font-bold" style={{ color: colors.textPrimary }}>94%</span>
                        </div>
                      </div>
                      <p className="text-[11px] font-medium" style={{ color: colors.textPrimary }}>Compliance Score</p>
                      <p className="text-[9px]" style={{ color: colors.textMuted }}>DPDP 2026 Ready</p>
                    </div>

                    {/* Quick Stats Row */}
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div
                        className="rounded-lg p-3"
                        style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <FileCheck className="w-3.5 h-3.5" style={{ color: colors.accent }} />
                          <span className="text-[10px]" style={{ color: colors.textMuted }}>Consents</span>
                        </div>
                        <span className="text-[15px] font-bold" style={{ color: colors.textPrimary }}>1,247</span>
                      </div>
                      <div
                        className="rounded-lg p-3"
                        style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Database className="w-3.5 h-3.5" style={{ color: '#8b5cf6' }} />
                          <span className="text-[10px]" style={{ color: colors.textMuted }}>Audit Logs</span>
                        </div>
                        <span className="text-[15px] font-bold" style={{ color: colors.textPrimary }}>3,892</span>
                      </div>
                    </div>

                    {/* Recent Activity */}
                    <div
                      className="rounded-lg p-3"
                      style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                    >
                      <p className="text-[10px] mb-2" style={{ color: colors.textMuted }}>Recent Activity</p>
                      <div className="space-y-2">
                        {[
                          { text: 'Consent collected', time: '2m' },
                          { text: 'Document vaulted', time: '5m' },
                        ].map((item, i) => (
                          <div key={i} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: colors.accent }} />
                              <span className="text-[10px]" style={{ color: colors.textSecondary }}>{item.text}</span>
                            </div>
                            <span className="text-[9px]" style={{ color: colors.textMuted }}>{item.time}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Notch */}
                <div
                  className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-5 rounded-full"
                  style={{ backgroundColor: isDark ? '#1a1a1a' : '#2a2a2a' }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted By Industries - Moved Above Dashboard */}
      <section className="py-8 px-4">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-wrap justify-center items-center gap-2">
            <span className="text-[11px] mr-4" style={{ color: colors.textMuted }}>TRUSTED BY</span>
            {['Hospitals', 'CA Firms', 'NBFCs', 'Schools', 'Real Estate', 'Diagnostics', 'Jewellers', 'Coaching', 'Visa Agents'].map((ind) => (
              <span
                key={ind}
                className="px-2.5 py-1 rounded text-[11px]"
                style={{ backgroundColor: colors.surfaceAlt, color: colors.textSecondary }}
              >
                {ind}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard Preview - Supabase Style */}
      <section className="px-4 pb-20">
        <div className="mx-auto max-w-[1200px]">
          <div
            className="relative rounded-lg overflow-hidden"
            style={{
              border: `1px solid ${colors.border}`,
              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)'
            }}
          >
            {/* Browser Chrome */}
            <div
              className="flex items-center gap-2 px-4 py-3 border-b"
              style={{ backgroundColor: colors.surface, borderColor: colors.border }}
            >
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#ff5f57' }} />
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#febc2e' }} />
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#28c840' }} />
              </div>
              <div
                className="flex-1 mx-8 px-3 py-1 rounded text-[11px] text-center"
                style={{ backgroundColor: colors.surfaceAlt, color: colors.textMuted }}
              >
                kavach.app/dashboard
              </div>
            </div>

            {/* Dashboard Content */}
            <div
              className="p-6 min-h-[400px]"
              style={{ backgroundColor: colors.bg }}
            >
              {/* Top Stats */}
              <div className="grid grid-cols-4 gap-4 mb-6">
                {[
                  { label: 'Total Scanned', value: '12,847', change: '+12%', icon: Cpu },
                  { label: 'Vaulted', value: '3,421', change: '+8%', icon: Lock },
                  { label: 'Consents', value: '8,932', change: '+15%', icon: FileCheck },
                  { label: 'Compliance', value: '94%', change: '+2%', icon: Shield },
                ].map((stat, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-lg"
                    style={{
                      backgroundColor: colors.surface,
                      border: `1px solid ${colors.border}`
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px]" style={{ color: colors.textMuted }}>
                        {stat.label}
                      </span>
                      <stat.icon className="w-4 h-4" style={{ color: colors.accent }} />
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span
                        className="text-xl font-semibold"
                        style={{ color: colors.textPrimary }}
                      >
                        {stat.value}
                      </span>
                      <span
                        className="text-[11px]"
                        style={{ color: colors.success }}
                      >
                        {stat.change}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Activity Table Placeholder */}
              <div
                className="rounded-lg p-4"
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[13px] font-medium" style={{ color: colors.textPrimary }}>
                    Recent Activity
                  </span>
                  <span className="text-[11px]" style={{ color: colors.accent }}>View all</span>
                </div>
                <div className="space-y-3">
                  {[
                    { action: 'PII detected & vaulted', file: 'aadhaar_scan.jpg', time: '2 min ago' },
                    { action: 'Consent collected', file: 'Rahul Sharma', time: '5 min ago' },
                    { action: 'Auto-wipe completed', file: '12 files', time: '1 hour ago' },
                  ].map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between py-2 border-b last:border-0"
                      style={{ borderColor: colors.border }}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded-md flex items-center justify-center"
                          style={{ backgroundColor: `${colors.accent}20` }}
                        >
                          <CheckCircle className="w-4 h-4" style={{ color: colors.accent }} />
                        </div>
                        <div>
                          <p className="text-[12px]" style={{ color: colors.textPrimary }}>{item.action}</p>
                          <p className="text-[11px]" style={{ color: colors.textMuted }}>{item.file}</p>
                        </div>
                      </div>
                      <span className="text-[11px]" style={{ color: colors.textMuted }}>{item.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features - Product Modules Grid */}
      <section id="product" className="py-20 px-4">
        <div className="mx-auto max-w-[1200px]">
          <div className="text-center mb-12">
            <p className="text-[12px] font-medium mb-2" style={{ color: colors.accent }}>
              PRODUCT
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold mb-3" style={{ color: colors.textPrimary }}>
              Everything you need for DPDP compliance
            </h2>
            <p className="text-[14px]" style={{ color: colors.textSecondary }}>
              Use one or all. Best of breed products. Integrated as a platform.
            </p>
          </div>

          {/* Main Feature Cards - Supabase Style */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                icon: Cpu,
                title: 'On-Device AI Scanner',
                desc: 'C++ native scanner runs locally on device. Detects Aadhaar, PAN, medical reports with zero data leaving the device.',
                color: colors.accent,
                link: '/docs/scanner'
              },
              {
                icon: Lock,
                title: 'Encrypted Vault',
                desc: 'Documents scanned via the Kavach app are encrypted on-device with ChaCha20-Poly1305 before upload. All transfers use TLS in transit.',
                color: '#60a5fa',
                link: '/docs/vault'
              },
              {
                icon: FileCheck,
                title: 'Consent Management',
                desc: 'WhatsApp-based consent collection in 22 Indian languages. DPDP compliant artifacts.',
                color: '#f59e0b',
                link: '/docs/consent'
              },
              {
                icon: Bell,
                title: 'Push Auth',
                desc: 'Passwordless authentication with push notifications. Secure and frictionless login.',
                color: '#ec4899',
                link: '/docs/auth'
              },
              {
                icon: Database,
                title: 'Audit Ledger',
                desc: 'Tamper-proof immutable logs for regulatory compliance. Cannot be deleted or modified.',
                color: '#8b5cf6',
                link: '/docs/audit'
              },
              {
                icon: Server,
                title: 'Indian Sovereign Cloud',
                desc: 'Data residency in India. Never crosses borders. Full DPDP and RBI compliance.',
                color: '#06b6d4',
                link: '/docs/cloud'
              },
            ].map((feature, i) => (
              <Link
                key={i}
                href={feature.link}
                className="group p-6 rounded-lg transition-all"
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = colors.borderHover
                  e.currentTarget.style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = colors.border
                  e.currentTarget.style.transform = 'translateY(0)'
                }}
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${feature.color}20` }}
                >
                  <feature.icon className="w-5 h-5" style={{ color: feature.color }} />
                </div>
                <h3 className="text-[14px] font-medium mb-2" style={{ color: colors.textPrimary }}>
                  {feature.title}
                </h3>
                <p className="text-[13px] leading-relaxed mb-3" style={{ color: colors.textSecondary }}>
                  {feature.desc}
                </p>
                <span
                  className="inline-flex items-center gap-1 text-[12px] opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ color: feature.color }}
                >
                  Learn more <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>


      {/* Products - Mobile + Dashboard */}
      <section className="py-20 px-4" style={{ backgroundColor: colors.surfaceAlt }}>
        <div className="mx-auto max-w-[1200px]">
          <div className="text-center mb-12">
            <p className="text-[12px] font-medium mb-2" style={{ color: colors.accent }}>
              SOLUTIONS
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold mb-3" style={{ color: colors.textPrimary }}>
              Two products, one platform
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Mobile App */}
            <div
              className="p-6 rounded-lg"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`
              }}
            >
              <div className="flex items-center gap-3 mb-5">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${colors.accent}20` }}
                >
                  <Smartphone className="w-6 h-6" style={{ color: colors.accent }} />
                </div>
                <div>
                  <h3 className="text-[15px] font-medium" style={{ color: colors.textPrimary }}>
                    Kavach Mobile
                  </h3>
                  <p className="text-[12px]" style={{ color: colors.textMuted }}>
                    For staff devices
                  </p>
                </div>
              </div>
              <ul className="space-y-3 mb-6">
                {[
                  'C++ native gallery scanner',
                  'Auto-detect Aadhaar, PAN, Medical Reports',
                  'Instant vault & wipe from gallery',
                  'Offline-first, syncs when online',
                ].map((f, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 text-[13px]"
                    style={{ color: colors.textSecondary }}
                  >
                    <CheckCircle className="w-4 h-4" style={{ color: colors.accent }} />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="flex gap-2">
                <button
                  className="flex-1 py-2.5 rounded-md text-[12px] font-medium transition-colors"
                  style={{
                    border: `1px solid ${colors.border}`,
                    color: colors.textSecondary,
                    backgroundColor: 'transparent'
                  }}
                >
                  Download iOS
                </button>
                <button
                  className="flex-1 py-2.5 rounded-md text-[12px] font-medium transition-colors"
                  style={{
                    border: `1px solid ${colors.border}`,
                    color: colors.textSecondary,
                    backgroundColor: 'transparent'
                  }}
                >
                  Download Android
                </button>
              </div>
            </div>

            {/* Dashboard */}
            <div
              className="p-6 rounded-lg"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`
              }}
            >
              <div className="flex items-center gap-3 mb-5">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: '#06b6d420' }}
                >
                  <Monitor className="w-6 h-6" style={{ color: '#06b6d4' }} />
                </div>
                <div>
                  <h3 className="text-[15px] font-medium" style={{ color: colors.textPrimary }}>
                    Kavach Dashboard
                  </h3>
                  <p className="text-[12px]" style={{ color: colors.textMuted }}>
                    For owners, CAs, enterprise
                  </p>
                </div>
              </div>
              <ul className="space-y-3 mb-6">
                {[
                  'Fleet view of all staff compliance',
                  'Real-time privacy health monitoring',
                  'One-click government audit reports',
                  'Multi-tenant CA partner portal',
                ].map((f, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 text-[13px]"
                    style={{ color: colors.textSecondary }}
                  >
                    <CheckCircle className="w-4 h-4" style={{ color: '#06b6d4' }} />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className="block w-full py-2.5 rounded-md text-[12px] font-medium text-center transition-all"
                style={{
                  backgroundColor: colors.accent,
                  color: colors.bg
                }}
              >
                Access Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>





      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4">
        <div className="mx-auto max-w-[1200px]">
          <div className="text-center mb-12">
            <p className="text-[12px] font-medium mb-2" style={{ color: colors.accent }}>
              PRICING
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold mb-3" style={{ color: colors.textPrimary }}>
              Simple, transparent pricing
            </h2>
            <p className="text-[14px]" style={{ color: colors.textSecondary }}>
              14-day free trial. No credit card required.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: 'Solo Practitioner',
                price: '₹499',
                period: '/month',
                desc: 'Perfect for independent professionals.',
                features: ['Up to 500 scans/month', '1GB Secure Vault', 'Basic DPDP Consent', 'Standard Support'],
                popular: false,
              },
              {
                name: 'Partner Firm',
                price: '₹1,499',
                period: '/month',
                desc: 'Ideal for growing businesses.',
                features: ['Up to 5,000 scans/month', '10GB Secure Vault', 'Advanced DPDP Consent', 'Compliance Score & ROPA', 'Priority Support'],
                popular: true,
              },
              {
                name: 'Enterprise',
                price: '₹4,999',
                period: '/month',
                desc: 'For large organizations with complex needs.',
                features: ['Unlimited scans', '100GB Secure Vault', 'Custom Integrations', 'Multi-tenant Support', 'Dedicated Account Manager'],
                popular: false,
              },
            ].map((plan, i) => (
              <div
                key={i}
                className="relative p-6 rounded-lg flex flex-col"
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${plan.popular ? colors.accent : colors.border}`,
                  transform: plan.popular ? 'scale(1.05)' : 'scale(1)',
                  zIndex: plan.popular ? 10 : 1,
                }}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider" style={{ backgroundColor: colors.accent, color: colors.bg }}>
                      MOST POPULAR
                    </span>
                  </div>
                )}
                <h3 className="text-[18px] font-semibold mb-2" style={{ color: colors.textPrimary }}>{plan.name}</h3>
                <p className="text-[13px] mb-4 h-10" style={{ color: colors.textSecondary }}>{plan.desc}</p>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-3xl font-bold" style={{ color: colors.textPrimary }}>{plan.price}</span>
                  <span className="text-[13px]" style={{ color: colors.textMuted }}>{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-[13px]" style={{ color: colors.textSecondary }}>
                      <CheckCircle className="w-4 h-4" style={{ color: plan.popular ? colors.accent : colors.success }} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/register"
                  className="block w-full py-2.5 rounded-md text-[13px] font-medium text-center transition-all hover:opacity-90 mt-auto"
                  style={{
                    backgroundColor: plan.popular ? colors.accent : 'transparent',
                    color: plan.popular ? colors.bg : colors.textPrimary,
                    border: plan.popular ? 'none' : `1px solid ${colors.border}`,
                  }}
                >
                  Start Free Trial
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CA Partnership Section */}
      <section className="py-20 px-4" style={{ backgroundColor: colors.surfaceAlt }}>
        <div className="mx-auto max-w-[1200px]">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1">
              <div
                className="relative rounded-lg p-8 overflow-hidden"
                style={{
                  backgroundColor: isDark ? '#1a1a1a' : '#2a2a2a',
                  boxShadow: '0 25px 60px -15px rgba(0,0,0,0.4)',
                }}
              >
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Building className="w-32 h-32 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-4">Chartered Accountant Partner Program</h3>
                <p className="text-gray-300 text-sm leading-relaxed mb-6">
                  Help your clients achieve DPDP compliance while growing your advisory revenue. Kavach offers a specialized multi-tenant dashboard built specifically for CA firms.
                </p>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center gap-2 text-sm text-gray-200">
                    <CheckCircle className="w-4 h-4 text-green-400" /> Single dashboard for 50+ clients
                  </li>
                  <li className="flex items-center gap-2 text-sm text-gray-200">
                    <CheckCircle className="w-4 h-4 text-green-400" /> One-click ROPA report generation
                  </li>
                  <li className="flex items-center gap-2 text-sm text-gray-200">
                    <CheckCircle className="w-4 h-4 text-green-400" /> Recurring revenue sharing (up to 20%)
                  </li>
                </ul>
                <Link
                  href="/partners"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-medium bg-white text-black transition-all hover:bg-gray-100"
                >
                  Join Partner Program <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <p className="text-[12px] font-medium mb-2" style={{ color: colors.accent }}>
                FOR PROFESSIONALS
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold mb-4" style={{ color: colors.textPrimary }}>
                Compliance as a Service
              </h2>
              <p className="text-[14px] leading-relaxed mb-6" style={{ color: colors.textSecondary }}>
                As a Chartered Accountant or Compliance Consultant, your clients look to you for guidance on the DPDP Act. With Kavach, you can offer them a turnkey solution.
              </p>
              <p className="text-[14px] leading-relaxed" style={{ color: colors.textSecondary }}>
                Monitor their compliance score in real-time, generate required documentation, and ensure they don't face ruinous fines. Turn a regulatory burden into a value-added service.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Code Example - Developer & Integration Focus */}
      <section id="developers" className="py-20 px-4">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-[12px] font-medium mb-2" style={{ color: colors.accent }}>
                DEVELOPERS & INTEGRATIONS
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold mb-4" style={{ color: colors.textPrimary }}>
                Build privacy into your workflow
              </h2>
              <p className="text-[14px] leading-relaxed mb-6" style={{ color: colors.textSecondary }}>
                SDKs, plugins, and APIs for seamless integration. Connect Kavach with Tally, hospital management systems,
                school ERPs, and custom applications. Enable compliant data sharing across your entire ecosystem.
              </p>

              {/* Integration Pills */}
              <div className="flex flex-wrap gap-2 mb-6">
                {['Tally Plugin', 'Hospital HMS', 'School ERP', 'REST API', 'Flutter SDK', 'Webhooks'].map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1.5 rounded-md text-[11px]"
                    style={{ backgroundColor: colors.surfaceAlt, color: colors.textSecondary }}
                  >
                    {item}
                  </span>
                ))}
              </div>

              <div className="flex gap-3">
                <Link
                  href="/docs"
                  className="flex items-center gap-2 px-4 py-2 rounded-md text-[13px] font-medium transition-all"
                  style={{ backgroundColor: colors.accent, color: colors.bg }}
                >
                  Read the docs
                </Link>
                <Link
                  href="https://github.com/kavach"
                  className="flex items-center gap-2 px-4 py-2 rounded-md text-[13px] transition-colors"
                  style={{ border: `1px solid ${colors.border}`, color: colors.textSecondary }}
                >
                  <Github className="w-4 h-4" />
                  View on GitHub
                </Link>
              </div>
            </div>

            {/* Integration Dashboard Visual */}
            <div
              className="rounded-lg overflow-hidden"
              style={{
                backgroundColor: isDark ? '#0d0d0d' : colors.surface,
                border: `1px solid ${colors.border}`
              }}
            >
              {/* Window Header */}
              <div
                className="flex items-center justify-between px-4 py-3 border-b"
                style={{ borderColor: colors.border }}
              >
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center text-[8px]">●</div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500/20 text-yellow-500 flex items-center justify-center text-[8px]">●</div>
                  <div className="w-3 h-3 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center text-[8px]">●</div>
                </div>
                <span className="text-[10px] opacity-50 font-mono">kavach-integration.js</span>
              </div>

              {/* Code Snippet */}
              <div className="p-4 overflow-x-auto">
                <pre className="text-[11px] font-mono leading-relaxed">
                  <div style={{ color: colors.textMuted }}>{`// Initialize Kavach Client`}</div>
                  <div style={{ color: colors.textPrimary }}>
                    <span style={{ color: colors.accent }}>const</span> kavach = <span style={{ color: colors.accent }}>new</span> KavachClient({'{'}
                  </div>
                  <div style={{ paddingLeft: '20px', color: colors.textPrimary }}>
                    apiKey: <span style={{ color: '#a5b4fc' }}>'kavach_live_...'</span>,
                  </div>
                  <div style={{ paddingLeft: '20px', color: colors.textPrimary }}>
                    environment: <span style={{ color: '#a5b4fc' }}>'production'</span>
                  </div>
                  <div style={{ color: colors.textPrimary }}>{'}'});</div>
                  <br />
                  <div style={{ color: colors.textMuted }}>{`// Vault sensitive documents`}</div>
                  <div style={{ color: colors.textPrimary }}>
                    <span style={{ color: colors.accent }}>await</span> kavach.vault.store({'{'}
                  </div>
                  <div style={{ paddingLeft: '20px', color: colors.textPrimary }}>
                    file: document,
                  </div>
                  <div style={{ paddingLeft: '20px', color: colors.textPrimary }}>
                    purpose: <span style={{ color: '#a5b4fc' }}>'medical_record'</span>,
                  </div>
                  <div style={{ paddingLeft: '20px', color: colors.textPrimary }}>
                    encryption: <span style={{ color: '#a5b4fc' }}>'chacha20-poly1305'</span>
                  </div>
                  <div style={{ color: colors.textPrimary }}>{'}'});</div>
                </pre>
              </div>

              {/* Tally Integration Preview (Visual) */}
              <div
                className="border-t p-4"
                style={{ borderColor: colors.border, backgroundColor: colors.surfaceAlt }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded bg-green-600 flex items-center justify-center text-white font-bold text-xs">
                    T
                  </div>
                  <div>
                    <p className="text-[12px] font-medium" style={{ color: colors.textPrimary }}>Tally Prime Integration</p>
                    <p className="text-[10px]" style={{ color: colors.textMuted }}>Auto-sync invoices to Kavach Vault</p>
                  </div>
                  <div className="ml-auto">
                    <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-green-500/10 text-green-500 text-[10px] font-medium">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      Active
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 text-[10px] font-mono">
                  <div className="px-2 py-1 rounded bg-black/5 dark:bg-white/5" style={{ color: colors.textMuted }}>
                    Last Sync: 2m ago
                  </div>
                  <div className="px-2 py-1 rounded bg-black/5 dark:bg-white/5" style={{ color: colors.textMuted }}>
                    Files: 142
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof - Testimonials */}
      <section className="py-20 px-4">
        <div className="mx-auto max-w-[1200px]">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-semibold mb-3" style={{ color: colors.textPrimary }}>
              Trusted by compliance teams
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                quote: "Kavach made DPDP compliance simple. We were audit-ready in 2 weeks.",
                author: "Dr. Vinay Gupta",
                role: "CTO, Gupta Healthcare",
              },
              {
                quote: "The on-device scanning is incredible. Zero data leaves our network.",
                author: "Priya Sharma",
                role: "CISO, Patel Steel",
              },
              {
                quote: "Managing 50+ clients became effortless with the CA partner portal.",
                author: "CA Rajesh Kumar",
                role: "Partner, Kumar & Associates",
              },
            ].map((testimonial, i) => (
              <div
                key={i}
                className="p-5 rounded-lg"
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`
                }}
              >
                <p
                  className="text-[13px] leading-relaxed mb-4"
                  style={{ color: colors.textSecondary }}
                >
                  "{testimonial.quote}"
                </p>
                <div>
                  <p className="text-[13px] font-medium" style={{ color: colors.textPrimary }}>
                    {testimonial.author}
                  </p>
                  <p className="text-[11px]" style={{ color: colors.textMuted }}>
                    {testimonial.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-4">
        <div className="mx-auto max-w-[600px] text-center">
          <h2 className="text-2xl sm:text-3xl font-semibold mb-3" style={{ color: colors.textPrimary }}>
            Start building today
          </h2>
          <p className="text-[14px] mb-6" style={{ color: colors.textSecondary }}>
            Create a free account. No credit card required.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/register"
              className="flex items-center gap-2 px-5 py-2.5 rounded-md text-[14px] font-medium transition-all hover:opacity-90"
              style={{ backgroundColor: colors.accent, color: colors.bg }}
            >
              Start your project
            </Link>
            <Link
              href="/contact"
              className="flex items-center gap-2 px-5 py-2.5 rounded-md text-[14px] transition-colors"
              style={{ border: `1px solid ${colors.border}`, color: colors.textSecondary }}
            >
              Request a demo
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="border-t px-4 py-12"
        style={{ borderColor: colors.border, backgroundColor: colors.bg }}
      >
        <div className="mx-auto max-w-[1200px]">
          <div className="grid grid-cols-1 md:grid-cols-8 gap-8 mb-12">
            {/* Logo Column */}
            <div className="md:col-span-3">
              <div className="flex items-center gap-2 mb-4">
                <div
                  className="w-7 h-7 rounded-md flex items-center justify-center"
                  style={{ backgroundColor: colors.accent }}
                >
                  <Shield className="h-4 w-4 text-white" />
                </div>
                <span className="font-semibold text-[14px]" style={{ color: colors.textPrimary }}>
                  Kavach
                </span>
              </div>
              <p className="text-[13px] leading-relaxed mb-4" style={{ color: colors.textMuted }}>
                India's first DPDP 2026 compliant privacy platform for businesses.
              </p>
              <div className="flex gap-3">
                {[Twitter, Github, Linkedin].map((Icon, i) => (
                  <a
                    key={i}
                    href="#"
                    className="w-8 h-8 rounded-md flex items-center justify-center transition-colors"
                    style={{
                      backgroundColor: colors.surfaceAlt,
                      color: colors.textMuted
                    }}
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>

            {/* Link Columns */}
            {[
              {
                title: 'Legal',
                links: ['Privacy Policy', 'Terms of Service', 'Grievance Redressal', 'Data Principal Rights']
              },
              {
                title: 'Resources',
                links: ['Trust Center', 'SLA', 'FAQ', 'Pricing']
              },
              {
                title: 'Developers',
                links: ['Documentation', 'API Reference', 'Guides', 'Examples', 'Changelog']
              },
              {
                title: 'Product',
                links: ['Database', 'Auth', 'Storage', 'Edge Functions', 'Realtime']
              },
              {
                title: 'Company',
                links: ['About Kavach', 'Impressum', 'Contact Us', 'Partners', 'Careers', 'Blog']
              },
            ].map((section, i) => (
              <div key={i}>
                <h4
                  className="text-[12px] font-medium uppercase tracking-wider mb-4"
                  style={{ color: colors.textPrimary }}
                >
                  {section.title}
                </h4>
                <ul className="space-y-2">
                  {section.links.map((link, j) => (
                    <li key={j}>
                      <Link
                        href={`/${link.toLowerCase().replace(/ /g, '-')}`}
                        className="text-[13px] transition-colors hover:underline"
                        style={{ color: colors.textMuted }}
                      >
                        {link}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Bottom Bar */}
          <div
            className="pt-8 border-t flex flex-col md:flex-row items-center justify-between gap-4"
            style={{ borderColor: colors.border }}
          >
            <p className="text-[12px]" style={{ color: colors.textMuted }}>
              © 2026 Kavach Privacy Technologies Pvt. Ltd.
            </p>
            <div className="flex items-center gap-2">
              <p className="text-[12px] flex items-center gap-1.5" style={{ color: colors.textMuted }}>
                Made with <Heart className="w-3 h-3 text-red-500 fill-red-500" /> in Hassan, KA, India.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </main>
  )
}
