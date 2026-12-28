package io.github.hrjamil.yourgoaltracker

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.RemoteViews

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
