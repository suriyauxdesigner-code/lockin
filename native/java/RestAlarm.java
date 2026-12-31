package com.suriya.lockin;

import android.app.*;
import android.content.*;
import android.media.*;

/** Tells you the rest between sets is over, also with the phone locked. */
public class RestAlarm extends BroadcastReceiver {
    static volatile boolean front = false;
    private static PendingIntent pi(Context c) { return PendingIntent.getBroadcast(c, 7, new Intent(c, RestAlarm.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT); }
    static void set(Context c, long at) {
        AlarmManager m = c.getSystemService(AlarmManager.class); m.cancel(pi(c)); c.getSystemService(NotificationManager.class).cancel(7); if (at <= System.currentTimeMillis()) return;
        try { m.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi(c)); } catch (SecurityException e) { m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi(c)); }
    }
    @Override public void onReceive(Context c, Intent i) {
        if (front) return; NotificationManager n = c.getSystemService(NotificationManager.class);
        NotificationChannel ch = new NotificationChannel("rest", "Rest timer", NotificationManager.IMPORTANCE_HIGH); ch.enableVibration(true); ch.setVibrationPattern(new long[] { 0, 200, 120, 200, 120, 400 });
        ch.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build()); n.createNotificationChannel(ch);
        PendingIntent open = PendingIntent.getActivity(c, 3, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        n.notify(7, new Notification.Builder(c, "rest").setSmallIcon(R.drawable.ic_note).setColor(0xFFFF7F2E).setContentTitle("Rest is over").setContentText("Time for your next set").setContentIntent(open).setAutoCancel(true).setTimeoutAfter(120000).setVisibility(Notification.VISIBILITY_PUBLIC).build());
    }
}
