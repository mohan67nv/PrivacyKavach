import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import { ConsentManager } from '@/components/consent-manager'
import { NewsletterPopup } from '@/components/newsletter-popup'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
    title: 'Surety Dashboard - DPDP Compliance Platform',
    description: 'Enterprise compliance dashboard for DPDP Act 2023 - Protect your business data',
    keywords: ['DPDP', 'compliance', 'privacy', 'data protection', 'MSME', 'India'],
    authors: [{ name: 'Privacy Surety' }],
    openGraph: {
        title: 'Surety Dashboard',
        description: 'DPDP Compliance Platform for Indian MSMEs',
        type: 'website',
    },
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en" className="antialiased">
            <head>
                <link href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@500;700&display=swap" rel="stylesheet" />
                {/* General Sans (Fontshare, free for commercial use) -- display
                    face for headings only. No licensed Lufga font file is
                    present in the project, so this is the documented fallback. */}
                <link rel="preconnect" href="https://api.fontshare.com" />
                <link href="https://api.fontshare.com/v2/css?f[]=general-sans@500,600,700&display=swap" rel="stylesheet" />
            </head>
            <body className="min-h-screen bg-gray-50 flex flex-col font-sans">
                <Providers>
                    {children}
                    <ConsentManager />
                    <NewsletterPopup />
                </Providers>
            </body>
        </html>
    )
}
