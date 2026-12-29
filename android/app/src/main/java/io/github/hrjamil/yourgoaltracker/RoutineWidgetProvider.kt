package io.github.hrjamil.yourgoaltracker

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.os.Bundle
import android.view.View
import android.widget.RemoteViews
import kotlin.math.roundToInt

class RoutineWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        val snapshot = RoutineWidgetData.loadSnapshot(context)
        for (appWidgetId in appWidgetIds) {
            val options = appWidgetManager.getAppWidgetOptions(appWidgetId)
            updateSingleWidget(context, appWidgetManager, appWidgetId, options, snapshot)
        }
        RoutineWidgetScheduler.scheduleNextTick(context, snapshot.nextBoundaryMillis)
    }

    override fun onAppWidgetOptionsChanged(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int,
        newOptions: Bundle
    ) {
        val snapshot = RoutineWidgetData.loadSnapshot(context)
        updateSingleWidget(context, appWidgetManager, appWidgetId, newOptions, snapshot)
    }

    override fun onEnabled(context: Context) {
        super.onEnabled(context)
        updateAllWidgets(context)
    }

    override fun onDisabled(context: Context) {
        super.onDisabled(context)
        RoutineWidgetScheduler.cancelAll(context)
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == ACTION_WIDGET_TICK || intent.action == AppWidgetManager.ACTION_APPWIDGET_UPDATE) {
            updateAllWidgets(context)
        }
    }

    companion object {
        const val ACTION_WIDGET_TICK = "io.github.hrjamil.yourgoaltracker.ACTION_WIDGET_TICK"
        const val EXTRA_SECTION = "widget_section"

        fun updateAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, RoutineWidgetProvider::class.java)
            val ids = manager.getAppWidgetIds(component)
            if (ids.isEmpty()) return

            val snapshot = RoutineWidgetData.loadSnapshot(context)
            for (id in ids) {
                val options = manager.getAppWidgetOptions(id)
                updateSingleWidget(context, manager, id, options, snapshot)
            }
            RoutineWidgetScheduler.scheduleNextTick(context, snapshot.nextBoundaryMillis)
        }

        private fun createLaunchIntent(context: Context, section: String, reqCode: Int): PendingIntent {
            val intent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
                putExtra(EXTRA_SECTION, section)
            }
            return PendingIntent.getActivity(
                context,
                reqCode,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
        }

        private fun resolvePresetColor(style: WidgetStyle): Int {
            val hex = when (style.preset) {
                "navy" -> "#0F172A"
                "glass" -> "#FFFFFF"
                "frosted" -> "#1E293B"
                "black" -> "#000000"
                "cream" -> "#FDF8E8"
                else -> style.colorHex
            }
            return try {
                Color.parseColor(hex)
            } catch (_: Exception) {
                Color.parseColor("#0F172A")
            }
        }

        private fun isLightForegroundNeeded(rgbColor: Int, style: WidgetStyle): Boolean {
            if (style.preset == "cream") return true
            if (style.preset == "navy" || style.preset == "black" || style.preset == "frosted") return false
            if (style.preset == "glass") return style.opacityPct >= 55
            if (style.opacityPct < 35) return false
            val r = Color.red(rgbColor) / 255.0
            val g = Color.green(rgbColor) / 255.0
            val b = Color.blue(rgbColor) / 255.0
            val lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
            return lum > 0.55
        }

        private fun createRoundedBgBitmap(context: Context, rgbColor: Int, opacityPct: Int, isLarge: Boolean): Bitmap {
            val density = context.resources.displayMetrics.density
            val width = 480
            val height = if (isLarge) 320 else 140
            val radiusPx = 22f * density * (width / (320f * density))

            val bmp = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bmp)
            val alpha = ((opacityPct.coerceIn(0, 100) / 100f) * 255f).roundToInt().coerceIn(0, 255)
            val fillColor = Color.argb(alpha, Color.red(rgbColor), Color.green(rgbColor), Color.blue(rgbColor))

            val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.FILL
                color = fillColor
            }
            canvas.drawRoundRect(RectF(0f, 0f, width.toFloat(), height.toFloat()), radiusPx, radiusPx, paint)
            return bmp
        }

        private fun updateSingleWidget(
            context: Context,
            manager: AppWidgetManager,
            appWidgetId: Int,
            options: Bundle,
            s: WidgetSnapshot
        ) {
            val minHeightDp = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 120)
            val useLarge = minHeightDp >= 115

            val views = if (useLarge) {
                buildLargeViews(context, s)
            } else {
                buildCompactViews(context, s)
            }

            manager.updateAppWidget(appWidgetId, views)
        }

        private fun buildCompactViews(context: Context, s: WidgetSnapshot): RemoteViews {
            val views = RemoteViews(context.packageName, R.layout.widget_routine_compact)
            val active = s.activeTask

            val rgb = resolvePresetColor(s.widgetStyle)
            val bgBmp = createRoundedBgBitmap(context, rgb, s.widgetStyle.opacityPct, false)
            views.setImageViewBitmap(R.id.widget_bg_image, bgBmp)

            val useDarkText = isLightForegroundNeeded(rgb, s.widgetStyle)
            val primaryText = if (useDarkText) 0xFF0F172A.toInt() else 0xFFF8FAFC.toInt()
            val mutedText = if (useDarkText) 0xFF475569.toInt() else 0xFFCBD5E1.toInt()
            val accentText = if (useDarkText) 0xFF4F46E5.toInt() else 0xFF818CF8.toInt()
            val okText = if (useDarkText) 0xFF059669.toInt() else 0xFF34D399.toInt()
            val borderRes = if (useDarkText) R.drawable.widget_border_light else R.drawable.widget_border_dark

            views.setImageViewResource(R.id.widget_border_overlay, borderRes)
            views.setTextColor(R.id.widget_task_title, primaryText)
            views.setTextColor(R.id.widget_task_meta, mutedText)
            views.setTextColor(R.id.widget_pct_badge, okText)
            views.setTextColor(R.id.widget_goal_compact, accentText)

            views.setTextViewText(R.id.widget_task_title, active?.title ?: "No Active Task")
            views.setTextViewText(
                R.id.widget_task_meta,
                if (active != null) "${s.timeRangeLabel} · ${s.remainingLabel}" else s.timeRangeLabel
            )
            views.setTextViewText(R.id.widget_pct_badge, "${s.completionPct}%")
            views.setTextViewText(R.id.widget_goal_compact, s.goalCompactLabel)

            views.setOnClickPendingIntent(R.id.widget_root_compact, createLaunchIntent(context, "routine", 101))
            views.setOnClickPendingIntent(R.id.widget_right_stats, createLaunchIntent(context, "goal", 102))
            return views
        }

        private fun buildLargeViews(context: Context, s: WidgetSnapshot): RemoteViews {
            val views = RemoteViews(context.packageName, R.layout.widget_routine_large)
            val active = s.activeTask

            val rgb = resolvePresetColor(s.widgetStyle)
            val bgBmp = createRoundedBgBitmap(context, rgb, s.widgetStyle.opacityPct, true)
            views.setImageViewBitmap(R.id.widget_bg_image, bgBmp)

            val useDarkText = isLightForegroundNeeded(rgb, s.widgetStyle)
            val primaryText = if (useDarkText) 0xFF0F172A.toInt() else 0xFFF8FAFC.toInt()
            val mutedText = if (useDarkText) 0xFF475569.toInt() else 0xFFCBD5E1.toInt()
            val accentText = if (useDarkText) 0xFF4F46E5.toInt() else 0xFF818CF8.toInt()
            val okText = if (useDarkText) 0xFF059669.toInt() else 0xFF34D399.toInt()
            val borderRes = if (useDarkText) R.drawable.widget_border_light else R.drawable.widget_border_dark
            val surfaceRes = if (useDarkText) R.drawable.widget_surface_light else R.drawable.widget_surface_dark

            views.setImageViewResource(R.id.widget_border_overlay, borderRes)
            views.setInt(R.id.widget_task_block, "setBackgroundResource", surfaceRes)
            views.setInt(R.id.widget_goal_block, "setBackgroundResource", surfaceRes)

            views.setTextColor(R.id.widget_app_title, primaryText)
            views.setTextColor(R.id.widget_tasks_count, mutedText)
            views.setTextColor(R.id.widget_pct_badge, okText)
            views.setTextColor(R.id.widget_status_pill, okText)
            views.setTextColor(R.id.widget_rem_time, okText)
            views.setTextColor(R.id.widget_task_title, primaryText)
            views.setTextColor(R.id.widget_task_meta, mutedText)
            views.setTextColor(R.id.widget_next_task, mutedText)
            views.setTextColor(R.id.widget_goal_name, primaryText)
            views.setTextColor(R.id.widget_goal_days, accentText)

            views.setTextViewText(R.id.widget_tasks_count, "${s.doneCount}/${s.totalCount} tasks today")
            views.setTextViewText(R.id.widget_pct_badge, "${s.completionPct}%")
            views.setProgressBar(R.id.widget_progress_bar, 100, s.completionPct, false)

            if (active != null) {
                views.setTextViewText(R.id.widget_status_pill, "ACTIVE NOW")
                views.setTextViewText(R.id.widget_rem_time, s.remainingLabel)
                views.setViewVisibility(R.id.widget_rem_time, View.VISIBLE)
                views.setTextViewText(R.id.widget_task_title, active.title)
                views.setTextViewText(R.id.widget_task_meta, s.timeRangeLabel)
            } else {
                views.setTextViewText(R.id.widget_status_pill, "FREE TIME")
                views.setTextViewText(R.id.widget_rem_time, "")
                views.setViewVisibility(R.id.widget_rem_time, View.GONE)
                views.setTextViewText(R.id.widget_task_title, "No Active Task")
                views.setTextViewText(R.id.widget_task_meta, "No scheduled activity right now")
            }

            if (s.nextTask != null) {
                views.setTextViewText(
                    R.id.widget_next_task,
                    "Next: ${s.nextTask.title} (${RoutineWidgetData.format12(s.nextTask.start)})"
                )
                views.setViewVisibility(R.id.widget_next_task, View.VISIBLE)
            } else {
                views.setViewVisibility(R.id.widget_next_task, View.GONE)
            }

            views.setTextViewText(R.id.widget_goal_name, s.goalTitle)
            views.setTextViewText(R.id.widget_goal_days, s.goalDaysLabel)

            views.setOnClickPendingIntent(R.id.widget_header_row, createLaunchIntent(context, "home", 201))
            views.setOnClickPendingIntent(R.id.widget_task_block, createLaunchIntent(context, "routine", 202))
            views.setOnClickPendingIntent(R.id.widget_goal_block, createLaunchIntent(context, "goal", 203))
            return views
        }
    }
}
