package io.github.hrjamil.yourgoaltracker

import android.Manifest
import android.graphics.Color
import android.os.Build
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
    fun showNativeNotification(call: PluginCall) {
        val title = call.getString("title") ?: "Your Goal Tracker"
        val body = call.getString("body") ?: ""
        val tag = call.getString("tag") ?: ("ygt-" + System.currentTimeMillis())
        val sound = call.getBoolean("sound") ?: true
        val vibrate = call.getBoolean("vibrate") ?: true

        if (tag.startsWith("timer-")) {
            NotificationHelper.markTimerTagFired(context, tag)
        }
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
