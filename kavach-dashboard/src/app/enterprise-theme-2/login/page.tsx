'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Shield, Eye, EyeOff, Github, Mail, ArrowRight, Lock } from 'lucide-react'

/**
 * KAVACH ENTERPRISE THEME 2 - LOGIN PAGE (Supabase Style)
 * 
 * Design principles:
 * - Centered login card on dark background
 * - Minimal, clean form design
 * - Subtle green accent
 * - Compact typography
 */

export default function EnterpriseTheme2LoginPage() {
    const [showPassword, setShowPassword] = useState(false)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setTimeout(() => setIsLoading(false), 2000)
    }

    return (
        <div className="min-h-screen bg-[#171717] flex flex-col">
            {/* Top Bar */}
            <header className="h-[48px] border-b border-[#2e2e2e] flex items-center justify-between px-6">
                <Link href="/enterprise-theme-2" className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-gradient-to-br from-[#3ecf8e] to-[#249f6b] flex items-center justify-center">
                        <Shield className="w-3 h-3 text-white" strokeWidth={2.5} />
                    </div>
                    <span className="text-[14px] font-medium text-[#ededed]">Kavach</span>
                </Link>
                <div className="flex items-center gap-3 text-[13px]">
                    <span className="text-[#525252]">Don't have an account?</span>
                    <Link
                        href="#"
                        className="text-[#ededed] hover:text-[#3ecf8e] transition-colors"
                    >
                        Sign up
                    </Link>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex items-center justify-center p-6">
                <div className="w-full max-w-[360px]">
                    {/* Logo */}
                    <div className="text-center mb-8">
                        <div className="w-12 h-12 mx-auto rounded-lg bg-gradient-to-br from-[#3ecf8e] to-[#249f6b] flex items-center justify-center mb-4">
                            <Shield className="w-6 h-6 text-white" strokeWidth={2} />
                        </div>
                        <h1 className="text-[20px] font-normal text-[#ededed] mb-1">Welcome back</h1>
                        <p className="text-[13px] text-[#525252]">Sign in to your PrivacyKavach account</p>
                    </div>

                    {/* OAuth Buttons */}
                    <div className="space-y-2 mb-6">
                        <button className="w-full flex items-center justify-center gap-2 h-9 rounded-md border border-[#2e2e2e] bg-[#1f1f1f] text-[13px] text-[#a1a1a1] hover:border-[#3a3a3a] hover:text-[#ededed] transition-colors">
                            <Github className="w-4 h-4" />
                            Continue with GitHub
                        </button>
                        <button className="w-full flex items-center justify-center gap-2 h-9 rounded-md border border-[#2e2e2e] bg-[#1f1f1f] text-[13px] text-[#a1a1a1] hover:border-[#3a3a3a] hover:text-[#ededed] transition-colors">
                            <Mail className="w-4 h-4" />
                            Continue with Google
                        </button>
                    </div>

                    {/* Divider */}
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-[#2e2e2e]" />
                        </div>
                        <div className="relative flex justify-center">
                            <span className="bg-[#171717] px-3 text-[11px] text-[#525252] uppercase tracking-wider">or continue with email</span>
                        </div>
                    </div>

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-[12px] text-[#a1a1a1] mb-1.5">Email address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                className="w-full h-9 px-3 rounded-md border border-[#2e2e2e] bg-[#1f1f1f] text-[13px] text-[#ededed] placeholder:text-[#525252] focus:outline-none focus:border-[#3ecf8e] focus:ring-1 focus:ring-[#3ecf8e]/20 transition-colors"
                            />
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="block text-[12px] text-[#a1a1a1]">Password</label>
                                <Link href="#" className="text-[12px] text-[#525252] hover:text-[#3ecf8e] transition-colors">
                                    Forgot password?
                                </Link>
                            </div>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full h-9 px-3 pr-10 rounded-md border border-[#2e2e2e] bg-[#1f1f1f] text-[13px] text-[#ededed] placeholder:text-[#525252] focus:outline-none focus:border-[#3ecf8e] focus:ring-1 focus:ring-[#3ecf8e]/20 transition-colors"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#525252] hover:text-[#a1a1a1] transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex items-center justify-center gap-2 h-9 rounded-md bg-[#3ecf8e] text-[13px] font-medium text-[#171717] hover:bg-[#3ecf8e]/90 disabled:opacity-50 transition-colors"
                        >
                            {isLoading ? (
                                <div className="w-4 h-4 border-2 border-[#171717]/20 border-t-[#171717] rounded-full animate-spin" />
                            ) : (
                                <>
                                    Sign in
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Security Notice */}
                    <div className="mt-6 p-3 rounded-md bg-[#1a1a1a] border border-[#2e2e2e]">
                        <div className="flex items-start gap-2">
                            <Lock className="w-4 h-4 text-[#3ecf8e] mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-[11px] text-[#a1a1a1]">
                                    Your data is protected with enterprise-grade encryption.
                                    <span className="text-[#525252]"> All connections are TLS 1.3 encrypted and we follow DPDP Act compliance requirements.</span>
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Terms */}
                    <p className="mt-6 text-center text-[11px] text-[#525252]">
                        By continuing, you agree to our{' '}
                        <Link href="#" className="text-[#a1a1a1] hover:text-[#ededed]">Terms of Service</Link>
                        {' '}and{' '}
                        <Link href="#" className="text-[#a1a1a1] hover:text-[#ededed]">Privacy Policy</Link>
                    </p>
                </div>
            </main>

            {/* Footer */}
            <footer className="h-[48px] border-t border-[#2e2e2e] flex items-center justify-center px-6">
                <div className="flex items-center gap-6 text-[12px] text-[#525252]">
                    <Link href="#" className="hover:text-[#a1a1a1] transition-colors">Documentation</Link>
                    <Link href="#" className="hover:text-[#a1a1a1] transition-colors">Support</Link>
                    <Link href="#" className="hover:text-[#a1a1a1] transition-colors">Status</Link>
                    <span>© 2026 PrivacyKavach</span>
                </div>
            </footer>
        </div>
    )
}
