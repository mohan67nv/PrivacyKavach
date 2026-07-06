package com.kavach.app;

import android.content.ContentResolver;
import android.net.Uri;
import android.provider.MediaStore;
import android.view.WindowManager;

import androidx.annotation.NonNull;

import io.flutter.embedding.android.FlutterActivity;
import io.flutter.embedding.engine.FlutterEngine;
import io.flutter.plugin.common.MethodChannel;

public class MainActivity extends FlutterActivity {
    private static final String CHANNEL_MEDIA_STORE = "com.kavach.app/mediastore";
    private static final String CHANNEL_SECURITY = "com.kavach.app/security";
    private static final String CHANNEL_NUDGE = "com.kavach.app/nudge";

    @Override
    public void configureFlutterEngine(@NonNull FlutterEngine flutterEngine) {
        super.configureFlutterEngine(flutterEngine);

        // MediaStore Helper Channel
        new MethodChannel(flutterEngine.getDartExecutor().getBinaryMessenger(), CHANNEL_MEDIA_STORE)
            .setMethodCallHandler(
                (call, result) -> {
                    if (call.method.equals("removeFromMediaStore")) {
                        String filePath = call.argument("filePath");
                        boolean deleted = removeFromMediaStore(filePath);
                        result.success(deleted);
                    } else {
                        result.notImplemented();
                    }
                }
            );

        // Security Channel (FLAG_SECURE)
        new MethodChannel(flutterEngine.getDartExecutor().getBinaryMessenger(), CHANNEL_SECURITY)
            .setMethodCallHandler(
                (call, result) -> {
                    if (call.method.equals("setSecureFlag")) {
                        boolean secure = call.argument("secure");
                        setSecureFlag(secure);
                        result.success(null);
                    } else {
                        result.notImplemented();
                    }
                }
            );

        // Nudge Channel (Get startup route)
        new MethodChannel(flutterEngine.getDartExecutor().getBinaryMessenger(), CHANNEL_NUDGE)
            .setMethodCallHandler(
                (call, result) -> {
                    if (call.method.equals("getInitialRoute")) {
                        String route = null;
                        if (getIntent() != null && getIntent().hasExtra("route")) {
                            route = getIntent().getStringExtra("route");
                            // Consume the route so it's not read again
                            getIntent().removeExtra("route");
                        }
                        result.success(route);
                    } else {
                        result.notImplemented();
                    }
                }
            );
    }

    private boolean removeFromMediaStore(String filePath) {
        if (filePath == null) return false;
        try {
            ContentResolver contentResolver = getContentResolver();
            Uri uri = MediaStore.Images.Media.EXTERNAL_CONTENT_URI;
            int deleted = contentResolver.delete(uri,
                MediaStore.Images.Media.DATA + " = ?",
                new String[]{filePath});
            return deleted > 0;
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }

    private void setSecureFlag(boolean secure) {
        if (secure) {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        } else {
            getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
        }
    }
}
