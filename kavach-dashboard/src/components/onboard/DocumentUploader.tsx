'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, FileImage, ScanLine, CheckCircle2, FileSignature, GripHorizontal, FileText } from 'lucide-react';
import GlassSignaturePad from './GlassSignaturePad';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';

// Set up the WASM worker for pdf.js (v7 uses .min.js instead of .min.mjs)
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

interface DocumentUploaderProps {
    title: string;
    requiresSignature?: boolean;
    onUploadComplete: (file: File) => void;
    onSignatureComplete?: (signatureDataUrl: string) => void;
}

type FileState = 'idle' | 'scanning' | 'success_auto_tagged' | 'success_needs_signature' | 'placing_signature' | 'success_signed';

export default function DocumentUploader({ title, requiresSignature = false, onUploadComplete, onSignatureComplete }: DocumentUploaderProps) {
    const [dragActive, setDragActive] = useState(false);
    const [fileState, setFileState] = useState<FileState>('idle');
    const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isPdf, setIsPdf] = useState(false);
    const [signatureData, setSignatureData] = useState<string | null>(null);
    const [fileRef, setFileRef] = useState<File | null>(null);
    const [signatureScale, setSignatureScale] = useState(1);
    const [numPages, setNumPages] = useState<number>(1);
    const [showPreview, setShowPreview] = useState(false);
    
    const previewContainerRef = useRef<HTMLDivElement>(null);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            processFile(e.target.files[0]);
        }
    };

    const processFile = (file: File) => {
        setSelectedFileName(file.name);
        setFileRef(file);
        
        if (file.type.startsWith('image/')) {
            setIsPdf(false);
            setPreviewUrl(URL.createObjectURL(file));
        } else if (file.type === 'application/pdf') {
            setIsPdf(true);
            setPreviewUrl(URL.createObjectURL(file));
        } else {
            setPreviewUrl(null); 
            setIsPdf(false);
        }

        setFileState('scanning');
        
        setTimeout(() => {
            if (requiresSignature) {
                setFileState('success_needs_signature');
            } else {
                setFileState('success_auto_tagged');
                onUploadComplete(file);
            }
        }, 2000);
    };

    const handleDrawSignature = (dataUrl: string) => {
        setSignatureData(dataUrl);
        setSignatureScale(1); // Reset scale
        if (previewUrl) {
            setFileState('placing_signature');
        } else {
            completeSignatureFlow(dataUrl);
        }
    };

    const completeSignatureFlow = (finalData?: string) => {
        const sig = finalData || signatureData;
        setFileState('success_signed');
        if (onSignatureComplete && sig) onSignatureComplete(sig);
        if (fileRef) onUploadComplete(fileRef);
    };

    const isSuccess = fileState.startsWith('success') || fileState === 'placing_signature';

    return (
        <div className="w-full mb-3">
            <h3 className="text-[13px] font-medium text-text-primary mb-1.5 flex justify-between items-center">
                <span className="flex items-center gap-2">
                    {title}
                    {requiresSignature && fileState === 'idle' && (
                        <span className="text-[10px] uppercase font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">
                            Signature Needed
                        </span>
                    )}
                </span>
                
                {fileState === 'success_auto_tagged' && (
                    <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3"/> Auto-Tagged
                    </span>
                )}
                {fileState === 'success_signed' && (
                    <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full flex items-center gap-1">
                        <FileSignature className="w-3 h-3"/> Signed & Tagged
                    </span>
                )}
            </h3>
            
            <div 
                className={`relative w-full rounded-2xl border-2 border-dashed transition-all overflow-hidden
                    ${dragActive ? 'border-primary-500 bg-primary-50/50' : 'border-gray-200 bg-white/40 hover:bg-white/60'}
                    ${fileState === 'success_auto_tagged' || fileState === 'success_signed' ? 'border-emerald-500/50 bg-emerald-50/30' : ''}
                    ${fileState === 'success_needs_signature' || fileState === 'placing_signature' ? 'border-amber-400 bg-amber-50/20' : ''}
                `}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                {fileState === 'idle' && (
                    <label className="flex flex-col items-center justify-center w-full h-20 cursor-pointer">
                        <UploadCloud className="w-6 h-6 text-primary-500 mb-1" />
                        <p className="text-xs text-gray-600 font-medium">Tap to upload or drag & drop</p>
                        <p className="text-[10px] text-gray-400">JPEG, PNG, or PDF</p>
                        <input type="file" className="hidden" onChange={handleChange} accept="image/*,.pdf" />
                    </label>
                )}

                <AnimatePresence mode="wait">
                    {fileState === 'scanning' && (
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center justify-center w-full h-20 bg-indigo-50/50"
                        >
                            <div className="relative">
                                <FileImage className="w-8 h-8 text-indigo-400" />
                                <motion.div 
                                    animate={{ top: ['0%', '100%', '0%'] }}
                                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                                    className="absolute left-0 right-0 h-0.5 bg-accent-500 shadow-glow-accent z-10 w-full"
                                />
                                <ScanLine className="w-12 h-12 absolute -inset-2 text-accent-500/20 animate-pulse" />
                            </div>
                            <p className="text-sm text-indigo-600 font-medium mt-4">Edge AI analyzing document...</p>
                        </motion.div>
                    )}

                    {(fileState === 'success_needs_signature' || fileState === 'placing_signature' || ((fileState === 'success_signed' || fileState === 'success_auto_tagged') && showPreview)) && previewUrl && (
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            className="w-full flex flex-col"
                        >
                            {/* Document Viewer Area */}
                            <div className="w-full bg-gray-100 relative flex flex-col items-center py-4" ref={previewContainerRef} style={{ height: '350px', overflowY: 'auto' }}>
                                {isPdf ? (
                                    <Document 
                                        file={previewUrl} 
                                        onLoadSuccess={({ numPages }) => setNumPages(numPages)}
                                        loading={<p className="text-xs text-gray-500">Parsing PDF...</p>}
                                        className="flex flex-col items-center gap-4 shadow-sm"
                                    >
                                        {Array.from(new Array(numPages), (el, index) => (
                                            <div key={`page_${index + 1}`} className="shadow-md">
                                                <Page pageNumber={index + 1} width={300} renderTextLayer={false} renderAnnotationLayer={false} />
                                            </div>
                                        ))}
                                    </Document>
                                ) : (
                                    <img src={previewUrl} alt="Document Preview" className="max-w-full object-contain shadow-md" />
                                )}
                                
                                {/* Draggable Signature Overlay */}
                                {(fileState === 'placing_signature' || fileState === 'success_signed') && signatureData && (
                                    <motion.div 
                                        drag={fileState === 'placing_signature'}
                                        dragMomentum={false}
                                        style={{ x: 0, y: 0 }}
                                        className={`absolute z-50 cursor-move rounded-lg p-2 ${fileState === 'placing_signature' ? 'border-2 border-primary-500/50 bg-primary-500/10' : ''}`}
                                    >
                                        <img 
                                            src={signatureData} 
                                            alt="Signature" 
                                            draggable={false}
                                            style={{ transform: `scale(${signatureScale})`, transformOrigin: 'top left' }}
                                            className="max-h-24 mix-blend-multiply opacity-80" 
                                        />
                                        {fileState === 'placing_signature' && (
                                            <div className="absolute -top-3 -right-3 bg-white rounded-full p-1 shadow-sm border border-gray-200">
                                                <GripHorizontal className="w-4 h-4 text-gray-500" />
                                            </div>
                                        )}
                                    </motion.div>
                                )}
                            </div>

                            {/* Resize Controls & Confirm Action */}
                            {fileState === 'placing_signature' && (
                                <div className="p-4 bg-white border-t border-gray-100 flex flex-col items-center gap-4">
                                    <div className="flex items-center justify-between w-full max-w-[200px] bg-gray-50 p-1.5 rounded-lg border border-gray-100">
                                        <button onClick={() => setSignatureScale(s => Math.max(0.3, s - 0.1))} className="w-8 h-8 flex items-center justify-center bg-white rounded shadow-sm hover:bg-gray-100 font-bold text-gray-600">-</button>
                                        <span className="text-xs font-medium text-gray-600">{Math.round(signatureScale * 100)}%</span>
                                        <button onClick={() => setSignatureScale(s => Math.min(2.5, s + 0.1))} className="w-8 h-8 flex items-center justify-center bg-white rounded shadow-sm hover:bg-gray-100 font-bold text-gray-600">+</button>
                                    </div>

                                    <div className="text-center">
                                        <h4 className="font-bold text-gray-900">Place Your Signature</h4>
                                        <p className="text-xs text-gray-500 mt-1 mb-4">Drag and resize the signature box to the correct location.</p>
                                        <button 
                                            onClick={() => completeSignatureFlow()}
                                            className="bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-6 rounded-lg shadow-glow-primary transition-colors text-sm"
                                        >
                                            Confirm Placement & Encrypt
                                        </button>
                                    </div>
                                    <button 
                                        onClick={() => setFileState('success_needs_signature')}
                                        className="text-xs text-gray-400 hover:text-gray-600 underline"
                                    >
                                        Redraw Signature
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    )}

                    {(fileState === 'success_auto_tagged' || fileState === 'success_signed') && (
                        <motion.div 
                            initial={{ scale: 0.95, opacity: 0 }} 
                            animate={{ scale: 1, opacity: 1 }} 
                            className="flex items-center justify-between w-full h-20 px-6 bg-emerald-50/50"
                        >
                            <div className="flex items-center gap-4">
                                <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
                                    <CheckCircle2 className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-emerald-800 truncate max-w-[200px] md:max-w-[400px]">
                                        {selectedFileName}
                                    </p>
                                    <p className="text-xs text-emerald-600 mt-0.5">Ready for Encryption</p>
                                </div>
                            </div>
                            <div className="flex gap-3 items-center">
                                <button 
                                    onClick={() => setShowPreview(!showPreview)}
                                    className="text-xs font-medium text-emerald-700 bg-white/60 hover:bg-white px-3 py-1.5 rounded-lg transition-colors shadow-sm"
                                >
                                    {showPreview ? 'Hide Document' : 'View Document'}
                                </button>
                                <button 
                                    onClick={() => {
                                        setFileState('idle');
                                        setPreviewUrl(null);
                                        setSignatureData(null);
                                        setShowPreview(false);
                                    }}
                                    className="text-xs font-medium text-gray-500 hover:text-gray-700 underline"
                                >
                                    Replace
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* General Pad for non-placed flows */}
            {fileState === 'success_needs_signature' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
                    <GlassSignaturePad onSign={handleDrawSignature} />
                </motion.div>
            )}
        </div>
    );
}
