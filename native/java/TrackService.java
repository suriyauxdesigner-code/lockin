package com.suriya.lockin;

import android.app.*;
import android.content.*;
import android.content.pm.ServiceInfo;
import android.location.*;
import android.os.*;
import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;
import java.util.Locale;
import org.json.JSONArray;

/** Records a run, walk or ride. Android keeps it alive with the phone locked because it shows a notification. */
public class TrackService extends Service implements LocationListener {
    static volatile boolean on = false;
    private TrackEngine eng; private LocationManager lm; private PowerManager.WakeLock lock; private boolean voice, listening; private String type = "run"; private long shown = 0;
    private final Handler h = new Handler(Looper.getMainLooper());
    private final Runnable tick = new Runnable() { public void run() { show(); h.postDelayed(this, 10000); } };

    static Intent intent(Context c, String action) { return new Intent(c, TrackService.class).setAction(action); }
    @Override public IBinder onBind(Intent i) { return null; }
    @Override public void onCreate() {
        lm = (LocationManager) getSystemService(LOCATION_SERVICE);
        NotificationChannel ch = new NotificationChannel("track", "Runs, walks and rides", NotificationManager.IMPORTANCE_LOW); ch.setShowBadge(false); ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        getSystemService(NotificationManager.class).createNotificationChannel(ch);
    }
    @Override public int onStartCommand(Intent i, int flags, int id) {
        String a = i == null || i.getAction() == null ? "cont" : i.getAction(); long now = System.currentTimeMillis();
        if (eng == null || a.equals("start")) load();
        try { ServiceCompat.startForeground(this, 1, note(), ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION); } catch (RuntimeException e) { stopSelf(); return START_NOT_STICKY; }
        if (a.equals("stop") || !TrackLog.prefs(this).getBoolean("active", false)) { stopForeground(STOP_FOREGROUND_REMOVE); stopSelf(); return START_NOT_STICKY; }
        on = true;
        if (a.equals("pause") && !eng.st.equals("pause")) { TrackLog.add(this, "[\"p\"," + now + "]"); eng.pause(now); }
        if (a.equals("resume") && eng.st.equals("pause")) { TrackLog.add(this, "[\"r\"," + now + "]"); eng.resume(now); }
        listen(!eng.st.equals("pause")); show(); h.removeCallbacks(tick); h.postDelayed(tick, 10000); return START_STICKY;
    }
    /** Builds the numbers again from the saved readings, for example after Android restarted the app. */
    private void load() {
        SharedPreferences p = TrackLog.prefs(this); type = p.getString("type", "run"); voice = p.getBoolean("voice", true);
        eng = new TrackEngine(type, p.getBoolean("auto", true), p.getLong("start", System.currentTimeMillis()));
        for (String l : TrackLog.all(this).toArray(new String[0])) try {
            JSONArray j = new JSONArray(l); String k = j.getString(0);
            if (k.equals("p")) eng.pause(j.getLong(1)); else if (k.equals("r")) eng.resume(j.getLong(1));
            else if (eng.feed(j.getDouble(1), j.getDouble(2), j.getDouble(3), j.isNull(5) ? null : j.getDouble(5), j.getLong(6))) eng.split(j.getLong(6));
        } catch (Exception e) { /* skip a damaged line */ }
    }
    private void listen(boolean yes) {
        if (yes == listening) return; listening = yes;
        if (lock == null) { lock = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "lockin:track"); lock.setReferenceCounted(false); }
        if (yes) { lock.acquire(12 * 3600 * 1000L); try { lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000, 0, this, Looper.getMainLooper()); } catch (SecurityException | IllegalArgumentException e) { listening = false; } }
        else { lm.removeUpdates(this); if (lock.isHeld()) lock.release(); }
    }
    @Override public void onLocationChanged(Location l) {
        long now = System.currentTimeMillis(); if (eng == null) return; double ac = l.hasAccuracy() ? l.getAccuracy() : 10; Double sp = l.hasSpeed() ? (double) l.getSpeed() : null;
        String alt = l.hasAltitude() && (!l.hasVerticalAccuracy() || l.getVerticalAccuracyMeters() < 20) ? String.format(Locale.US, "%.1f", l.getAltitude()) : "null";
        TrackLog.add(this, String.format(Locale.US, "[\"f\",%.6f,%.6f,%.1f,%s,%s,%d]", l.getLatitude(), l.getLongitude(), ac, alt, sp == null ? "null" : String.format(Locale.US, "%.2f", sp), now));
        if (eng.feed(l.getLatitude(), l.getLongitude(), ac, sp, now)) { double s = eng.split(now); buzz(); if (voice) { double t = eng.moving(now) / 1000.0; Voice.say(this, many(eng.kms * eng.every / 1000, "kilometre") + ". Time, " + words(t) + (type.equals("ride") ? String.format(Locale.US, ". Average speed, %.1f kilometres an hour.", eng.dist / t * 3.6) : ". Last kilometre, " + words(s) + "."), 1f, null); } show(); }
        else if (now - shown > 4000) show();
    }
    @Override public void onProviderEnabled(String p) { } @Override public void onProviderDisabled(String p) { show(); } @Override public void onStatusChanged(String p, int s, Bundle b) { }
    private void buzz() { Vibrator v = getSystemService(Vibrator.class); if (v != null && v.hasVibrator()) v.vibrate(VibrationEffect.createWaveform(new long[] { 0, 90, 70, 90 }, -1)); }
    static String many(long n, String w) { return n + " " + w + (n == 1 ? "" : "s"); }
    static String words(double sec) { long s = Math.round(sec), hr = s / 3600, m = s % 3600 / 60, q = s % 60; String o = (hr > 0 ? many(hr, "hour") + " " : "") + (m > 0 ? many(m, "minute") + " " : "") + (q > 0 ? many(q, "second") : ""); return o.trim(); }
    static String clock(double sec) { long s = Math.round(sec); return s >= 3600 ? String.format(Locale.US, "%d:%02d:%02d", s / 3600, s % 3600 / 60, s % 60) : String.format(Locale.US, "%d:%02d", s / 60, s % 60); }
    private void show() { shown = System.currentTimeMillis(); if (on && eng != null) getSystemService(NotificationManager.class).notify(1, note()); }
    private Notification note() {
        long now = System.currentTimeMillis(), mv = eng.moving(now); boolean paused = eng.st.equals("pause"), gps = true; try { gps = lm.isProviderEnabled(LocationManager.GPS_PROVIDER); } catch (RuntimeException e) { /* unknown */ }
        boolean ride = type.equals("ride"); String kind = ride ? "Ride" : type.equals("run") ? "Run" : "Walk", pace = ride ? (eng.dist >= 20 && mv > 0 ? String.format(Locale.US, "%.1f km/h", eng.dist / mv * 3600) : "– km/h") : eng.dist >= 20 ? clock(mv / eng.dist) + " /km" : "–:–– /km";
        PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        PendingIntent flip = PendingIntent.getForegroundService(this, paused ? 2 : 1, intent(this, paused ? "resume" : "pause"), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, "track").setSmallIcon(R.drawable.ic_note).setColor(0xFFFF7F2E).setContentTitle(String.format(Locale.US, "%.2f km", eng.dist / 1000) + (paused ? " · Paused" : ""))
            .setContentText(!gps ? "Turn on location to keep tracking" : kind + " · " + (eng.st.equals("on") ? "" : clock(mv / 1000.0) + " · ") + pace).setContentIntent(open).setOngoing(true).setOnlyAlertOnce(true).setSilent(true).setCategory(NotificationCompat.CATEGORY_WORKOUT)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC).setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE).addAction(0, paused ? "Carry on" : "Pause", flip);
        if (eng.st.equals("on")) b.setUsesChronometer(true).setWhen(now - mv).setShowWhen(true); else b.setShowWhen(false);
        return b.build();
    }
    @Override public void onDestroy() { listen(false); h.removeCallbacksAndMessages(null); on = false; }
}
