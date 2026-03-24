package com.kavach.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

public class KavachNotificationListener extends NotificationListenerService {

    private static final String CHANNEL_ID = "kavach_nudge_channel";
    private static final int NUDGE_NOTIFICATION_ID = 101;

    @Override
    public void onCreate() {
        super.onCreate();
        createNotificationChannel();
    }

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        String packageName = sbn.getPackageName();
        
        // Listen for WhatsApp or WhatsApp Business notifications
        if ("com.whatsapp".equals(packageName) || "com.whatsapp.w4b".equals(packageName)) {
            Notification notification = sbn.getNotification();
            if (notification.tickerText != null) {
                String text = notification.tickerText.toString().toLowerCase();
                // Basic heuristic for document download/received
                if (text.contains("photo") || text.contains("document") || text.contains("image") || text.contains("file")) {
                    sendNudgeNotification();
                }
            } else if (notification.extras != null) {
                CharSequence text = notification.extras.getCharSequence(Notification.EXTRA_TEXT);
                if (text != null) {
                    String str = text.toString().toLowerCase();
                    if (str.contains("photo") || str.contains("document") || str.contains("file")) {
                        sendNudgeNotification();
                    }
                }
            }
        }
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            CharSequence name = "Smart Nudge";
            String description = "Notifies you to scan newly downloaded sensitive files";
            int importance = NotificationManager.IMPORTANCE_HIGH;
            NotificationChannel channel = new NotificationChannel(CHANNEL_ID, name, importance);
            channel.setDescription(description);

            NotificationManager notificationManager = getSystemService(NotificationManager.class);
            if (notificationManager != null) {
                notificationManager.createNotificationChannel(channel);
            }
        }
    }

    private void sendNudgeNotification() {
        // Intent to launch the app directly to Guided Discovery or Scanner
        Intent intent = new Intent(this, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        // We add an extra to let Dart know we want to open the scanner
        intent.putExtra("route", "/scanner/guided");

        int pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            pendingFlags |= PendingIntent.FLAG_IMMUTABLE;
        }

        PendingIntent pendingIntent = PendingIntent.getActivity(this, 0, intent, pendingFlags);

        Notification.Builder builder;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            builder = new Notification.Builder(this, CHANNEL_ID);
        } else {
            builder = new Notification.Builder(this);
        }

        builder.setSmallIcon(android.R.drawable.ic_dialog_alert) // Placeholder icon
                .setContentTitle("🛡️ Kavach Security Nudge")
                .setContentText("A new file was saved. Tap to scan for sensitive data.")
                .setPriority(Notification.PRIORITY_HIGH)
                .setContentIntent(pendingIntent)
                .setAutoCancel(true);

        NotificationManager notificationManager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (notificationManager != null) {
            notificationManager.notify(NUDGE_NOTIFICATION_ID, builder.build());
        }
    }

    @Override
    public void onNotificationRemoved(StatusBarNotification sbn) {
        // Handle if needed
    }
}
