package com.kavach.app

import android.util.Log

/**
 * Native Bridge to C++ Scanner
 * 
 * This class provides the JNI interface to the native C++ scanner.
 */
class NativeBridge {
    companion object {
        private const val TAG = "NativeBridge"
        
        init {
            try {
                System.loadLibrary("kavach_native")
                Log.i(TAG, "Native library loaded successfully")
            } catch (e: UnsatisfiedLinkError) {
                Log.e(TAG, "Failed to load native library: ${e.message}")
            }
        }
    }
    
    /**
     * Callback interface for file detection events
     */
    interface ScannerCallback {
        fun onFileDetected(jsonData: String)
    }
    
    private var callback: ScannerCallback? = null
    
    /**
     * Set the callback for detection events
     */
    fun setCallback(callback: ScannerCallback) {
        this.callback = callback
    }
    
    /**
     * Called from native code when a file is detected
     */
    @Suppress("unused")
    fun onFileDetected(jsonData: String) {
        Log.d(TAG, "File detected: $jsonData")
        callback?.onFileDetected(jsonData)
    }
    
    // Native methods
    external fun initialize(tenantId: String, industry: String, threshold: Float)
    external fun startWatching(callback: NativeBridge): Boolean
    external fun stopWatching()
    external fun setGalleryScanEnabled(enabled: Boolean)
    external fun getStats(): IntArray
    external fun isRunning(): Boolean
    external fun destroy()
}
