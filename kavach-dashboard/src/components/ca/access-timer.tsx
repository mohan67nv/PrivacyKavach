'use client'

import { useState, useEffect } from 'react'
import { Clock, AlertTriangle } from 'lucide-react'

interface AccessTimerProps {
    expiresAt: Date
    onExpired?: () => void
}

export function AccessTimer({ expiresAt, onExpired }: AccessTimerProps) {
    const [timeLeft, setTimeLeft] = useState({ minutes: 0, seconds: 0 })
    const [isWarning, setIsWarning] = useState(false)

    useEffect(() => {
        const calculateTimeLeft = () => {
            const now = new Date()
            const diff = expiresAt.getTime() - now.getTime()

            if (diff <= 0) {
                onExpired?.()
                return { minutes: 0, seconds: 0 }
            }

            const minutes = Math.floor(diff / 60000)
            const seconds = Math.floor((diff % 60000) / 1000)

            // Warning when less than 5 minutes
            setIsWarning(minutes < 5)

            return { minutes, seconds }
        }

        setTimeLeft(calculateTimeLeft())
        const interval = setInterval(() => {
            setTimeLeft(calculateTimeLeft())
        }, 1000)

        return () => clearInterval(interval)
    }, [expiresAt, onExpired])

    const formatTime = (num: number) => num.toString().padStart(2, '0')

    return (
        <div
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${isWarning
                    ? 'bg-red-500/20 text-red-400 animate-pulse'
                    : 'bg-amber-500/20 text-amber-400'
                }`}
        >
            {isWarning ? (
                <AlertTriangle className="h-4 w-4" />
            ) : (
                <Clock className="h-4 w-4" />
            )}
            <span>
                Audit Access: {formatTime(timeLeft.minutes)}:{formatTime(timeLeft.seconds)} remaining
            </span>
        </div>
    )
}
