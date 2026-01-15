import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
    title: 'Kavach Dashboard - DPDP Compliance Platform',
    description: 'Enterprise compliance dashboard for DPDP Act 2023 - Protect your business data',
    keywords: ['DPDP', 'compliance', 'privacy', 'data protection', 'MSME', 'India'],
    authors: [{ name: 'Privacy Kavach' }],
    openGraph: {
        title: 'Kavach Dashboard',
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
        <html lang="en" className="dark">
            <body className={`${inter.className} bg-surface-dark text-white antialiased`}>
                <Providers>
                    {children}
                </Providers>
            </body>
        </html>
    )
}
