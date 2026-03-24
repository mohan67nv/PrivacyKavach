package com.kavach.app

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.widget.RemoteViews

class ComplianceWidget : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        // There may be multiple widgets active, so update all of them
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
    }

    override fun onEnabled(context: Context) {
        // Enter relevant functionality for when the first widget is created
    }

    override fun onDisabled(context: Context) {
        // Enter relevant functionality for when the last widget is disabled
    }
}

internal fun updateAppWidget(
    context: Context,
    appWidgetManager: AppWidgetManager,
    appWidgetId: IntArray? = null,
    singleWidgetId: Int = 0
) {
    // Construct the RemoteViews object
    val views = RemoteViews(context.packageName, R.layout.widget_compliance)

    // Retrieve the score from SharedPreferences. Flutter will write here using shared_preferences
    // The default name used by Flutter is FlutterSharedPreferences
    val prefs: SharedPreferences = context.getSharedPreferences("FlutterSharedPreferences", Context.MODE_PRIVATE)
    
    // Check if score exists. Prefix 'flutter.' is used by the plugin
    val score = prefs.getInt("flutter.compliance_score", -1)

    if (score == -1) {
        views.setTextViewText(R.id.tv_score, "--/100")
        views.setTextViewText(R.id.tv_status, "Open app to sync")
    } else {
        views.setTextViewText(R.id.tv_score, "$score/100")
        if (score >= 80) {
            views.setTextViewText(R.id.tv_status, "✅ Excellent")
            views.setTextColor(R.id.tv_score, android.graphics.Color.parseColor("#10B981")) // Green
        } else if (score >= 50) {
            views.setTextViewText(R.id.tv_status, "🟠 Needs Work")
            views.setTextColor(R.id.tv_score, android.graphics.Color.parseColor("#F59E0B")) // Orange
        } else {
            views.setTextViewText(R.id.tv_status, "🔴 Critical Risk")
            views.setTextColor(R.id.tv_score, android.graphics.Color.parseColor("#EF4444")) // Red
        }
    }

    // Launch the main app on click
    val intent = Intent(context, MainActivity::class.java)
    val pendingIntent = PendingIntent.getActivity(
        context,
        0,
        intent,
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )
    views.setOnClickPendingIntent(R.id.widget_root, pendingIntent)

    // Instruct the widget manager to update the widget
    if (appWidgetId != null) {
        appWidgetManager.updateAppWidget(appWidgetId, views)
    } else {
        appWidgetManager.updateAppWidget(singleWidgetId, views)
    }
}
