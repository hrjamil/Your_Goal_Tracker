package io.github.hrjamil.yourgoaltracker

import android.Manifest
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.view.WindowInsetsControllerCompat
import com.getcapacitor.JSObject
import com.getcapacitor.PermissionState
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission
import com.getcapacitor.annotation.PermissionCallback

@CapacitorPlugin(
    name = "WidgetBridge",
    permissions = [
        Permission(
            strings = [Manifest.permission.POST_NOTIFICATIONS],
            alias = "notifications"
        )
    ]
)
class WidgetBridgePlugin : Plugin() {

    @PluginMethod
    fun syncWidgetData(call: PluginCall) {
        val payload = call.getString("payload")
        if (payload != null) {
            RoutineWidgetData.saveStateJson(context, payload)
            RoutineWidgetProvider.updateAllWidgets(context)
        }

        val theme = call.getString("theme") ?: "light"
        activity?.runOnUiThread {
            val window = activity?.window ?: return@runOnUiThread
            val isLight = theme != "dark"
            val controller = WindowInsetsControllerCompat(window, window.decorView)
            controller.isAppearanceLightStatusBars = isLight
            controller.isAppearanceLightNavigationBars = isLight
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                window.isNavigationBarContrastEnforced = false
                window.isStatusBarContrastEnforced = false
            }
            window.statusBarColor = Color.TRANSPARENT
            window.navigationBarColor = Color.TRANSPARENT
        }

        call.resolve()
    }

    @PluginMethod
    fun getLaunchSection(call: PluginCall) {
        val ret = JSObject()
        val act = activity as? MainActivity
        val section = act?.consumePendingSection() ?: ""
        ret.put("section", section)
        call.resolve(ret)
    }

    @PluginMethod
    fun getNotificationPermission(call: PluginCall) {
        val ret = JSObject()
        val status = when {
            NotificationHelper.hasPermission(context) -> "granted"
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
                getPermissionState("notifications") == PermissionState.DENIED -> "denied"
            else -> "default"
        }
        ret.put("status", status)
        ret.put("exactAlarmAllowed", NotificationHelper.canScheduleExactAlarms(context))
        ret.put("batteryOptimizationIgnored", NotificationHelper.isBatteryOptimizationIgnored(context))
        call.resolve(ret)
    }

    @PluginMethod
    fun requestNotificationPermission(call: PluginCall) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            val ret = JSObject()
            ret.put("status", if (NotificationHelper.hasPermission(context)) "granted" else "denied")
            call.resolve(ret)
            return
        }
        if (getPermissionState("notifications") == PermissionState.GRANTED) {
            val ret = JSObject()
            ret.put("status", "granted")
            call.resolve(ret)
            return
        }
        requestPermissionForAlias("notifications", call, "notificationsPermCallback")
    }

    @PermissionCallback
    private fun notificationsPermCallback(call: PluginCall) {
        val ret = JSObject()
        val granted = getPermissionState("notifications") == PermissionState.GRANTED &&
            NotificationHelper.hasPermission(context)
        ret.put("status", if (granted) "granted" else "denied")
        call.resolve(ret)
    }

    @PluginMethod
    fun openExactAlarmSettings(call: PluginCall) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            try {
                val intent = Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM).apply {
                    data = Uri.parse("package:${context.packageName}")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(intent)
            } catch (_: Exception) {}
        }
        call.resolve()
    }

    @PluginMethod
    fun requestIgnoreBatteryOptimizations(call: PluginCall) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            try {
                val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
                    data = Uri.parse("package:${context.packageName}")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(intent)
            } catch (_: Exception) {
                try {
                    val fallback = Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS).apply {
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    context.startActivity(fallback)
                } catch (_: Exception) {}
            }
        }
        call.resolve()
    }

    @PluginMethod
    fun getFiredNotifTags(call: PluginCall) {
        val ret = JSObject()
        ret.put("tagsJson", NotificationHelper.getFiredTagsJson(context))
        call.resolve(ret)
    }

    @PluginMethod
    fun showNativeNotification(call: PluginCall) {
        val title = call.getString("title") ?: "Your Goal Tracker"
        val body = call.getString("body") ?: ""
        val tag = call.getString("tag") ?: ("ygt-" + System.currentTimeMillis())
        val sound = call.getBoolean("sound") ?: true
        val vibrate = call.getBoolean("vibrate") ?: true

        NotificationHelper.markTagFired(context, tag)
        NotificationHelper.showNotification(context, title, body, tag, sound, vibrate)
        call.resolve()
    }

    @PluginMethod
    fun scheduleNativeTimerNotification(call: PluginCall) {
        val targetTs = call.getDouble("targetTimestamp")?.toLong() ?: 0L
        val title = call.getString("title") ?: "Focus Timer Complete!"
        val body = call.getString("body") ?: ""
        val sound = call.getBoolean("sound") ?: true
        val vibrate = call.getBoolean("vibrate") ?: true
        if (targetTs > System.currentTimeMillis()) {
            NotificationHelper.scheduleTimer(context, targetTs, title, body, sound, vibrate)
        }
        call.resolve()
    }

    @PluginMethod
    fun cancelNativeTimerNotification(call: PluginCall) {
        NotificationHelper.cancelTimer(context)
        call.resolve()
    }

    @PluginMethod
    fun scheduleDailyReminders(call: PluginCall) {
        val configJson = call.getString("config")
        NotificationHelper.saveAndScheduleDailyReminders(context, configJson)
        call.resolve()
    }
}
