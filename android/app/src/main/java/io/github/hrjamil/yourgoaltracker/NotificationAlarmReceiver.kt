package io.github.hrjamil.yourgoaltracker

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.PowerManager
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class NotificationAlarmReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        if (intent?.action != ACTION_FIRE_NOTIFICATION) return

        val pm = context.getSystemService(Context.POWER_SERVICE) as? PowerManager
        val wl = pm?.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "GoalTracker:NotifWake")
        try {
            wl?.acquire(4000L)
            val kind = intent.getStringExtra(EXTRA_KIND) ?: return
            val sound = intent.getBooleanExtra(EXTRA_SOUND, true)
            val vibrate = intent.getBooleanExtra(EXTRA_VIBRATE, true)

            if (kind == "timer") {
                val tag = intent.getStringExtra(EXTRA_TAG) ?: ("timer-" + System.currentTimeMillis())
                NotificationHelper.clearPendingTimer(context)
                if (!NotificationHelper.markTagFired(context, tag)) return
                val title = intent.getStringExtra(EXTRA_TITLE) ?: "Focus Timer Complete!"
                val body = intent.getStringExtra(EXTRA_BODY) ?: "Great work! Your focus session has finished."
                NotificationHelper.showNotification(context, title, body, tag, sound, vibrate)
            } else {
                val today = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
                val tag = "${kind}_${today}"
                if (NotificationHelper.markTagFired(context, tag)) {
                    val (title, body) = NotificationHelper.buildDynamicDailyContent(context, kind)
                    NotificationHelper.showNotification(context, title, body, tag, sound, vibrate)
                }
                NotificationHelper.rescheduleDailyRemindersFromPrefs(context)
            }
        } finally {
            if (wl?.isHeld == true) {
                try { wl.release() } catch (_: Exception) {}
            }
        }
    }

    companion object {
        const val ACTION_FIRE_NOTIFICATION = "io.github.hrjamil.yourgoaltracker.ACTION_FIRE_NOTIFICATION"
        const val EXTRA_KIND = "notif_kind"
        const val EXTRA_TITLE = "notif_title"
        const val EXTRA_BODY = "notif_body"
        const val EXTRA_TAG = "notif_tag"
        const val EXTRA_SOUND = "notif_sound"
        const val EXTRA_VIBRATE = "notif_vibrate"
    }
}
