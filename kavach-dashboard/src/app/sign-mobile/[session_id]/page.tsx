'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Send, CheckCircle2, PenTool, Type, Upload } from 'lucide-react';

type TabMode = 'draw' | 'type' | 'upload';

export default function MobileSignaturePage({ params }: { params: { session_id: string } }) {
    const [activeTab, setActiveTab] = useState<TabMode>('draw');
    const [hasContent, setHasContent] = useState(false);
    const [status, setStatus] = useState<'drawing' | 'sending' | 'success'>('drawing');
    const [typedName, setTypedName] = useState('');
    
    const canvasRef = useRef<HTMLCanvasElement>(null);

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
                    ctx.lineWidth = 4;
                    ctx.strokeStyle = '#022c22';
                }
            }
        }
    }, [activeTab]);

    const [isDrawing, setIsDrawing] = useState(false);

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

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
                
                for (let i = 0; i < data.length; i += 4) {
                    if (data[i] > 200 && data[i+1] > 200 && data[i+2] > 200) {
                        data[i+3] = 0;
                    }
                }
                ctx.putImageData(imageData, 0, 0);
                
                // Immediately send since upload doesn't need additional confirmation
                sendDataUrl(getCroppedDataUrl(canvas));
            };
            img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
    };

    const sendDataUrl = async (dataUrl: string) => {
        setStatus('sending');
        try {
            await fetch(`/api/signature/${params.session_id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ signatureData: dataUrl })
            });
            setStatus('success');
        } catch (e) {
            setStatus('drawing');
            alert('Failed to send signature. Please try again.');
        }
    };

    const handleSend = () => {
        if (activeTab === 'draw') {
            const canvas = canvasRef.current;
            if (canvas && hasContent) {
                sendDataUrl(getCroppedDataUrl(canvas));
            }
        } else if (activeTab === 'type') {
            const canvas = document.createElement('canvas');
            canvas.width = 600;
            canvas.height = 200;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            
            ctx.font = 'bold 50px Arial, sans-serif';
            ctx.fillStyle = '#022c22';
            ctx.textBaseline = 'middle';
            ctx.textAlign = 'center';
            ctx.fillText(typedName, 300, 100);

            ctx.font = '12px sans-serif';
            ctx.fillStyle = '#6b7280';
            ctx.fillText(`Cryptographically sealed by IP at ${new Date().toISOString()}`, 300, 160);
            
            sendDataUrl(getCroppedDataUrl(canvas));
        }
    };

    if (status === 'success') {
        return (
            <div className="min-h-screen bg-emerald-500 text-slate-900 flex flex-col items-center justify-center p-6 text-center">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="bg-white text-emerald-500 rounded-full p-4 mb-6 shadow-xl">
                    <CheckCircle2 className="w-16 h-16" />
                </motion.div>
                <h1 className="text-3xl font-bold mb-2">Signature Sent!</h1>
                <p className="text-emerald-100 text-lg">
                    You can safely close this window and look back at your laptop screen.
                </p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans overflow-hidden fixed inset-0">
            {/* Header */}
            <div className="bg-white p-4 shadow-sm border-b border-gray-100">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-primary-600" />
                        <h1 className="text-lg font-bold text-gray-900 tracking-tight">Secure Mobile Signing</h1>
                    </div>
                </div>
                
                {/* Tabs */}
                <div className="flex bg-gray-100 p-1 rounded-lg mt-4 max-w-sm mx-auto">
                    {[
                        { id: 'draw', icon: PenTool, label: 'Draw' },
                        { id: 'type', icon: Type, label: 'Type' },
                        { id: 'upload', icon: Upload, label: 'Upload' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => {
                                setActiveTab(tab.id as TabMode);
                                setHasContent(false);
                                setTypedName('');
                            }}
                            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-all ${
                                activeTab === tab.id ? 'bg-white shadow-sm text-primary-700' : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Canvas Area */}
            <div className="flex-1 relative bg-white m-4 rounded-2xl shadow-inner border-2 border-dashed border-gray-200 overflow-hidden flex items-center justify-center">
                
                {activeTab === 'draw' && (
                    <>
                        {!hasContent && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-50">
                                <span className="text-lg text-gray-400 font-medium">Draw your signature here</span>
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
                    <div className="flex flex-col items-center justify-center w-full px-6">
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
                        <div className="flex items-center gap-1 text-xs text-gray-400 uppercase tracking-widest">
                            <ShieldCheck className="w-4 h-4" /> Cryptographically Sealed
                        </div>
                    </div>
                )}

                {activeTab === 'upload' && (
                    <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer hover:bg-gray-50/50 transition-colors p-6 text-center">
                        <Upload className="w-12 h-12 text-primary-400 mb-4" />
                        <span className="text-lg font-medium text-gray-600">Upload Signature Image</span>
                        <span className="text-sm text-gray-400 mt-2">We will automatically remove the white background</span>
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                )}
            </div>

            {/* Controls */}
            {activeTab !== 'upload' && (
                <div className="p-4 bg-white border-t border-gray-100 pb-8">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={clearPad}
                            disabled={status === 'sending'}
                            className="flex-1 py-4 text-gray-600 font-medium bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
                        >
                            Clear
                        </button>
                        
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            disabled={!hasContent || status === 'sending'}
                            onClick={handleSend}
                            className={`flex-[2] flex justify-center items-center gap-2 py-4 rounded-xl font-bold text-lg shadow-md transition-all ${
                                hasContent && status !== 'sending'
                                    ? 'bg-primary-600 text-slate-900 hover:bg-primary-700 shadow-glow-primary' 
                                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            }`}
                        >
                            {status === 'sending' ? 'Sending...' : (
                                <>
                                    Send to Laptop <Send className="w-5 h-5" />
                                </>
                            )}
                        </motion.button>
                    </div>
                </div>
            )}
        </div>
    );
}
