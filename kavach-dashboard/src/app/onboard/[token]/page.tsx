'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ZeroTrustBadge from '@/components/onboard/ZeroTrustBadge';
import DocumentUploader from '@/components/onboard/DocumentUploader';
import GlassSignaturePad from '@/components/onboard/GlassSignaturePad';
import { Shield, ChevronRight, CheckCircle, Database, Key, Sparkles } from 'lucide-react';

export default function RemoteOnboardingPage({ params }: { params: { token: string } }) {
    const [aadhaarUploaded, setAadhaarUploaded] = useState(false);
    const [panUploaded, setPanUploaded] = useState(false);
    const [signature, setSignature] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isComplete, setIsComplete] = useState(false);

    const isReadyToSubmit = aadhaarUploaded && panUploaded && signature !== null;

    const handleSubmit = async () => {
        setIsSubmitting(true);
        // Simulate WebCrypto in-browser encryption and upload
        await new Promise((resolve) => setTimeout(resolve, 3000));
        setIsSubmitting(false);
        setIsComplete(true);
    };

    if (isComplete) {
        return (
            <div className="min-h-screen bg-surface-light flex items-center justify-center p-6 font-sans">
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="max-w-md w-full bg-white rounded-3xl p-8 shadow-card text-center relative overflow-hidden"
                >
                    <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500" />
                    <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2, type: 'spring' }}
                        className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6"
                    >
                        <CheckCircle className="w-10 h-10" />
                    </motion.div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Vaulted Successfully</h2>
                    <p className="text-gray-600 text-sm leading-relaxed mb-6">
                        Your documents and signature were encrypted directly in your browser. The CA Firm has been notified.
                    </p>
                    <p className="text-xs text-gray-400">You may now close this window.</p>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-hero-gradient p-2 md:p-4 font-sans flex justify-center items-center">
            <div className="max-w-6xl w-full">
                
                {/* Header Section */}
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-primary-600 text-white flex items-center justify-center shadow-glow-primary">
                        <Shield className="w-6 h-6" />
                    </div>
                    <h1 className="text-xl font-bold text-gray-900 tracking-tight">Surety</h1>
                </div>

                <div className="md:grid md:grid-cols-12 md:gap-8 items-start">
                    
                    {/* Left Column (Desktop) */}
                    <div className="md:col-span-5 mb-6 md:mb-0">
                        <div className="mb-4">
                            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
                                Secure Document Portal
                            </h2>
                            <p className="text-sm text-gray-600 leading-relaxed">
                                Your CA Firm has requested the following documents to proceed with your onboarding. 
                                Everything you upload here is mathematically protected.
                            </p>
                        </div>
                        <ZeroTrustBadge />
                        
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-gray-900 rounded-2xl p-5 border-2 border-indigo-500/30 relative overflow-hidden group shadow-2xl"
                        >
                            {/* Animated Background Glow */}
                            <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl group-hover:bg-indigo-500/30 transition-colors duration-700" />
                            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500/0 via-indigo-500/50 to-indigo-500/0" />
                            
                            <div className="flex items-start gap-4 relative z-10">
                                <div className="p-2.5 rounded-xl bg-gray-800 border border-gray-700 text-indigo-400 shadow-inner">
                                    <Database className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                                        Unhackable Storage Vault
                                        <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                                    </h4>
                                    <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                                        Your CA Firm holds the exclusive decryption keys. Even if our servers are fully compromised, attackers find only mathematically useless noise.
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                        
                        <div className="hidden md:block text-[10px] text-gray-400 font-medium tracking-wide uppercase mt-8">
                            Secured by Privacy Kavach Architecture
                        </div>
                    </div>

                    {/* Right Column (Desktop) */}
                    <div className="md:col-span-7">
                        <motion.div 
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="bg-white/80 backdrop-blur-xl rounded-3xl p-5 md:p-6 shadow-card border border-white"
                        >
                            <DocumentUploader 
                                title="1. Aadhaar Card (Front & Back)" 
                                onUploadComplete={() => setAadhaarUploaded(true)} 
                            />
                            
                            <DocumentUploader 
                                title="2. PAN Card" 
                                requiresSignature={true}
                                onUploadComplete={() => setPanUploaded(true)} 
                            />

                            <div className="mt-8 mb-4">
                                <GlassSignaturePad onSign={(dataUrl) => setSignature(dataUrl)} />
                            </div>

                            <div className="mt-10">
                                <button
                                    disabled={!isReadyToSubmit || isSubmitting}
                                    onClick={handleSubmit}
                                    className={`w-full py-4 rounded-2xl font-semibold text-lg flex items-center justify-center gap-2 transition-all duration-300
                                        ${isReadyToSubmit 
                                            ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-glow-primary hover:-translate-y-1' 
                                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                        }
                                    `}
                                >
                                    {isSubmitting ? (
                                        <span className="flex items-center gap-2">
                                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Encrypting Payload...
                                        </span>
                                    ) : (
                                        <>
                                            Secure & Submit Data
                                            <ChevronRight className="w-5 h-5" />
                                        </>
                                    )}
                                </button>
                                
                                {!isReadyToSubmit && (
                                    <p className="text-center text-xs text-gray-400 mt-3">
                                        Please upload all required documents and sign to continue.
                                    </p>
                                )}
                            </div>
                        </motion.div>
                        
                        <div className="md:hidden text-center mt-8 mb-12">
                            <p className="text-xs text-gray-400 font-medium tracking-wide uppercase">
                                Secured by Privacy Kavach Architecture
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
