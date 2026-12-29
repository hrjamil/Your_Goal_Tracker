package io.github.hrjamil.yourgoaltracker

import android.content.Context
import androidx.work.Worker
import androidx.work.WorkerParameters

class RoutineWidgetWorker(
    appContext: Context,
    params: WorkerParameters
) : Worker(appContext, params) {
    override fun doWork(): Result {
        RoutineWidgetProvider.updateAllWidgets(applicationContext)
        NotificationHelper.checkMissedDailyReminders(applicationContext)
        return Result.success()
    }
}
