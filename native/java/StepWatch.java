package com.suriya.lockin;

import android.app.*;
import android.content.*;
import android.content.pm.ServiceInfo;
import android.os.IBinder;
import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;
import androidx.core.content.ContextCompat;
import java.text.NumberFormat;
import java.util.Locale;

/** Keeps the step check running with the app closed. Android asks for a small notification in return, so it shows today's steps. */
public class StepWatch extends Service {
    static volatile boolean on = false; private static long shown = 0;
    static boolean wanted(Context c) { return StepLog.prefs(c).getBoolean("watch", false) && Steps.allowed(c) && Steps.sensor(c) != null; }
    static void start(Context c) { try { ContextCompat.startForegroundService(c, new Intent(c, StepWatch.class)); } catch (RuntimeException e) { /* Android says not now; the hourly look tries again */ } }
    static void set(Context c, boolean watch, int goal) { StepLog.prefs(c).edit().putBoolean("watch", watch).putInt("goal", goal).apply(); if (wanted(c)) { if (!on) start(c); else update(c); } else if (on) c.stopService(new Intent(c, StepWatch.class)); }
    @Override public IBinder onBind(Intent i) { return null; }
    @Override public int onStartCommand(Intent i, int f, int id) {
        NotificationChannel ch = new NotificationChannel("steps", "Step counter", NotificationManager.IMPORTANCE_LOW); ch.setShowBadge(false); getSystemService(NotificationManager.class).createNotificationChannel(ch);
        try { ServiceCompat.startForeground(this, 5, note(this), ServiceInfo.FOREGROUND_SERVICE_TYPE_HEALTH); } catch (RuntimeException e) { stopSelf(); return START_NOT_STICKY; }
        if (!wanted(this)) { stopSelf(); return START_NOT_STICKY; } on = true; Steps.tune(this); return START_STICKY;
    }
    static void update(Context c) { long now = System.currentTimeMillis(); if (!on || now - shown < 5000) return; shown = now; c.getSystemService(NotificationManager.class).notify(5, note(c)); }
    private static Notification note(Context c) {
        long n = StepLog.today(c); int goal = Math.max(1, StepLog.prefs(c).getInt("goal", 8000)); NumberFormat f = NumberFormat.getInstance(new Locale("en", "IN"));
        PendingIntent open = PendingIntent.getActivity(c, 11, new Intent(c, MainActivity.class).setAction("steps").putExtra("go", "steps").addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        return new NotificationCompat.Builder(c, "steps").setSmallIcon(R.drawable.ic_note).setColor(0xFF141413).setContentTitle(f.format(n) + " steps").setContentText(n >= goal ? "Goal reached" : f.format(goal - n) + " to go").setProgress(goal, (int) Math.min(goal, n), false)
            .setContentIntent(open).setOngoing(true).setOnlyAlertOnce(true).setSilent(true).setShowWhen(false).setPriority(NotificationCompat.PRIORITY_LOW).setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_DEFERRED).build();
    }
    @Override public void onDestroy() { on = false; Steps.tune(this); }
}
