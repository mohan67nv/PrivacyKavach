'use client'

import { useTheme } from '@/lib/theme-context'

interface KavachLogoProps {
    size?: 'sm' | 'md' | 'lg' | 'xl'
    showText?: boolean
    animate?: boolean
}

export default function KavachLogo({
    size = 'md',
    showText = true,
    animate = true
}: KavachLogoProps) {
    const { isDark } = useTheme()

    // Size configurations
    const sizes = {
        sm: { icon: 32, text: 16, gap: 8 },
        md: { icon: 44, text: 20, gap: 12 },
        lg: { icon: 64, text: 28, gap: 16 },
        xl: { icon: 96, text: 40, gap: 20 },
    }

    const config = sizes[size]

    return (
        <div className="flex items-center" style={{ gap: config.gap }}>
            <style jsx global>{`
                @keyframes shieldPulse {
                    0%, 100% { 
                        filter: drop-shadow(0 0 8px rgba(16, 185, 129, 0.6));
                    }
                    50% { 
                        filter: drop-shadow(0 0 16px rgba(16, 185, 129, 0.9)) drop-shadow(0 0 24px rgba(16, 185, 129, 0.4));
                    }
                }
                @keyframes lockShine {
                    0%, 100% { opacity: 0.7; }
                    50% { opacity: 1; }
                }
                .kavach-logo-animated {
                    animation: shieldPulse 3s ease-in-out infinite;
                }
                .kavach-lock-animated {
                    animation: lockShine 2s ease-in-out infinite;
                }
            `}</style>

            {/* SVG Logo Icon */}
            <svg
                width={config.icon}
                height={config.icon}
                viewBox="0 0 100 100"
                className={animate ? 'kavach-logo-animated' : ''}
                style={{
                    filter: animate ? undefined : 'drop-shadow(0 0 10px rgba(16, 185, 129, 0.6))'
                }}
            >
                <defs>
                    {/* Gradient for shield */}
                    <linearGradient id="shieldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#10B981" />
                        <stop offset="50%" stopColor="#34D399" />
                        <stop offset="100%" stopColor="#059669" />
                    </linearGradient>

                    {/* Gradient for inner glow */}
                    <radialGradient id="innerGlow" cx="50%" cy="30%" r="70%">
                        <stop offset="0%" stopColor="#34D399" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                    </radialGradient>

                    {/* Neon glow filter */}
                    <filter id="logoGlow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="2" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {/* Outer glow ring */}
                <circle cx="50" cy="50" r="48" fill="none" stroke="#10B981" strokeWidth="1" opacity="0.2" />

                {/* Shield shape - main body */}
                <path
                    d="M50 8 L88 22 L88 50 Q88 80 50 95 Q12 80 12 50 L12 22 Z"
                    fill="url(#innerGlow)"
                    stroke="url(#shieldGradient)"
                    strokeWidth="3"
                    filter="url(#logoGlow)"
                />

                {/* Shield inner border */}
                <path
                    d="M50 16 L80 28 L80 50 Q80 74 50 87 Q20 74 20 50 L20 28 Z"
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="1"
                    opacity="0.4"
                />

                {/* Lock body */}
                <g transform="translate(35, 38)" className={animate ? 'kavach-lock-animated' : ''}>
                    <rect
                        x="0" y="12"
                        width="30" height="24"
                        rx="3"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                    />
                    {/* Lock shackle */}
                    <path
                        d="M6 12 L6 6 Q6 -2 15 -2 Q24 -2 24 6 L24 12"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                    />
                    {/* Keyhole */}
                    <circle cx="15" cy="24" r="4" fill="#10B981" />
                    <rect x="13" y="24" width="4" height="8" rx="1" fill="#10B981" />
                </g>

                {/* Corner highlights */}
                <circle cx="50" cy="18" r="2" fill="#34D399" opacity="0.8" />
                <circle cx="78" cy="32" r="1.5" fill="#34D399" opacity="0.6" />
                <circle cx="22" cy="32" r="1.5" fill="#34D399" opacity="0.6" />
            </svg>

            {/* Text */}
            {showText && (
                <div className="flex flex-col">
                    <span
                        className={`font-bold leading-tight bg-gradient-to-r bg-clip-text text-transparent ${isDark
                                ? 'from-white via-emerald-100 to-white'
                                : 'from-gray-900 via-emerald-800 to-gray-900'
                            }`}
                        style={{ fontSize: config.text }}
                    >
                        Privacy Kavach
                    </span>
                    {size === 'lg' || size === 'xl' ? (
                        <span
                            className={`font-medium tracking-wider ${isDark ? 'text-emerald-400/70' : 'text-emerald-600/90'
                                }`}
                            style={{ fontSize: config.text * 0.4 }}
                        >
                            DPDP 2026 COMPLIANT
                        </span>
                    ) : null}
                </div>
            )}
        </div>
    )
}

// Compact icon-only version for favicons and small spaces
export function KavachIconOnly({ size = 40 }: { size?: number }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 100 100"
            style={{ filter: 'drop-shadow(0 0 8px rgba(16, 185, 129, 0.5))' }}
        >
            <defs>
                <linearGradient id="shieldGradientMini" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#059669" />
                </linearGradient>
            </defs>

            {/* Shield */}
            <path
                d="M50 5 L92 20 L92 52 Q92 85 50 98 Q8 85 8 52 L8 20 Z"
                fill="none"
                stroke="url(#shieldGradientMini)"
                strokeWidth="4"
            />

            {/* Lock */}
            <g transform="translate(32, 35)">
                <rect x="0" y="14" width="36" height="28" rx="4" fill="none" stroke="#FFFFFF" strokeWidth="3" />
                <path d="M7 14 L7 7 Q7 -3 18 -3 Q29 -3 29 7 L29 14" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
                <circle cx="18" cy="30" r="5" fill="#10B981" />
            </g>
        </svg>
    )
}
