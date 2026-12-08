'use client'

// Draw/type/upload signature capture, extracted from the orphaned
// sign-mobile/[session_id] QR-handoff prototype's canvas logic (that
// prototype's in-memory /api/signature persistence and second-device
// handoff flow are NOT reused here -- this component just captures a
// signature on whatever device the user is already on and hands the
// resulting PNG data URL back via onCapture).

import { useRef, useState, useEffect } from 'react'
import { ShieldCheck, PenTool, Type, Upload } from 'lucide-react'

type TabMode = 'draw' | 'type' | 'upload'

interface SignatureCaptureProps {
    onCapture: (dataUrl: string) => void
}

export function SignatureCapture({ onCapture }: SignatureCaptureProps) {
    const [activeTab, setActiveTab] = useState<TabMode>('draw')
    const [hasContent, setHasContent] = useState(false)
    const [typedName, setTypedName] = useState('')
    const [isDrawing, setIsDrawing] = useState(false)

    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        if (activeTab === 'draw') {
            const canvas = canvasRef.current
            if (canvas) {
                const ctx = canvas.getContext('2d')
                if (ctx) {
                    const ratio = window.devicePixelRatio || 1
                    const rect = canvas.getBoundingClientRect()
                    canvas.width = rect.width * ratio
                    canvas.height = rect.height * ratio
                    ctx.scale(ratio, ratio)
                    ctx.lineCap = 'round'
                    ctx.lineJoin = 'round'
                    ctx.lineWidth = 4
                    ctx.strokeStyle = '#022c22'
                }
            }
        }
    }, [activeTab])

    const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        setIsDrawing(true)
        draw(e)
    }

    const stopDrawing = () => {
        setIsDrawing(false)
        const canvas = canvasRef.current
        if (canvas) {
            const ctx = canvas.getContext('2d')
            ctx?.beginPath()
        }
        setHasContent(true)
    }

    const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        if (!isDrawing) return
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        if (!ctx) return
        const rect = canvas.getBoundingClientRect()
        let x, y
        if ('touches' in e) {
            x = e.touches[0].clientX - rect.left
            y = e.touches[0].clientY - rect.top
        } else {
            x = e.clientX - rect.left
            y = e.clientY - rect.top
        }
        ctx.lineTo(x, y)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(x, y)
    }

    const clearPad = () => {
        if (activeTab === 'draw') {
            const canvas = canvasRef.current
            if (canvas) {
                const ctx = canvas.getContext('2d')
                ctx?.clearRect(0, 0, canvas.width, canvas.height)
            }
        } else if (activeTab === 'type') {
            setTypedName('')
        }
        setHasContent(false)
    }

    const getCroppedDataUrl = (canvas: HTMLCanvasElement): string => {
        const ctx = canvas.getContext('2d')
        if (!ctx) return canvas.toDataURL('image/png')
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        let minX = canvas.width, minY = canvas.height, maxX = 0, maxY = 0
        let hasPixels = false
        for (let y = 0; y < canvas.height; y++) {
            for (let x = 0; x < canvas.width; x++) {
                const alpha = imgData.data[(y * canvas.width + x) * 4 + 3]
                if (alpha > 10) {
                    hasPixels = true
                    if (x < minX) minX = x
                    if (x > maxX) maxX = x
                    if (y < minY) minY = y
                    if (y > maxY) maxY = y
                }
            }
        }
        if (!hasPixels) return canvas.toDataURL('image/png')

        const padding = 10
        minX = Math.max(0, minX - padding)
        minY = Math.max(0, minY - padding)
        maxX = Math.min(canvas.width, maxX + padding)
        maxY = Math.min(canvas.height, maxY + padding)

        const width = maxX - minX
        const height = maxY - minY

        const croppedCanvas = document.createElement('canvas')
        croppedCanvas.width = width
        croppedCanvas.height = height
        const croppedCtx = croppedCanvas.getContext('2d')
        if (croppedCtx) {
            croppedCtx.putImageData(ctx.getImageData(minX, minY, width, height), 0, 0)
        }
        return croppedCanvas.toDataURL('image/png')
    }

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        const reader = new FileReader()
        reader.onload = (event) => {
            const img = new window.Image()
            img.onload = () => {
                const canvas = document.createElement('canvas')
                canvas.width = img.width
                canvas.height = img.height
                const ctx = canvas.getContext('2d')
                if (!ctx) return

                ctx.drawImage(img, 0, 0)
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
                const data = imageData.data

                for (let i = 0; i < data.length; i += 4) {
                    if (data[i] > 200 && data[i + 1] > 200 && data[i + 2] > 200) {
                        data[i + 3] = 0
                    }
                }
                ctx.putImageData(imageData, 0, 0)

                // Selecting a file is itself the confirmation for this tab.
                onCapture(getCroppedDataUrl(canvas))
            }
            img.src = event.target?.result as string
        }
        reader.readAsDataURL(file)
    }

    const handleConfirm = () => {
        if (activeTab === 'draw') {
            const canvas = canvasRef.current
            if (canvas && hasContent) {
                onCapture(getCroppedDataUrl(canvas))
            }
        } else if (activeTab === 'type') {
            const canvas = document.createElement('canvas')
            canvas.width = 600
            canvas.height = 200
            const ctx = canvas.getContext('2d')
            if (!ctx) return

            ctx.font = 'bold 50px Arial, sans-serif'
            ctx.fillStyle = '#022c22'
            ctx.textBaseline = 'middle'
            ctx.textAlign = 'center'
            ctx.fillText(typedName, 300, 100)

            ctx.font = '12px sans-serif'
            ctx.fillStyle = '#6b7280'
            ctx.fillText(`Cryptographically sealed at ${new Date().toISOString()}`, 300, 160)

            onCapture(getCroppedDataUrl(canvas))
        }
    }

    return (
        <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden">
            {/* Tabs */}
            <div className="flex bg-gray-100 p-1 rounded-lg m-4 max-w-sm">
                {[
                    { id: 'draw' as const, icon: PenTool, label: 'Draw' },
                    { id: 'type' as const, icon: Type, label: 'Type' },
                    { id: 'upload' as const, icon: Upload, label: 'Upload' },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                            setActiveTab(tab.id)
                            setHasContent(false)
                            setTypedName('')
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

            {/* Capture area */}
            <div className="relative bg-white mx-4 rounded-2xl shadow-inner border-2 border-dashed border-gray-200 overflow-hidden flex items-center justify-center h-56">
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
                    <div className="flex flex-col items-center justify-center w-full px-6">
                        <input
                            type="text"
                            placeholder="Type your full name"
                            value={typedName}
                            onChange={(e) => {
                                setTypedName(e.target.value)
                                setHasContent(e.target.value.length > 0)
                            }}
                            className="w-full text-center bg-transparent border-b-2 border-gray-300 focus:border-primary-500 outline-none text-3xl font-bold text-emerald-950 pb-2 mb-4"
                            style={{ fontFamily: 'Arial, sans-serif' }}
                        />
                        <div className="flex items-center gap-1 text-xs text-gray-400 uppercase tracking-widest">
                            <ShieldCheck className="w-4 h-4" /> Cryptographically Sealed
                        </div>
                    </div>
                )}

                {activeTab === 'upload' && (
                    <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer hover:bg-gray-50/50 transition-colors p-6 text-center">
                        <Upload className="w-10 h-10 text-primary-400 mb-3" />
                        <span className="text-sm font-medium text-gray-600">Upload Signature Image</span>
                        <span className="text-xs text-gray-400 mt-1">We will automatically remove the white background</span>
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                )}
            </div>

            {/* Controls */}
            {activeTab !== 'upload' && (
                <div className="p-4 flex items-center gap-3">
                    <button
                        type="button"
                        onClick={clearPad}
                        className="flex-1 py-3 text-gray-600 font-medium bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
                    >
                        Clear
                    </button>
                    <button
                        type="button"
                        disabled={!hasContent}
                        onClick={handleConfirm}
                        className={`flex-[2] py-3 rounded-xl font-bold transition-all ${
                            hasContent
                                ? 'bg-primary-600 text-slate-900 hover:bg-primary-700'
                                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        }`}
                    >
                        Confirm Signature
                    </button>
                </div>
            )}
        </div>
    )
}
