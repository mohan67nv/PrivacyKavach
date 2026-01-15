'use client'

import { useEffect, useRef } from 'react'

export default function ArchitectureDiagram() {
    const svgRef = useRef<SVGSVGElement>(null)

    useEffect(() => {
        // Add subtle animation to flow lines
        const animateFlow = () => {
            const paths = svgRef.current?.querySelectorAll('.flow-line')
            paths?.forEach((path, i) => {
                const el = path as SVGPathElement
                const length = el.getTotalLength()
                el.style.strokeDasharray = `${length}`
                el.style.strokeDashoffset = `${length}`
                el.style.animation = `flowLine 2s ease-out ${i * 0.3}s forwards`
            })
        }
        animateFlow()
    }, [])

    return (
        <div className="w-full">
            <style jsx global>{`
                @keyframes flowLine {
                    to { stroke-dashoffset: 0; }
                }
                @keyframes pulse {
                    0%, 100% { opacity: 0.4; }
                    50% { opacity: 1; }
                }
                @keyframes glow {
                    0%, 100% { filter: drop-shadow(0 0 8px rgba(16, 185, 129, 0.6)); }
                    50% { filter: drop-shadow(0 0 20px rgba(16, 185, 129, 0.9)); }
                }
                .stage-icon {
                    animation: glow 3s ease-in-out infinite;
                }
                .stage-icon:nth-child(2) { animation-delay: 0.3s; }
                .stage-icon:nth-child(3) { animation-delay: 0.6s; }
                .stage-icon:nth-child(4) { animation-delay: 0.9s; }
                .stage-icon:nth-child(5) { animation-delay: 1.2s; }
                .flow-particle {
                    animation: pulse 2s ease-in-out infinite;
                }
            `}</style>

            <svg
                ref={svgRef}
                viewBox="0 0 900 280"
                className="w-full h-auto"
                style={{ filter: 'drop-shadow(0 0 2px rgba(16, 185, 129, 0.3))' }}
            >
                {/* Definitions for gradients and filters */}
                <defs>
                    {/* Neon glow filter */}
                    <filter id="neonGlow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="4" result="blur1" />
                        <feGaussianBlur stdDeviation="8" result="blur2" />
                        <feMerge>
                            <feMergeNode in="blur2" />
                            <feMergeNode in="blur1" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>

                    {/* Stronger glow for icons */}
                    <filter id="iconGlow" x="-100%" y="-100%" width="300%" height="300%">
                        <feGaussianBlur stdDeviation="6" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>

                    {/* Flow line gradient */}
                    <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#10B981" stopOpacity="0.8" />
                        <stop offset="50%" stopColor="#34D399" stopOpacity="1" />
                        <stop offset="100%" stopColor="#10B981" stopOpacity="0.4" />
                    </linearGradient>

                    {/* India flag gradient */}
                    <linearGradient id="indiaFlag" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#FF9933" />
                        <stop offset="33%" stopColor="#FF9933" />
                        <stop offset="33%" stopColor="#FFFFFF" />
                        <stop offset="66%" stopColor="#FFFFFF" />
                        <stop offset="66%" stopColor="#138808" />
                        <stop offset="100%" stopColor="#138808" />
                    </linearGradient>
                </defs>

                {/* Stage 1: CAPTURE - Mobile with Document */}
                <g className="stage-icon" transform="translate(50, 60)">
                    {/* Outer glow ring */}
                    <circle cx="40" cy="50" r="55" fill="none" stroke="#10B981" strokeWidth="1" opacity="0.3" />
                    <circle cx="40" cy="50" r="48" fill="none" stroke="#10B981" strokeWidth="2" opacity="0.5" filter="url(#neonGlow)" />

                    {/* Phone body */}
                    <rect x="15" y="15" width="50" height="85" rx="8" fill="none" stroke="#10B981" strokeWidth="2.5" filter="url(#iconGlow)" />
                    <rect x="20" y="25" width="40" height="60" rx="2" fill="none" stroke="#10B981" strokeWidth="1" opacity="0.6" />

                    {/* Document overlay */}
                    <g transform="translate(25, 30)">
                        <rect width="32" height="40" rx="2" fill="none" stroke="#34D399" strokeWidth="1.5" />
                        <line x1="6" y1="10" x2="26" y2="10" stroke="#34D399" strokeWidth="1" opacity="0.7" />
                        <line x1="6" y1="16" x2="22" y2="16" stroke="#34D399" strokeWidth="1" opacity="0.7" />
                        <line x1="6" y1="22" x2="24" y2="22" stroke="#34D399" strokeWidth="1" opacity="0.7" />
                        <line x1="6" y1="28" x2="18" y2="28" stroke="#34D399" strokeWidth="1" opacity="0.7" />
                    </g>

                    {/* Check badge */}
                    <g transform="translate(55, 75)">
                        <circle r="12" fill="#10B981" filter="url(#neonGlow)" />
                        <path d="M-5 0 L-1 4 L6 -4" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </g>

                    {/* Label */}
                    <text x="40" y="135" textAnchor="middle" fill="#6B7280" fontSize="10" letterSpacing="2">STAGE 1</text>
                    <text x="40" y="155" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold" letterSpacing="1">CAPTURE</text>
                </g>

                {/* Flow Line 1 */}
                <g transform="translate(150, 110)">
                    <path className="flow-line" d="M0,0 Q40,0 70,0" fill="none" stroke="url(#flowGradient)" strokeWidth="3" filter="url(#neonGlow)" />
                    <polygon points="75,0 65,-6 65,6" fill="#10B981" filter="url(#neonGlow)" />
                    {/* Animated particles */}
                    <circle className="flow-particle" cx="20" cy="0" r="3" fill="#34D399" />
                    <circle className="flow-particle" cx="45" cy="0" r="2" fill="#34D399" style={{ animationDelay: '0.5s' }} />
                </g>

                {/* Stage 2: PROTECT - Shield with Lock */}
                <g className="stage-icon" transform="translate(230, 60)">
                    <circle cx="40" cy="50" r="55" fill="none" stroke="#10B981" strokeWidth="1" opacity="0.3" />
                    <circle cx="40" cy="50" r="48" fill="none" stroke="#10B981" strokeWidth="2" opacity="0.5" filter="url(#neonGlow)" />

                    {/* Shield */}
                    <path d="M40 10 L70 25 L70 60 Q70 90 40 100 Q10 90 10 60 L10 25 Z"
                        fill="none" stroke="#10B981" strokeWidth="2.5" filter="url(#iconGlow)" />
                    <path d="M40 20 L62 32 L62 58 Q62 80 40 88 Q18 80 18 58 L18 32 Z"
                        fill="none" stroke="#10B981" strokeWidth="1" opacity="0.4" />

                    {/* Lock inside shield */}
                    <g transform="translate(28, 38)">
                        <rect x="2" y="10" width="20" height="16" rx="2" fill="none" stroke="#34D399" strokeWidth="2" />
                        <path d="M6 10 L6 6 Q6 0 12 0 Q18 0 18 6 L18 10" fill="none" stroke="#34D399" strokeWidth="2" />
                        <circle cx="12" cy="18" r="2" fill="#34D399" />
                    </g>

                    {/* Label */}
                    <text x="40" y="135" textAnchor="middle" fill="#6B7280" fontSize="10" letterSpacing="2">STAGE 2</text>
                    <text x="40" y="155" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold" letterSpacing="1">PROTECT</text>
                    <text x="40" y="175" textAnchor="middle" fill="#10B981" fontSize="10" fontFamily="monospace" opacity="0.8">[Proprietary]</text>
                </g>

                {/* Flow Line 2 */}
                <g transform="translate(330, 110)">
                    <path className="flow-line" d="M0,0 Q40,0 70,0" fill="none" stroke="url(#flowGradient)" strokeWidth="3" filter="url(#neonGlow)" />
                    <polygon points="75,0 65,-6 65,6" fill="#10B981" filter="url(#neonGlow)" />
                    <circle className="flow-particle" cx="25" cy="0" r="3" fill="#34D399" style={{ animationDelay: '0.3s' }} />
                    <circle className="flow-particle" cx="50" cy="0" r="2" fill="#34D399" style={{ animationDelay: '0.8s' }} />
                </g>

                {/* Stage 3: STORE - Cloud with India Flag */}
                <g className="stage-icon" transform="translate(410, 60)">
                    <circle cx="40" cy="50" r="55" fill="none" stroke="#10B981" strokeWidth="1" opacity="0.3" />
                    <circle cx="40" cy="50" r="48" fill="none" stroke="#10B981" strokeWidth="2" opacity="0.5" filter="url(#neonGlow)" />

                    {/* Cloud shape */}
                    <path d="M20 65 Q5 65 5 52 Q5 40 20 40 Q20 25 40 25 Q60 25 65 40 Q80 40 80 55 Q80 65 65 65 Z"
                        fill="none" stroke="#10B981" strokeWidth="2.5" filter="url(#iconGlow)" />

                    {/* India flag stripe inside cloud */}
                    <g transform="translate(25, 38)">
                        <rect width="30" height="6" fill="#FF9933" opacity="0.9" />
                        <rect y="6" width="30" height="6" fill="#FFFFFF" opacity="0.9" />
                        <rect y="12" width="30" height="6" fill="#138808" opacity="0.9" />
                        {/* Ashoka Chakra hint */}
                        <circle cx="15" cy="9" r="3" fill="none" stroke="#000080" strokeWidth="0.5" opacity="0.5" />
                    </g>

                    {/* Lock badge below cloud */}
                    <g transform="translate(32, 80)">
                        <rect x="0" y="0" width="16" height="14" rx="2" fill="none" stroke="#10B981" strokeWidth="1.5" filter="url(#neonGlow)" />
                        <rect x="3" y="5" width="10" height="8" rx="1" fill="none" stroke="#10B981" strokeWidth="1" />
                        <path d="M5 5 L5 2 Q5 -2 8 -2 Q11 -2 11 2 L11 5" fill="none" stroke="#10B981" strokeWidth="1" />
                    </g>

                    {/* Label */}
                    <text x="40" y="135" textAnchor="middle" fill="#6B7280" fontSize="10" letterSpacing="2">STAGE 3</text>
                    <text x="40" y="155" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold" letterSpacing="1">STORE</text>
                </g>

                {/* Flow Line 3 */}
                <g transform="translate(510, 110)">
                    <path className="flow-line" d="M0,0 Q40,0 70,0" fill="none" stroke="url(#flowGradient)" strokeWidth="3" filter="url(#neonGlow)" />
                    <polygon points="75,0 65,-6 65,6" fill="#10B981" filter="url(#neonGlow)" />
                    <circle className="flow-particle" cx="20" cy="0" r="3" fill="#34D399" style={{ animationDelay: '0.6s' }} />
                    <circle className="flow-particle" cx="48" cy="0" r="2" fill="#34D399" style={{ animationDelay: '1.1s' }} />
                </g>

                {/* Stage 4: MANAGE - Dashboard/Monitor */}
                <g className="stage-icon" transform="translate(590, 60)">
                    <circle cx="40" cy="50" r="55" fill="none" stroke="#10B981" strokeWidth="1" opacity="0.3" />
                    <circle cx="40" cy="50" r="48" fill="none" stroke="#10B981" strokeWidth="2" opacity="0.5" filter="url(#neonGlow)" />

                    {/* Monitor */}
                    <rect x="8" y="15" width="64" height="50" rx="4" fill="none" stroke="#10B981" strokeWidth="2.5" filter="url(#iconGlow)" />
                    <rect x="14" y="21" width="52" height="38" rx="2" fill="none" stroke="#10B981" strokeWidth="1" opacity="0.4" />

                    {/* Dashboard UI elements */}
                    <g transform="translate(18, 25)">
                        {/* Chart bars */}
                        <rect x="0" y="20" width="6" height="10" fill="#34D399" opacity="0.7" />
                        <rect x="9" y="14" width="6" height="16" fill="#34D399" opacity="0.7" />
                        <rect x="18" y="8" width="6" height="22" fill="#34D399" opacity="0.7" />
                        <rect x="27" y="12" width="6" height="18" fill="#34D399" opacity="0.7" />
                        {/* Trend line */}
                        <path d="M3 18 L12 12 L21 5 L30 10" fill="none" stroke="#10B981" strokeWidth="1.5" />
                        <circle cx="30" cy="10" r="2" fill="#10B981" />
                    </g>

                    {/* Monitor stand */}
                    <path d="M35 67 L45 67 L48 80 L32 80 Z" fill="none" stroke="#10B981" strokeWidth="1.5" />
                    <line x1="28" y1="80" x2="52" y2="80" stroke="#10B981" strokeWidth="2" />

                    {/* Cursor */}
                    <g transform="translate(55, 45)">
                        <path d="M0 0 L8 6 L4 7 L6 12 L4 13 L2 8 L0 10 Z" fill="#34D399" opacity="0.8" />
                    </g>

                    {/* Label */}
                    <text x="40" y="135" textAnchor="middle" fill="#6B7280" fontSize="10" letterSpacing="2">STAGE 4</text>
                    <text x="40" y="155" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold" letterSpacing="1">MANAGE</text>
                </g>

                {/* Flow Line 4 */}
                <g transform="translate(690, 110)">
                    <path className="flow-line" d="M0,0 Q40,0 70,0" fill="none" stroke="url(#flowGradient)" strokeWidth="3" filter="url(#neonGlow)" />
                    <polygon points="75,0 65,-6 65,6" fill="#10B981" filter="url(#neonGlow)" />
                    <circle className="flow-particle" cx="22" cy="0" r="3" fill="#34D399" style={{ animationDelay: '0.9s' }} />
                    <circle className="flow-particle" cx="52" cy="0" r="2" fill="#34D399" style={{ animationDelay: '1.4s' }} />
                </g>

                {/* Stage 5: COMPLY - Certificate with Badge */}
                <g className="stage-icon" transform="translate(770, 60)">
                    <circle cx="40" cy="50" r="55" fill="none" stroke="#10B981" strokeWidth="1" opacity="0.3" />
                    <circle cx="40" cy="50" r="48" fill="none" stroke="#10B981" strokeWidth="2" opacity="0.5" filter="url(#neonGlow)" />

                    {/* Certificate/Document */}
                    <rect x="15" y="10" width="50" height="65" rx="3" fill="none" stroke="#10B981" strokeWidth="2.5" filter="url(#iconGlow)" />

                    {/* Certificate content */}
                    <g transform="translate(22, 18)">
                        <line x1="0" y1="0" x2="36" y2="0" stroke="#10B981" strokeWidth="1" opacity="0.5" />
                        <line x1="0" y1="8" x2="30" y2="8" stroke="#10B981" strokeWidth="1" opacity="0.5" />
                        <line x1="0" y1="16" x2="34" y2="16" stroke="#10B981" strokeWidth="1" opacity="0.5" />
                        <line x1="0" y1="24" x2="28" y2="24" stroke="#10B981" strokeWidth="1" opacity="0.5" />
                    </g>

                    {/* Award ribbon/badge */}
                    <g transform="translate(30, 55)">
                        <circle r="14" fill="none" stroke="#10B981" strokeWidth="2" filter="url(#neonGlow)" />
                        <circle r="10" fill="none" stroke="#34D399" strokeWidth="1.5" />
                        {/* Checkmark */}
                        <path d="M-5 0 L-1 4 L6 -4" fill="none" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        {/* Ribbon tails */}
                        <path d="M-8 12 L-12 28 L-5 22 L0 28 L0 14" fill="none" stroke="#10B981" strokeWidth="1.5" />
                        <path d="M8 12 L12 28 L5 22 L0 28 L0 14" fill="none" stroke="#10B981" strokeWidth="1.5" />
                    </g>

                    {/* Label */}
                    <text x="40" y="135" textAnchor="middle" fill="#6B7280" fontSize="10" letterSpacing="2">STAGE 5</text>
                    <text x="40" y="155" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold" letterSpacing="1">COMPLY</text>

                    {/* DPDP Badge */}
                    <g transform="translate(15, 165)">
                        <rect x="0" y="0" width="50" height="18" rx="4" fill="none" stroke="#10B981" strokeWidth="1.5" filter="url(#neonGlow)" />
                        <text x="25" y="13" textAnchor="middle" fill="#10B981" fontSize="10" fontWeight="bold">
                            <tspan>🛡️ DPDP</tspan>
                        </text>
                    </g>
                </g>
            </svg>
        </div>
    )
}
