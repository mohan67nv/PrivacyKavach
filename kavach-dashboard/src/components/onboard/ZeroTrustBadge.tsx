'use client';

import { motion } from 'framer-motion';
import { ShieldCheck, Lock } from 'lucide-react';

export default function ZeroTrustBadge() {
    return (
        <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-5 rounded-2xl bg-white border-2 border-emerald-500 shadow-glow-primary relative overflow-hidden group"
        >
            <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500" />
            <div className="flex items-start gap-4 relative z-10">
                <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-600">
                    <ShieldCheck className="w-7 h-7" />
                </div>
                <div>
                    <h4 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                        Zero-Trust Encryption Active
                        <Lock className="w-3.5 h-3.5 text-emerald-500" />
                    </h4>
                    <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
                        Your documents are encrypted entirely within your browser using military-grade ChaCha20-Poly1305. The server only receives unreadable mathematical data.
                    </p>
                </div>
            </div>
        </motion.div>
    );
}
