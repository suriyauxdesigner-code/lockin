package com.suriya.lockin;

import android.annotation.SuppressLint;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.hardware.*;
import android.os.*;
import java.util.Calendar;

/**
 * Listens to the phone's step sensor and checks each burst of steps with the movement sensors before counting it.
 * The movement sensors run for a few seconds at a time, only while there are steps to check, so they use little battery.
 */
public class Steps extends BroadcastReceiver {
    private static boolean front = false, sampling = false, fresh = true, checking = false; private static SensorEventListener live, moves; private static StepGate gate; private static final StepJudge judge = new StepJudge(); private static PowerManager.WakeLock lock; private static long lastStep = 0;
    private static final Handler h = new Handler(Looper.getMainLooper());
    static boolean allowed(Context c) { return Build.VERSION.SDK_INT < 29 || c.checkSelfPermission("android.permission.ACTIVITY_RECOGNITION") == PackageManager.PERMISSION_GRANTED; }
    private static SensorManager man(Context c) { return c.getSystemService(SensorManager.class); }
    static Sensor sensor(Context c) { Sensor w = man(c).getDefaultSensor(Sensor.TYPE_STEP_COUNTER, true); return w != null ? w : man(c).getDefaultSensor(Sensor.TYPE_STEP_COUNTER); }
    static void front(Context c, boolean on) { front = on; tune(c); }

    /** Starts or stops listening, depending on whether anything needs it. */
    static void tune(Context c) { Context app = c.getApplicationContext(); if (Looper.myLooper() == Looper.getMainLooper()) tuneNow(app); else h.post(() -> tuneNow(app)); }
    private static void tuneNow(Context app) {
        Sensor s = sensor(app); boolean want = s != null && allowed(app) && (front || sampling || StepWatch.on);
        if (want && live == null) {
            if (gate == null) gate = new StepGate((n, when) -> { StepLog.add(app, when, when, n); StepWatch.update(app); }); fresh = true;
            live = new SensorEventListener() { @Override public void onSensorChanged(SensorEvent e) { step(app, (long) e.values[0], e.timestamp); } @Override public void onAccuracyChanged(Sensor x, int a) { } };
            man(app).registerListener(live, s, SensorManager.SENSOR_DELAY_NORMAL, 0, h);
        }
        if (!want && live != null) { man(app).unregisterListener(live); live = null; gate.flush(); }
    }
    private static void step(Context app, long total, long nanos) {
        long now = System.currentTimeMillis(), t = Math.min(now, now - (SystemClock.elapsedRealtimeNanos() - nanos) / 1000000); boolean first = fresh; fresh = false; if (first || now - t > 86400000) t = now; long[] r = StepLog.read(app, total, t); if (r == null) return;
        // Steps from while nothing was listening can't be checked, so they count only when there are enough for a walk.
        if (first) { long n = Math.min(r[0], (t - r[1]) / 250 + 10); if (n >= 12) { StepLog.add(app, r[1], t, n); StepWatch.update(app); } return; }
        lastStep = now; gate.steps(r[0], t, now); if (gate.wants(now)) check(app); h.removeCallbacks(flush); h.postDelayed(flush, 12000);
    }
    private static final Runnable flush = () -> { if (gate != null) gate.flush(); };

    @SuppressLint("WakelockTimeout") private static void check(Context app) {
        if (checking) return; Sensor a = man(app).getDefaultSensor(Sensor.TYPE_ACCELEROMETER), g = man(app).getDefaultSensor(Sensor.TYPE_GYROSCOPE); if (a == null) { gate.verdict(StepJudge.WALK, System.currentTimeMillis()); return; }
        checking = true; judge.clear(); if (lock == null) { lock = app.getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "lockin:steps"); lock.setReferenceCounted(false); } lock.acquire(6000);
        moves = new SensorEventListener() { @Override public void onSensorChanged(SensorEvent e) { double t = e.timestamp / 1e6; if (e.sensor.getType() == Sensor.TYPE_ACCELEROMETER) judge.accel(t, e.values[0], e.values[1], e.values[2]); else judge.gyro(t, e.values[0], e.values[1], e.values[2]); } @Override public void onAccuracyChanged(Sensor x, int y) { } };
        man(app).registerListener(moves, a, 20000, h); if (g != null) man(app).registerListener(moves, g, 20000, h);
        h.postDelayed(() -> { man(app).unregisterListener(moves); checking = false; if (lock.isHeld()) lock.release(); long now = System.currentTimeMillis(); gate.verdict(judge.verdict(), now); if (now - lastStep < 3000 && gate.wants(now)) check(app); }, 3700);
    }

    /** Next look: in an hour, or just before midnight so each day gets its own steps. Also brings the counter back if the phone closed it. */
    static void schedule(Context c) {
        long now = System.currentTimeMillis(); Calendar q = Calendar.getInstance(); q.set(Calendar.HOUR_OF_DAY, 23); q.set(Calendar.MINUTE, 59); q.set(Calendar.SECOND, 40); long mid = q.getTimeInMillis(), at = now + 3600000; if (mid > now + 5000 && mid < at) at = mid;
        AlarmManager m = c.getSystemService(AlarmManager.class); PendingIntent p = PendingIntent.getBroadcast(c, 9, new Intent(c, Steps.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        try { m.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p); } catch (SecurityException e) { m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p); }
    }
    @Override public void onReceive(Context c, Intent i) {
        if (!allowed(c)) return; schedule(c); if (!StepWatch.on && StepWatch.wanted(c)) StepWatch.start(c);
        PendingResult r = goAsync(); sampling = true; tune(c); h.postDelayed(() -> { sampling = false; tune(c); r.finish(); }, 6000);
    }
}
