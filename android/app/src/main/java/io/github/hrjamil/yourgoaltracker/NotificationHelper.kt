package io.github.hrjamil.yourgoaltracker

import android.Manifest
import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.BitmapFactory
import android.media.RingtoneManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import org.json.JSONObject
import java.util.Calendar
import kotlin.random.Random

object NotificationHelper {
    private const val PREFS_NOTIF = "your_goal_tracker_notif"
    private const val KEY_CONFIG_JSON = "notif_config_json"
    private const val KEY_LAST_TIMER_TAG = "last_timer_tag"

    private const val CHANNEL_SOUND = "goal_tracker_alerts_sound"
    private const val CHANNEL_SILENT = "goal_tracker_alerts_silent"

    private const val REQ_TIMER = 5001
    private const val REQ_MORNING = 5011
    private const val REQ_STUDY = 5012
    private const val REQ_PROGRESS = 5013

    private val QUOTES = listOf(
        "Every hour of focused learning brings you closer!",
        "Small daily steps build extraordinary results over time.",
        "Discipline is choosing what you want most over what you want now.",
        "One completed task today beats ten planned for tomorrow.",
        "Consistency turns difficult subjects into second nature.",
        "Even a sleepy bamboo panda takes one steady step at a time—you've got this!",
        "Your study panda is cheering you on from the bamboo forest!",
        "Little panda reminder: steady paws finish big goals!",
        "Take a bamboo breath, smile, and conquer your next task!",
        "Your panda buddy believes in your streak—keep the chain glowing!"
    )

    fun hasPermission(context: Context): Boolean {
        val osGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
        } else {
            true
        }
        return osGranted && NotificationManagerCompat.from(context).areNotificationsEnabled()
    }

    fun ensureChannels(context: Context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager ?: return

        if (nm.getNotificationChannel(CHANNEL_SOUND) == null) {
            val ch = NotificationChannel(
                CHANNEL_SOUND,
                "Goal Tracker Alerts",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Daily reminders, focus timer alerts, and achievement celebrations"
                enableVibration(true)
                vibrationPattern = longArrayOf(0, 200, 100, 200)
                setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION), null)
            }
            nm.createNotificationChannel(ch)
        }

        if (nm.getNotificationChannel(CHANNEL_SILENT) == null) {
            val ch = NotificationChannel(
                CHANNEL_SILENT,
                "Goal Tracker Silent Alerts",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Silent reminders and timer alerts"
                enableVibration(true)
                vibrationPattern = longArrayOf(0, 200, 100, 200)
                setSound(null, null)
            }
            nm.createNotificationChannel(ch)
        }
    }

    fun showNotification(
        context: Context,
        title: String,
        body: String,
        tag: String,
        sound: Boolean = true,
        vibrate: Boolean = true
    ) {
        if (!hasPermission(context)) return
        ensureChannels(context)

        val channelId = if (sound) CHANNEL_SOUND else CHANNEL_SILENT
        val launchIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
        }
        val contentIntent = PendingIntent.getActivity(
            context,
            tag.hashCode(),
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val builder = NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(contentIntent)

        try {
            val bmp = BitmapFactory.decodeResource(context.resources, R.drawable.panda_widget_icon)
            if (bmp != null) builder.setLargeIcon(bmp)
        } catch (_: Exception) {}

        if (!sound) {
            builder.setSilent(true)
        }
        if (vibrate) {
            builder.setVibrate(longArrayOf(0, 200, 100, 200))
        } else {
            builder.setVibrate(longArrayOf(0))
        }

        try {
            NotificationManagerCompat.from(context).notify(tag.hashCode(), builder.build())
        } catch (_: SecurityException) {}
    }

    fun scheduleTimer(
        context: Context,
        targetTimestamp: Long,
        title: String,
        body: String,
        sound: Boolean,
        vibrate: Boolean
    ) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
        val tag = "timer-$targetTimestamp"
        val intent = Intent(context, NotificationAlarmReceiver::class.java).apply {
            action = NotificationAlarmReceiver.ACTION_FIRE_NOTIFICATION
            putExtra(NotificationAlarmReceiver.EXTRA_KIND, "timer")
            putExtra(NotificationAlarmReceiver.EXTRA_TITLE, title)
            putExtra(NotificationAlarmReceiver.EXTRA_BODY, body)
            putExtra(NotificationAlarmReceiver.EXTRA_TAG, tag)
            putExtra(NotificationAlarmReceiver.EXTRA_SOUND, sound)
            putExtra(NotificationAlarmReceiver.EXTRA_VIBRATE, vibrate)
        }
        val pi = PendingIntent.getBroadcast(
            context,
            REQ_TIMER,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        scheduleAlarm(alarmManager, targetTimestamp, pi)
    }

    fun cancelTimer(context: Context) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
        val intent = Intent(context, NotificationAlarmReceiver::class.java).apply {
            action = NotificationAlarmReceiver.ACTION_FIRE_NOTIFICATION
        }
        val pi = PendingIntent.getBroadcast(
            context,
            REQ_TIMER,
            intent,
            PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
        )
        if (pi != null) {
            alarmManager.cancel(pi)
            pi.cancel()
        }
    }

    fun saveAndScheduleDailyReminders(context: Context, configJson: String?) {
        val prefs = context.getSharedPreferences(PREFS_NOTIF, Context.MODE_PRIVATE)
        if (!configJson.isNullOrBlank()) {
            prefs.edit().putString(KEY_CONFIG_JSON, configJson).apply()
        }
        rescheduleDailyRemindersFromPrefs(context)
    }

    fun rescheduleDailyRemindersFromPrefs(context: Context) {
        val prefs = context.getSharedPreferences(PREFS_NOTIF, Context.MODE_PRIVATE)
        val raw = prefs.getString(KEY_CONFIG_JSON, null) ?: return
        try {
            val cfg = JSONObject(raw)
            val enabled = cfg.optBoolean("enabled", true)
            val sound = cfg.optBoolean("sound", true)
            val vibrate = cfg.optBoolean("vibrate", true)

            scheduleDailySlot(context, "morning", REQ_MORNING, enabled, cfg.optJSONObject("morning"), sound, vibrate)
            scheduleDailySlot(context, "study", REQ_STUDY, enabled, cfg.optJSONObject("study"), sound, vibrate)
            scheduleDailySlot(context, "progress", REQ_PROGRESS, enabled, cfg.optJSONObject("progress"), sound, vibrate)
        } catch (_: Exception) {}
    }

    private fun scheduleDailySlot(
        context: Context,
        kind: String,
        reqCode: Int,
        masterEnabled: Boolean,
        slotObj: JSONObject?,
        sound: Boolean,
        vibrate: Boolean
    ) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
        val cancelIntent = Intent(context, NotificationAlarmReceiver::class.java).apply {
            action = NotificationAlarmReceiver.ACTION_FIRE_NOTIFICATION
        }
        if (!masterEnabled || slotObj == null || !slotObj.optBoolean("enabled", true)) {
            val existing = PendingIntent.getBroadcast(
                context,
                reqCode,
                cancelIntent,
                PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
            )
            if (existing != null) {
                alarmManager.cancel(existing)
                existing.cancel()
            }
            return
        }

        val timeStr = slotObj.optString("time", "08:00")
        val parts = timeStr.split(":")
        val hh = parts.getOrNull(0)?.toIntOrNull() ?: 8
        val mm = parts.getOrNull(1)?.toIntOrNull() ?: 0

        val now = Calendar.getInstance()
        val target = (now.clone() as Calendar).apply {
            set(Calendar.HOUR_OF_DAY, hh)
            set(Calendar.MINUTE, mm)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
            if (timeInMillis <= now.timeInMillis + 5000L) {
                add(Calendar.DAY_OF_MONTH, 1)
            }
        }

        val intent = Intent(context, NotificationAlarmReceiver::class.java).apply {
            action = NotificationAlarmReceiver.ACTION_FIRE_NOTIFICATION
            putExtra(NotificationAlarmReceiver.EXTRA_KIND, kind)
            putExtra(NotificationAlarmReceiver.EXTRA_SOUND, sound)
            putExtra(NotificationAlarmReceiver.EXTRA_VIBRATE, vibrate)
        }
        val pi = PendingIntent.getBroadcast(
            context,
            reqCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        scheduleAlarm(alarmManager, target.timeInMillis, pi)
    }

    fun buildDynamicDailyContent(context: Context, kind: String): Pair<String, String> {
        val s = RoutineWidgetData.loadSnapshot(context)
        val quote = QUOTES[Random.nextInt(QUOTES.size)]
        val pending = (s.totalCount - s.doneCount).coerceAtLeast(0)
        val goalPart = if (s.goalTitle.startsWith("Goal: ")) "${s.goalTitle}. ${s.goalDaysLabel}! " else ""

        return when (kind) {
            "morning" -> "Morning Motivation" to "${goalPart}${s.totalCount} tasks planned today. $quote"
            "study" -> "Study Reminder" to "${goalPart}${pending} tasks pending (${s.completionPct}% done). $quote"
            "progress" -> "Daily Progress Check-In" to "${goalPart}Today's progress: ${s.completionPct}% (${s.doneCount}/${s.totalCount}). $quote"
            else -> "Goal Tracker Reminder" to "${goalPart}${s.completionPct}% done today. $quote"
        }
    }

    fun markTimerTagFired(context: Context, tag: String): Boolean {
        val prefs = context.getSharedPreferences(PREFS_NOTIF, Context.MODE_PRIVATE)
        if (prefs.getString(KEY_LAST_TIMER_TAG, null) == tag) return false
        prefs.edit().putString(KEY_LAST_TIMER_TAG, tag).apply()
        return true
    }

    private fun scheduleAlarm(alarmManager: AlarmManager, triggerAtMillis: Long, pi: PendingIntent) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                if (alarmManager.canScheduleExactAlarms()) {
                    alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMillis, pi)
                } else {
                    alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMillis, pi)
                }
            } else {
                alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMillis, pi)
            }
        } catch (_: SecurityException) {
            alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMillis, pi)
        }
    }
}
