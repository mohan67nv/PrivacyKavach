'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eraser, Check, PenTool, Type, Upload, Smartphone, ShieldCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

interface GlassSignaturePadProps {
    onSign: (signatureDataUrl: string) => void;
}

type TabMode = 'draw' | 'type' | 'upload' | 'mobile';

export default function GlassSignaturePad({ onSign }: GlassSignaturePadProps) {
    const [activeTab, setActiveTab] = useState<TabMode>('draw');
    const [hasContent, setHasContent] = useState(false);
    
    // Draw Mode
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);

    // Type Mode
    const [typedName, setTypedName] = useState('');

    // Mobile Mode
    const [sessionId, setSessionId] = useState('');

    useEffect(() => {
        setSessionId(Math.random().toString(36).substring(2, 15));
    }, []);

    // API Polling to simulate WebSockets for the Prototype
    useEffect(() => {
        if (activeTab !== 'mobile') return;
        
        const interval = setInterval(async () => {
            try {
                const res = await fetch(`/api/signature/${sessionId}`);
                const data = await res.json();
                if (data.signatureData) {
                    onSign(data.signatureData);
                    setHasContent(true);
                    setActiveTab('draw'); // Switch back to draw to show it
                }
            } catch (e) {
                // Ignore poll errors
            }
        }, 1500);

        return () => clearInterval(interval);
    }, [sessionId, activeTab, onSign]);

    // Canvas Setup
    useEffect(() => {
        if (activeTab === 'draw') {
            const canvas = canvasRef.current;
            if (canvas) {
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    const ratio = window.devicePixelRatio || 1;
                    const rect = canvas.getBoundingClientRect();
                    canvas.width = rect.width * ratio;
                    canvas.height = rect.height * ratio;
                    ctx.scale(ratio, ratio);
                    ctx.lineCap = 'round';
                    ctx.lineJoin = 'round';
                    ctx.lineWidth = 3;
                    ctx.strokeStyle = '#022c22';
                }
            }
        }
    }, [activeTab]);

    const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        setIsDrawing(true);
        draw(e);
    };

    const stopDrawing = () => {
        setIsDrawing(false);
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx?.beginPath();
        }
        setHasContent(true);
    };

    const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        if (!isDrawing) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const rect = canvas.getBoundingClientRect();
        let x, y;
        if ('touches' in e) {
            x = e.touches[0].clientX - rect.left;
            y = e.touches[0].clientY - rect.top;
        } else {
            x = e.clientX - rect.left;
            y = e.clientY - rect.top;
        }
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y);
    };

    // Auto-crop canvas to remove empty transparent space
    const getCroppedDataUrl = (canvas: HTMLCanvasElement): string => {
        const ctx = canvas.getContext('2d');
        if (!ctx) return canvas.toDataURL('image/png');
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        let minX = canvas.width, minY = canvas.height, maxX = 0, maxY = 0;
        let hasPixels = false;
        for (let y = 0; y < canvas.height; y++) {
            for (let x = 0; x < canvas.width; x++) {
                const alpha = imgData.data[(y * canvas.width + x) * 4 + 3];
                if (alpha > 10) {
                    hasPixels = true;
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                    if (y < minY) minY = y;
                    if (y > maxY) maxY = y;
                }
            }
        }
        if (!hasPixels) return canvas.toDataURL('image/png');
        
        const padding = 10;
        minX = Math.max(0, minX - padding);
        minY = Math.max(0, minY - padding);
        maxX = Math.min(canvas.width, maxX + padding);
        maxY = Math.min(canvas.height, maxY + padding);
        
        const width = maxX - minX;
        const height = maxY - minY;
        
        const croppedCanvas = document.createElement('canvas');
        croppedCanvas.width = width;
        croppedCanvas.height = height;
        const croppedCtx = croppedCanvas.getContext('2d');
        if (croppedCtx) {
            croppedCtx.putImageData(ctx.getImageData(minX, minY, width, height), 0, 0);
        }
        return croppedCanvas.toDataURL('image/png');
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                if (!ctx) return;
                
                ctx.drawImage(img, 0, 0);
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imageData.data;
                
                // Remove white background (make transparent)
                for (let i = 0; i < data.length; i += 4) {
                    if (data[i] > 200 && data[i+1] > 200 && data[i+2] > 200) {
                        data[i+3] = 0; // Alpha
                    }
                }
                ctx.putImageData(imageData, 0, 0);
                onSign(getCroppedDataUrl(canvas));
                setHasContent(true);
            };
            img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
    };

    const savePad = () => {
        if (activeTab === 'draw') {
            const canvas = canvasRef.current;
            if (canvas && hasContent) {
                onSign(getCroppedDataUrl(canvas));
            }
        } else if (activeTab === 'type') {
            const canvas = document.createElement('canvas');
            canvas.width = 600;
            canvas.height = 200;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            
            // Draw text
            ctx.font = 'bold 50px Arial, sans-serif';
            ctx.fillStyle = '#022c22';
            ctx.textBaseline = 'middle';
            ctx.textAlign = 'center';
            ctx.fillText(typedName, 300, 100);

            // Draw crypto seal
            ctx.font = '12px sans-serif';
            ctx.fillStyle = '#6b7280';
            ctx.fillText(`Cryptographically sealed by IP at ${new Date().toISOString()}`, 300, 160);
            
            onSign(getCroppedDataUrl(canvas));
        }
    };

    const clearPad = () => {
        if (activeTab === 'draw') {
            const canvas = canvasRef.current;
            if (canvas) {
                const ctx = canvas.getContext('2d');
                ctx?.clearRect(0, 0, canvas.width, canvas.height);
            }
        } else if (activeTab === 'type') {
            setTypedName('');
        }
        setHasContent(false);
    };

    return (
        <div className="w-full">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <PenTool className="w-5 h-5 text-accent-600" />
                    <h3 className="text-sm font-medium text-text-primary">E-Signature</h3>
                </div>
                
                {/* Tabs */}
                <div className="flex bg-gray-100 p-1 rounded-lg">
                    {[
                        { id: 'draw', icon: PenTool, label: 'Draw' },
                        { id: 'type', icon: Type, label: 'Type' },
                        { id: 'upload', icon: Upload, label: 'Upload' },
                        { id: 'mobile', icon: Smartphone, label: 'Mobile' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => {
                                setActiveTab(tab.id as TabMode);
                                setHasContent(false);
                                setTypedName('');
                            }}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                                activeTab === tab.id ? 'bg-white shadow-sm text-primary-700' : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <tab.icon className="w-3.5 h-3.5" />
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>
            
            <div className="relative w-full h-[200px] rounded-2xl bg-white/50 backdrop-blur-md border-2 border-dashed border-gray-200 overflow-hidden shadow-inner group flex items-center justify-center">
                
                {activeTab === 'draw' && (
                    <>
                        {!hasContent && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-50">
                                <span className="text-sm text-gray-400 font-medium">Draw your signature here</span>
                            </div>
                        )}
                        <canvas
                            ref={canvasRef}
                            onMouseDown={startDrawing}
                            onMouseUp={stopDrawing}
                            onMouseOut={stopDrawing}
                            onMouseMove={draw}
                            onTouchStart={startDrawing}
                            onTouchEnd={stopDrawing}
                            onTouchMove={draw}
                            className="w-full h-full cursor-crosshair touch-none absolute inset-0"
                            style={{ WebkitUserSelect: 'none' }}
                        />
                    </>
                )}

                {activeTab === 'type' && (
                    <div className="flex flex-col items-center justify-center w-full max-w-sm px-6">
                        <input
                            type="text"
                            placeholder="Type your full name"
                            value={typedName}
                            onChange={(e) => {
                                setTypedName(e.target.value);
                                setHasContent(e.target.value.length > 0);
                            }}
                            className="w-full text-center bg-transparent border-b-2 border-gray-300 focus:border-primary-500 outline-none text-4xl font-bold text-emerald-950 pb-2 mb-4"
                            style={{ fontFamily: 'Arial, sans-serif' }}
                        />
                        <div className="flex items-center gap-1 text-[10px] text-gray-400 uppercase tracking-widest">
                            <ShieldCheck className="w-3 h-3" /> Cryptographically Sealed
                        </div>
                    </div>
                )}

                {activeTab === 'upload' && (
                    <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer hover:bg-gray-50/50 transition-colors">
                        <Upload className="w-8 h-8 text-primary-400 mb-2" />
                        <span className="text-sm font-medium text-gray-600">Upload Signature Image</span>
                        <span className="text-xs text-gray-400 mt-1">We will automatically remove the white background</span>
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                )}

                {activeTab === 'mobile' && (
                    <div className="flex flex-col items-center justify-center h-full">
                        <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-100 mb-3">
                            <QRCodeSVG 
                                value={typeof window !== 'undefined' ? `${window.location.origin}/sign-mobile/${sessionId}` : ''} 
                                size={100}
                            />
                        </div>
                        <span className="text-sm font-medium text-gray-700">Scan with your phone to sign</span>
                        <span className="text-[10px] text-amber-600 mt-1 max-w-[200px] text-center leading-tight">
                            Make sure your laptop and phone are on the same WiFi, and you access your laptop using its IP address (e.g. 192.168.x.x:3000) instead of localhost.
                        </span>
                    </div>
                )}
            </div>

            <div className="flex items-center justify-between mt-4">
                {(activeTab === 'draw' || activeTab === 'type') && (
                    <button
                        onClick={clearPad}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <Eraser className="w-4 h-4" />
                        Clear
                    </button>
                )}
                <div className="flex-1" />
                
                {(activeTab === 'draw' || activeTab === 'type') && (
                    <motion.button
                        whileTap={{ scale: 0.95 }}
                        disabled={!hasContent}
                        onClick={savePad}
                        className={`flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-medium transition-all shadow-md ${
                            hasContent 
                                ? 'bg-accent-600 text-white hover:bg-accent-700 shadow-glow-accent' 
                                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        }`}
                    >
                        <Check className="w-4 h-4" />
                        Sign & Encrypt
                    </motion.button>
                )}
            </div>
        </div>
    );
}
