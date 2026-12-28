package io.github.hrjamil.yourgoaltracker

import android.graphics.Color
import android.os.Build
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

@CapacitorPlugin(name = "WidgetBridge")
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
}
