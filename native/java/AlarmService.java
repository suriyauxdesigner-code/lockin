package com.suriya.lockin;

import android.app.*;
import android.content.*;
import android.content.pm.ServiceInfo;
import android.media.*;
import android.net.Uri;
import android.os.*;
import androidx.core.app.ServiceCompat;
import androidx.core.content.ContextCompat;
import org.json.*;

/** Rings: sound that grows louder, vibration, and a screen over the lock screen with Snooze and Stop. */
public class AlarmService extends Service {
    static volatile AlarmService now; String item = "{}"; private MediaPlayer mp; private PowerManager.WakeLock lock; private final Handler h = new Handler(Looper.getMainLooper()); private float vol = 0.15f;
    static void start(Context c, String item) { try { ContextCompat.startForegroundService(c, new Intent(c, AlarmService.class).putExtra("item", item)); } catch (RuntimeException e) { c.getSystemService(NotificationManager.class).notify(30, note(c, item)); } }
    JSONObject data() { try { return new JSONObject(item); } catch (JSONException e) { return new JSONObject(); } }
    int snoozeMinutes() { return Math.max(1, data().optInt("snooze", 10)); }
    @Override public IBinder onBind(Intent i) { return null; }
    private static PendingIntent act(Context c, int code, String a) { return PendingIntent.getService(c, code, new Intent(c, AlarmService.class).setAction(a), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT); }
    private static Notification note(Context c, String item) {
        JSONObject o; try { o = new JSONObject(item); } catch (JSONException e) { o = new JSONObject(); } Planner.channel(c, "alarm", "Alarms", NotificationManager.IMPORTANCE_HIGH);
        PendingIntent full = PendingIntent.getActivity(c, 26, new Intent(c, AlarmActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_USER_ACTION), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        return new Notification.Builder(c, "alarm").setSmallIcon(R.drawable.ic_note).setColor(0xFF141413).setContentTitle(o.optString("t", "Alarm")).setContentText(o.optString("s")).setCategory(Notification.CATEGORY_ALARM).setVisibility(Notification.VISIBILITY_PUBLIC).setOngoing(true).setContentIntent(full).setFullScreenIntent(full, true)
            .addAction(new Notification.Action.Builder(null, "Snooze", act(c, 27, "snooze")).build()).addAction(new Notification.Action.Builder(null, "Stop", act(c, 28, "stop")).build()).build();
    }
    @Override public int onStartCommand(Intent i, int f, int id) {
        String a = i == null ? "stop" : String.valueOf(i.getAction()); if (a.equals("stop")) { end(false); return START_NOT_STICKY; } if (a.equals("snooze")) { end(true); return START_NOT_STICKY; }
        item = i.getStringExtra("item") == null ? "{}" : i.getStringExtra("item"); now = this;
        try { ServiceCompat.startForeground(this, 30, note(this, item), Build.VERSION.SDK_INT >= 34 ? ServiceInfo.FOREGROUND_SERVICE_TYPE_SYSTEM_EXEMPTED : 0); } catch (RuntimeException e) { getSystemService(NotificationManager.class).notify(30, note(this, item)); }
        if (lock == null) { lock = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "lockin:alarm"); lock.setReferenceCounted(false); } lock.acquire(5 * 60000L); play(); h.removeCallbacksAndMessages(null); h.postDelayed(louder, 1500);
        h.postDelayed(() -> { if (data().optInt("round") < 3) end(true); else end(false); }, 3 * 60000L); return START_NOT_STICKY;
    }
    private final Runnable louder = new Runnable() { public void run() { vol = Math.min(1f, vol + 0.07f); if (mp != null) mp.setVolume(vol, vol); if (vol < 1f) h.postDelayed(this, 1500); } };
    private void play() {
        hush(); vol = 0.15f; String s = data().optString("sound"); Uri[] tries = { s.isEmpty() ? null : Uri.parse(s), RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM), RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE), RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION) };
        for (Uri u : tries) { if (u == null) continue; try { mp = new MediaPlayer(); mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()); mp.setDataSource(this, u); mp.setLooping(true); mp.prepare(); mp.setVolume(vol, vol); mp.start(); break; } catch (Exception e) { hush(); } }
        Vibrator v = getSystemService(Vibrator.class); if (v != null && v.hasVibrator()) v.vibrate(VibrationEffect.createWaveform(new long[] { 0, 500, 700 }, 1), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build());
    }
    private void hush() { if (mp != null) { try { mp.release(); } catch (RuntimeException e) { /* already gone */ } mp = null; } }
    boolean ringing() { return mp != null && mp.isPlaying(); }
    void end(boolean again) { if (again && now == this) Planner.snooze(this, item, snoozeMinutes()); stopForeground(STOP_FOREGROUND_REMOVE); getSystemService(NotificationManager.class).cancel(30); stopSelf(); }
    @Override public void onDestroy() { now = null; hush(); h.removeCallbacksAndMessages(null); Vibrator v = getSystemService(Vibrator.class); if (v != null) v.cancel(); if (lock != null && lock.isHeld()) lock.release(); AlarmActivity.close(); }
}
