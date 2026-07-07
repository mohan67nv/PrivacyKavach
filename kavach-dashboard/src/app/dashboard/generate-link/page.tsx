'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link2, Copy, Send, Building2, Landmark, GraduationCap, Stethoscope, ShieldCheck, Plus, Trash2 } from 'lucide-react';

type ProfileType = 'CA' | 'Hospital' | 'School' | 'Financier' | 'Custom';

interface DocumentReq {
    id: string;
    name: string;
    requiresSignature: boolean;
}

const PROFILES: Record<ProfileType, DocumentReq[]> = {
    'CA': [
        { id: '1', name: 'Aadhaar Card (Front & Back)', requiresSignature: false },
        { id: '2', name: 'PAN Card', requiresSignature: true },
        { id: '3', name: 'Form 16', requiresSignature: true },
    ],
    'Hospital': [
        { id: '1', name: 'Patient ID', requiresSignature: false },
        { id: '2', name: 'Health Insurance Card', requiresSignature: false },
        { id: '3', name: 'Consent for Treatment Form', requiresSignature: true },
    ],
    'School': [
        { id: '1', name: 'Birth Certificate', requiresSignature: false },
        { id: '2', name: 'Previous Marksheet', requiresSignature: false },
        { id: '3', name: 'Parent Declaration', requiresSignature: true },
    ],
    'Financier': [
        { id: '1', name: 'Aadhaar Card', requiresSignature: false },
        { id: '2', name: 'Bank Statement (Last 6 Months)', requiresSignature: false },
        { id: '3', name: 'Loan Agreement Signature', requiresSignature: true },
    ],
    'Custom': []
};

export default function GenerateLinkPage() {
    const [selectedProfile, setSelectedProfile] = useState<ProfileType>('CA');
    const [documents, setDocuments] = useState<DocumentReq[]>(PROFILES['CA']);
    const [generatedLink, setGeneratedLink] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [newDocName, setNewDocName] = useState('');

    const handleProfileChange = (profile: ProfileType) => {
        setSelectedProfile(profile);
        setDocuments([...PROFILES[profile]]);
        setGeneratedLink(null);
    };

    const toggleSignature = (id: string) => {
        setDocuments(docs => docs.map(d => d.id === id ? { ...d, requiresSignature: !d.requiresSignature } : d));
    };

    const removeDoc = (id: string) => {
        setDocuments(docs => docs.filter(d => d.id !== id));
    };

    const addDoc = () => {
        if (!newDocName.trim()) return;
        setDocuments([...documents, { id: Date.now().toString(), name: newDocName, requiresSignature: false }]);
        setNewDocName('');
        setSelectedProfile('Custom');
    };

    const handleGenerate = () => {
        // In reality, this would call an Edge Function to create a short, expiring token
        // and store the requested requirements in Supabase.
        const fakeToken = Math.random().toString(36).substring(2, 10);
        const origin = typeof window !== 'undefined' ? window.location.origin : 'https://privacykavach.com';
        setGeneratedLink(`${origin}/onboard/${fakeToken}`);
        setCopied(false);
    };

    const copyToClipboard = () => {
        if (generatedLink) {
            navigator.clipboard.writeText(generatedLink);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="p-6 md:p-10 max-w-5xl mx-auto font-sans">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight flex items-center gap-3">
                    <Link2 className="w-8 h-8 text-primary-600" />
                    Agent Link Generator
                </h1>
                <p className="text-gray-500 mt-2">Create secure, Zero-Trust onboarding portals for your clients.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Column - Configuration */}
                <div className="lg:col-span-7 space-y-6">
                    
                    {/* Profile Selector */}
                    <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Select Industry Profile</h2>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {[
                                { id: 'CA', icon: Building2 },
                                { id: 'Hospital', icon: Stethoscope },
                                { id: 'School', icon: GraduationCap },
                                { id: 'Financier', icon: Landmark }
                            ].map((prof) => (
                                <button
                                    key={prof.id}
                                    onClick={() => handleProfileChange(prof.id as ProfileType)}
                                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                                        selectedProfile === prof.id 
                                        ? 'border-primary-500 bg-primary-50 text-primary-700' 
                                        : 'border-gray-100 hover:border-primary-200 text-gray-500 hover:bg-gray-50'
                                    }`}
                                >
                                    <prof.icon className={`w-6 h-6 mb-2 ${selectedProfile === prof.id ? 'text-primary-600' : 'text-gray-400'}`} />
                                    <span className="text-xs font-semibold">{prof.id}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Document Checklist */}
                    <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-semibold text-gray-900">Required Documents</h2>
                            <span className="text-xs font-medium text-gray-500">{documents.length} items</span>
                        </div>
                        
                        <div className="space-y-3 mb-6">
                            {documents.map((doc, index) => (
                                <motion.div 
                                    key={doc.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex items-center justify-between p-3 rounded-lg border border-gray-100 bg-gray-50"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="w-6 h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center text-xs font-medium text-gray-500">
                                            {index + 1}
                                        </span>
                                        <span className="text-sm font-medium text-gray-700">{doc.name}</span>
                                    </div>
                                    
                                    <div className="flex items-center gap-4">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input 
                                                type="checkbox" 
                                                checked={doc.requiresSignature}
                                                onChange={() => toggleSignature(doc.id)}
                                                className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500 border-gray-300"
                                            />
                                            <span className={`text-xs font-bold ${doc.requiresSignature ? 'text-amber-600' : 'text-gray-400'}`}>
                                                REQ SIGNATURE
                                            </span>
                                        </label>
                                        <button onClick={() => removeDoc(doc.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                            
                            {documents.length === 0 && (
                                <p className="text-sm text-gray-400 text-center py-4">No documents requested. Add one below.</p>
                            )}
                        </div>

                        {/* Add Custom Document */}
                        <div className="flex items-center gap-2">
                            <input 
                                type="text" 
                                value={newDocName}
                                onChange={(e) => setNewDocName(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && addDoc()}
                                placeholder="Add custom document (e.g. Utility Bill)"
                                className="flex-1 text-sm rounded-lg border-gray-200 focus:ring-primary-500 focus:border-primary-500 bg-gray-50 px-3 py-2"
                            />
                            <button 
                                onClick={addDoc}
                                disabled={!newDocName.trim()}
                                className="p-2 rounded-lg bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-50 transition-colors"
                            >
                                <Plus className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Column - Generation & Preview */}
                <div className="lg:col-span-5 space-y-6">
                    <div className="bg-gradient-to-b from-primary-900 to-primary-950 rounded-2xl shadow-card p-6 text-white relative overflow-hidden">
                        <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary-800 rounded-full blur-3xl opacity-50" />
                        
                        <h2 className="text-xl font-bold mb-2 relative z-10">Deploy Secure Portal</h2>
                        <p className="text-sm text-primary-200 mb-6 relative z-10 leading-relaxed">
                            Generate a highly-encrypted, auto-expiring Web Portal link customized for these {documents.length} documents.
                        </p>
                        
                        <button
                            onClick={handleGenerate}
                            className="w-full py-3 rounded-xl bg-primary-500 hover:bg-primary-400 text-white font-bold transition-all shadow-glow-primary flex items-center justify-center gap-2 relative z-10"
                        >
                            <ShieldCheck className="w-5 h-5" />
                            Generate Secure Link
                        </button>

                        <AnimatePresence>
                            {generatedLink && (
                                <motion.div 
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="mt-6 pt-6 border-t border-primary-800 relative z-10"
                                >
                                    <p className="text-xs font-semibold text-primary-300 uppercase mb-2">Unique Link Ready</p>
                                    
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 bg-black/30 border border-primary-800 rounded-lg px-3 py-2 text-sm text-primary-100 font-mono truncate">
                                            {generatedLink}
                                        </div>
                                        <button 
                                            onClick={copyToClipboard}
                                            className="p-2 rounded-lg bg-primary-800 hover:bg-primary-700 transition-colors"
                                            title="Copy Link"
                                        >
                                            {copied ? <ShieldCheck className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
                                        </button>
                                    </div>
                                    
                                    <button className="w-full mt-3 py-2 rounded-lg bg-[#25D366] hover:bg-[#20b858] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-md">
                                        <Send className="w-4 h-4" />
                                        Send via WhatsApp
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

            </div>
        </div>
    );
}
