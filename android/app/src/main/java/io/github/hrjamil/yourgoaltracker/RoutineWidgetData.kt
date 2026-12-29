package io.github.hrjamil.yourgoaltracker

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale
import java.util.concurrent.TimeUnit
import kotlin.math.roundToInt

data class WidgetTask(
    val id: String,
    val start: String,
    val end: String,
    val title: String,
    val category: String
)

data class WidgetStyle(
    val preset: String,
    val colorHex: String,
    val opacityPct: Int
)

data class WidgetSnapshot(
    val activeTask: WidgetTask?,
    val nextTask: WidgetTask?,
    val remainingLabel: String,
    val timeRangeLabel: String,
    val goalTitle: String,
    val goalDaysLabel: String,
    val goalCompactLabel: String,
    val doneCount: Int,
    val totalCount: Int,
    val completionPct: Int,
    val theme: String,
    val widgetStyle: WidgetStyle,
    val nextBoundaryMillis: Long
)

object RoutineWidgetData {
    const val PREFS_NAME = "your_goal_tracker_widget"
    const val KEY_STATE_JSON = "widget_state_json"

    fun saveStateJson(context: Context, json: String) {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_STATE_JSON, json)
            .apply()
    }

    fun loadSnapshot(context: Context): WidgetSnapshot {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val raw = prefs.getString(KEY_STATE_JSON, null)

        val now = Calendar.getInstance()
        val todayKey = formatYmd(now)
        val nowMinutes = now.get(Calendar.HOUR_OF_DAY) * 60 + now.get(Calendar.MINUTE)
        val dayOfWeek = (now.get(Calendar.DAY_OF_WEEK) - 1).toString() // 0=Sun..6=Sat matching JS

        var rows = emptyList<WidgetTask>()
        var doneCount = 0
        var goalTitle = ""
        var goalTargetDate = ""
        var theme = "system"
        var widgetStyle = WidgetStyle("navy", "#0F172A", 95)

        if (!raw.isNullOrBlank()) {
            try {
                val root = JSONObject(raw)
                theme = root.optString("theme", "system")

                val styleObj = root.optJSONObject("widgetStyle")
                if (styleObj != null) {
                    val preset = styleObj.optString("preset", "navy")
                    val colorHex = styleObj.optString("color", "#0F172A")
                    val opacity = styleObj.optInt("opacity", 95).coerceIn(0, 100)
                    widgetStyle = WidgetStyle(preset, colorHex, opacity)
                }

                // Goal
                val goalObj = root.optJSONObject("goal")
                if (goalObj != null) {
                    goalTitle = goalObj.optString("title", "")
                    goalTargetDate = goalObj.optString("targetDate", "")
                }

                // Today's rows: prefer custom day override if key matches todayKey, else map[dayOfWeek]
                val syncedToday = root.optString("todayKey", "")
                val daysObj = root.optJSONObject("days")
                val customArr = if (daysObj != null) daysObj.optJSONArray(todayKey) else null
                val arr: JSONArray? = when {
                    customArr != null -> customArr
                    syncedToday == todayKey && root.optJSONArray("todayRows") != null -> root.optJSONArray("todayRows")
                    else -> {
                        val tpl = root.optJSONObject("tpl")
                        val map = tpl?.optJSONObject("map")
                        val routines = tpl?.optJSONObject("routines")
                        val rid = map?.optString(dayOfWeek, "") ?: ""
                        val rObj = if (rid.isNotEmpty()) routines?.optJSONObject(rid) else null
                        rObj?.optJSONArray("rows")
                    }
                }

                if (arr != null) {
                    val list = mutableListOf<WidgetTask>()
                    for (i in 0 until arr.length()) {
                        val o = arr.optJSONObject(i) ?: continue
                        list.add(
                            WidgetTask(
                                id = o.optString("id", "r$i"),
                                start = o.optString("s", "00:00"),
                                end = o.optString("e", "00:00"),
                                title = o.optString("a", "Task"),
                                category = o.optString("c", "extra")
                            )
                        )
                    }
                    rows = list
                }

                // Logs for today
                val logsObj = root.optJSONObject("logs")?.optJSONObject(todayKey)
                if (logsObj != null) {
                    for (task in rows) {
                        val taskLog = logsObj.optJSONObject(task.id)
                        if (taskLog != null && taskLog.optBoolean("d", false)) {
                            doneCount++
                        }
                    }
                }
            } catch (_: Exception) {
            }
        }

        val totalCount = rows.size
        val pct = if (totalCount > 0) ((doneCount * 100.0) / totalCount).roundToInt() else 0

        val activeTask = rows.firstOrNull { isNow(it.start, it.end, nowMinutes) }
        val nextTask = findNextTask(rows, nowMinutes, activeTask)

        val timeRangeLabel: String
        val remainingLabel: String
        if (activeTask != null) {
            timeRangeLabel = "${format12(activeTask.start)} – ${format12(activeTask.end)}"
            val endMin = toMinutes(activeTask.end)
            var remMin = endMin - nowMinutes
            if (remMin <= 0) remMin += 1440
            remainingLabel = "${formatDuration(remMin)} left"
        } else {
            timeRangeLabel = if (nextTask != null) "Free Time · Next at ${format12(nextTask.start)}" else "Free Time"
            remainingLabel = "Free Time"
        }

        val (gName, gDays, gCompact) = formatGoal(goalTitle, goalTargetDate, now)
        val nextBoundary = computeNextBoundaryMillis(now, rows, nowMinutes)

        return WidgetSnapshot(
            activeTask = activeTask,
            nextTask = nextTask,
            remainingLabel = remainingLabel,
            timeRangeLabel = timeRangeLabel,
            goalTitle = gName,
            goalDaysLabel = gDays,
            goalCompactLabel = gCompact,
            doneCount = doneCount,
            totalCount = totalCount,
            completionPct = pct,
            theme = theme,
            widgetStyle = widgetStyle,
            nextBoundaryMillis = nextBoundary
        )
    }

    private fun findNextTask(rows: List<WidgetTask>, nowMin: Int, active: WidgetTask?): WidgetTask? {
        if (rows.isEmpty()) return null
        if (active != null) {
            val idx = rows.indexOfFirst { it.id == active.id }
            if (idx >= 0 && idx + 1 < rows.size) return rows[idx + 1]
        }
        return rows
            .filter { toMinutes(it.start) > nowMin }
            .minByOrNull { toMinutes(it.start) }
            ?: rows.firstOrNull()
    }

    private fun computeNextBoundaryMillis(now: Calendar, rows: List<WidgetTask>, nowMin: Int): Long {
        var minDeltaMinutes = 1440 - nowMin // midnight rollover
        for (task in rows) {
            val s = toMinutes(task.start)
            val e = toMinutes(task.end)
            if (s > nowMin) minDeltaMinutes = minOf(minDeltaMinutes, s - nowMin)
            if (e > nowMin) minDeltaMinutes = minOf(minDeltaMinutes, e - nowMin)
        }
        val cal = (now.clone() as Calendar).apply {
            set(Calendar.SECOND, 2)
            set(Calendar.MILLISECOND, 0)
            add(Calendar.MINUTE, maxOf(1, minDeltaMinutes))
        }
        return cal.timeInMillis
    }

    private fun formatGoal(title: String, targetDate: String, now: Calendar): Triple<String, String, String> {
        if (title.isBlank() || targetDate.isBlank()) {
            return Triple("Tap to set a goal", "Set Goal", "Set Goal")
        }
        val diff = diffDays(now, targetDate)
        return when {
            diff > 0 -> Triple("Goal: $title", "$diff ${if (diff == 1) "day" else "days"} left", "${diff}d left")
            diff == 0 -> Triple("Goal: $title", "Goal Day Today", "Today")
            else -> {
                val abs = -diff
                Triple("Goal: $title", "$abs ${if (abs == 1) "day" else "days"} overdue", "${abs}d late")
            }
        }
    }

    private fun diffDays(now: Calendar, targetYmd: String): Int {
        return try {
            val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.US)
            val tDate = sdf.parse(targetYmd) ?: return 0
            val todayNoon = (now.clone() as Calendar).apply {
                set(Calendar.HOUR_OF_DAY, 12)
                set(Calendar.MINUTE, 0)
                set(Calendar.SECOND, 0)
                set(Calendar.MILLISECOND, 0)
            }
            val targetNoon = Calendar.getInstance().apply {
                time = tDate
                set(Calendar.HOUR_OF_DAY, 12)
                set(Calendar.MINUTE, 0)
                set(Calendar.SECOND, 0)
                set(Calendar.MILLISECOND, 0)
            }
            val diffMs = targetNoon.timeInMillis - todayNoon.timeInMillis
            TimeUnit.MILLISECONDS.toDays(diffMs).toInt()
        } catch (_: Exception) {
            0
        }
    }

    private fun formatYmd(cal: Calendar): String {
        val y = cal.get(Calendar.YEAR)
        val m = cal.get(Calendar.MONTH) + 1
        val d = cal.get(Calendar.DAY_OF_MONTH)
        return String.format(Locale.US, "%04d-%02d-%02d", y, m, d)
    }

    fun toMinutes(hhmm: String): Int {
        val parts = hhmm.split(":")
        if (parts.size != 2) return 0
        val h = parts[0].toIntOrNull() ?: 0
        val m = parts[1].toIntOrNull() ?: 0
        return h * 60 + m
    }

    fun isNow(sStr: String, eStr: String, nm: Int): Boolean {
        val s = toMinutes(sStr)
        val e = toMinutes(eStr)
        if (s == e) return false
        return if (s < e) (nm >= s && nm < e) else (nm >= s || nm < e)
    }

    fun format12(hhmm: String): String {
        val parts = hhmm.split(":")
        if (parts.size != 2) return "--:--"
        val h24 = parts[0].toIntOrNull() ?: 0
        val m = parts[1].toIntOrNull() ?: 0
        val p = if (h24 >= 12) "PM" else "AM"
        val h12 = if (h24 % 12 == 0) 12 else h24 % 12
        return String.format(Locale.US, "%d:%02d %s", h12, m, p)
    }

    fun formatDuration(mins: Int): String {
        val h = mins / 60
        val m = mins % 60
        return when {
            h > 0 && m > 0 -> "${h}h ${m}m"
            h > 0 -> "${h}h"
            else -> "${m}m"
        }
    }
}
