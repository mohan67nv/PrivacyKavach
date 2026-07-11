'use client'

import Link from 'next/link'
import { Shield, Heart } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

// Every link here was audited against kavach-dashboard/src/app/ -- each
// href resolves to a real page. The previous copy-pasted footer (18
// pages) had a "Developers" column (Documentation/API Reference/Guides/
// Examples/Changelog) and a "Product" column (Database/Auth/Storage/
// Edge Functions/Realtime) whose links were entirely dead -- the
// "Product" column in particular was Supabase's own product names, not
// Kavach's, an unmistakable copy-paste artifact. Replaced both with a
// single Product column pointing at this app's real top-level pages.
const FOOTER_SECTIONS = [
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Terms of Service', href: '/terms-of-service' },
      { label: 'Grievance Redressal', href: '/grievance-redressal' },
      { label: 'Data Principal Rights', href: '/data-principal-rights' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Trust Center', href: '/trust-center' },
      { label: 'SLA', href: '/sla' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Pricing', href: '/pricing' },
      { label: 'Documentation', href: '/docs' },
    ],
  },
  {
    title: 'Product',
    links: [
      { label: 'Overview', href: '/product' },
      { label: 'Architecture', href: '/architecture' },
      { label: 'Website Scanner', href: '/scanner' },
      { label: 'Security', href: '/security' },
      { label: 'Developers', href: '/developers' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Kavach', href: '/about-kavach' },
      { label: 'Impressum', href: '/impressum' },
      { label: 'Contact Us', href: '/contact-us' },
      { label: 'Partners', href: '/partners' },
      { label: 'Careers', href: '/careers' },
      { label: 'Blog', href: '/blog' },
    ],
  },
]

export function Footer() {
  const { colors } = useTheme()

  return (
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
                <Shield className="h-4 w-4 text-slate-900" />
              </div>
              <span className="font-semibold text-[14px]" style={{ color: colors.textPrimary }}>
                Kavach
              </span>
            </div>
            <p className="text-[13px] leading-relaxed mb-4" style={{ color: colors.textMuted }}>
              India&apos;s first DPDP 2026 compliant privacy platform for businesses.
            </p>
          </div>

          {/* Link Columns */}
          {FOOTER_SECTIONS.map((section) => (
            <div key={section.title}>
              <h4
                className="text-[12px] font-medium uppercase tracking-wider mb-4"
                style={{ color: colors.textPrimary }}
              >
                {section.title}
              </h4>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-[13px] transition-colors hover:underline"
                      style={{ color: colors.textMuted }}
                    >
                      {link.label}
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
  )
}
