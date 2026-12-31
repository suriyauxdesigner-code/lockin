package com.suriya.lockin;

import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.hardware.*;
import android.os.*;
import java.util.Calendar;

/** Reads the phone's step sensor: live while Lockin is open, and once an hour in the background. The sensor counts by itself in between. */
public class Steps extends BroadcastReceiver {
    private static SensorEventListener live;
    static boolean allowed(Context c) { return Build.VERSION.SDK_INT < 29 || c.checkSelfPermission("android.permission.ACTIVITY_RECOGNITION") == PackageManager.PERMISSION_GRANTED; }
    private static SensorManager man(Context c) { return c.getSystemService(SensorManager.class); }
    static Sensor sensor(Context c) { return man(c).getDefaultSensor(Sensor.TYPE_STEP_COUNTER); }
    private static SensorEventListener reader(Context app, Runnable then) {
        return new SensorEventListener() { @Override public void onSensorChanged(SensorEvent e) { StepLog.feed(app, (long) e.values[0], System.currentTimeMillis()); if (then != null) then.run(); } @Override public void onAccuracyChanged(Sensor s, int a) { } };
    }
    static synchronized void front(Context c, boolean on) {
        Context app = c.getApplicationContext(); Sensor s = sensor(app);
        if (on && live == null && s != null && allowed(app)) { live = reader(app, null); man(app).registerListener(live, s, SensorManager.SENSOR_DELAY_UI); }
        if (!on && live != null) { man(app).unregisterListener(live); live = null; }
    }
    private static void sample(Context c, Runnable done) {
        Context app = c.getApplicationContext(); Sensor s = sensor(app); if (s == null) { done.run(); return; }
        Handler h = new Handler(Looper.getMainLooper()); SensorEventListener[] l = new SensorEventListener[1]; boolean[] over = new boolean[1];
        Runnable end = () -> { if (over[0]) return; over[0] = true; man(app).unregisterListener(l[0]); done.run(); };
        l[0] = reader(app, () -> h.post(end)); man(app).registerListener(l[0], s, SensorManager.SENSOR_DELAY_FASTEST); h.postDelayed(end, 6000);
    }
    /** Next reading: in an hour, or just before midnight so each day gets its own steps. */
    static void schedule(Context c) {
        long now = System.currentTimeMillis(); Calendar q = Calendar.getInstance(); q.set(Calendar.HOUR_OF_DAY, 23); q.set(Calendar.MINUTE, 59); q.set(Calendar.SECOND, 40); long mid = q.getTimeInMillis(), at = now + 3600000; boolean exact = mid > now + 5000 && mid < at; if (exact) at = mid;
        AlarmManager m = c.getSystemService(AlarmManager.class); PendingIntent p = PendingIntent.getBroadcast(c, 9, new Intent(c, Steps.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        try { if (exact) m.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p); else m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p); } catch (SecurityException e) { m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p); }
    }
    @Override public void onReceive(Context c, Intent i) { if (!allowed(c)) return; schedule(c); Recorder.refresh(c); PendingResult r = goAsync(); sample(c, r::finish); }
}
