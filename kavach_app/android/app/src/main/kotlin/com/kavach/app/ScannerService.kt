package com.kavach.app

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.IBinder
import android.util.Log
import androidx.core.app.NotificationCompat
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.EventChannel
import io.flutter.plugin.common.MethodChannel

/**
 * Foreground Service for Background Scanning
 * 
 * This service keeps the scanner running even when the app is in background.
 * It survives Android Doze mode and battery optimization.
 */
class ScannerService : Service(), NativeBridge.ScannerCallback {
    
    companion object {
        private const val TAG = "ScannerService"
        private const val CHANNEL_ID = "kavach_scanner_channel"
        private const val NOTIFICATION_ID = 1001
        
        const val ACTION_START = "com.kavach.app.ACTION_START_SCANNER"
        const val ACTION_STOP = "com.kavach.app.ACTION_STOP_SCANNER"
        
        const val EXTRA_TENANT_ID = "tenant_id"
        const val EXTRA_INDUSTRY = "industry"
        const val EXTRA_THRESHOLD = "threshold"
        
        private var instance: ScannerService? = null
        
        fun isRunning(): Boolean = instance?.isRunning ?: false
        
        fun getStats(): IntArray = instance?.nativeBridge?.getStats() ?: intArrayOf(0, 0)
    }
    
    private var nativeBridge: NativeBridge? = null
    private var isRunning = false
    private var eventSink: EventChannel.EventSink? = null
    
    override fun onCreate() {
        super.onCreate()
        instance = this
        createNotificationChannel()
        Log.i(TAG, "ScannerService created")
    }
    
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START -> {
                val tenantId = intent.getStringExtra(EXTRA_TENANT_ID) ?: ""
                val industry = intent.getStringExtra(EXTRA_INDUSTRY) ?: "other"
                val threshold = intent.getFloatExtra(EXTRA_THRESHOLD, 0.8f)
                startScanning(tenantId, industry, threshold)
            }
            ACTION_STOP -> {
                stopScanning()
                stopSelf()
            }
        }
        return START_STICKY
    }
    
    override fun onBind(intent: Intent?): IBinder? = null
    
    override fun onDestroy() {
        stopScanning()
        instance = null
        super.onDestroy()
        Log.i(TAG, "ScannerService destroyed")
    }
    
    private fun startScanning(tenantId: String, industry: String, threshold: Float) {
        if (isRunning) {
            Log.w(TAG, "Scanner already running")
            return
        }
        
        // Show foreground notification
        startForeground(NOTIFICATION_ID, createNotification())
        
        // Initialize native bridge
        nativeBridge = NativeBridge().apply {
            setCallback(this@ScannerService)
            initialize(tenantId, industry, threshold)
            if (startWatching(this)) {
                isRunning = true
                Log.i(TAG, "Scanner started for tenant: $tenantId")
            } else {
                Log.e(TAG, "Failed to start scanner")
            }
        }
    }
    
    private fun stopScanning() {
        nativeBridge?.apply {
            stopWatching()
            destroy()
        }
        nativeBridge = null
        isRunning = false
        Log.i(TAG, "Scanner stopped")
    }
    
    override fun onFileDetected(jsonData: String) {
        Log.d(TAG, "File detected: $jsonData")
        // Send to Flutter via EventChannel
        eventSink?.success(jsonData)
    }
    
    fun setEventSink(sink: EventChannel.EventSink?) {
        eventSink = sink
    }
    
    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Kavach Scanner",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Keeps Kavach scanning for sensitive documents"
                setShowBadge(false)
            }
            
            val notificationManager = getSystemService(NotificationManager::class.java)
            notificationManager.createNotificationChannel(channel)
        }
    }
    
    private fun createNotification(): Notification {
        val pendingIntent = PendingIntent.getActivity(
            this,
            0,
            packageManager.getLaunchIntentForPackage(packageName),
            PendingIntent.FLAG_IMMUTABLE
        )
        
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("Kavach Protection Active")
            .setContentText("Monitoring for sensitive documents")
            .setSmallIcon(android.R.drawable.ic_lock_lock)
            .setOngoing(true)
            .setContentIntent(pendingIntent)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .build()
    }
}
