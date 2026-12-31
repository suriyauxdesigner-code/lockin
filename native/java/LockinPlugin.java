package com.suriya.lockin;

import android.Manifest;
import android.content.*;
import android.location.LocationManager;
import android.net.Uri;
import android.os.*;
import android.provider.*;
import android.util.Base64;
import android.view.WindowManager;
import androidx.core.content.*;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import java.io.*;
import java.util.ArrayList;
import org.json.*;

/** Everything the web part of Lockin asks the phone to do. */
@CapacitorPlugin(name = "Lk", permissions = {
    @Permission(alias = "location", strings = { Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.ACCESS_FINE_LOCATION }),
    @Permission(alias = "steps", strings = { "android.permission.ACTIVITY_RECOGNITION" }),
    @Permission(alias = "notes", strings = { "android.permission.POST_NOTIFICATIONS" })
})
public class LockinPlugin extends Plugin {
    private boolean has(String p) { return ContextCompat.checkSelfPermission(getContext(), p) == android.content.pm.PackageManager.PERMISSION_GRANTED; }
    private boolean notes() { return Build.VERSION.SDK_INT < 33 || has("android.permission.POST_NOTIFICATIONS"); }
    private JSObject state() {
        JSObject o = new JSObject(); LocationManager m = getContext().getSystemService(LocationManager.class); boolean g = false; try { g = m.isProviderEnabled(LocationManager.GPS_PROVIDER); } catch (RuntimeException e) { /* no GPS */ }
        o.put("version", BuildConfig.VERSION_CODE); o.put("on", TrackService.on); o.put("location", has(Manifest.permission.ACCESS_FINE_LOCATION)); o.put("notes", notes() && getContext().getSystemService(android.app.NotificationManager.class).areNotificationsEnabled()); o.put("full", Build.VERSION.SDK_INT < 34 || getContext().getSystemService(android.app.NotificationManager.class).canUseFullScreenIntent()); o.put("gps", g);
        o.put("free", getContext().getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(getContext().getPackageName())); return o;
    }
    @Override protected void handleOnResume() { RestAlarm.front = true; Steps.front(getContext(), true); } @Override protected void handleOnPause() { RestAlarm.front = false; Steps.front(getContext(), false); }
    @PluginMethod public void ready(PluginCall c) { c.resolve(state()); }
    @PluginMethod public void askRun(PluginCall c) { ArrayList<String> l = new ArrayList<>(); if (!has(Manifest.permission.ACCESS_FINE_LOCATION)) l.add("location"); if (!notes()) l.add("notes"); if (l.isEmpty()) c.resolve(state()); else requestPermissionForAliases(l.toArray(new String[0]), c, "asked"); }
    @PluginMethod public void askNotes(PluginCall c) { if (notes()) c.resolve(state()); else requestPermissionForAlias("notes", c, "asked"); }
    @PermissionCallback private void asked(PluginCall c) { c.resolve(state()); }

    @PluginMethod public void steps(PluginCall c) {
        Context x = getContext(); boolean ok = Steps.allowed(x); JSObject o = new JSObject(), d = new JSObject(); o.put("sensor", Steps.sensor(x) != null); o.put("allowed", ok);
        if (ok) { Steps.front(x, RestAlarm.front); Steps.schedule(x); if (c.getBoolean("watch") != null) StepWatch.set(x, c.getBoolean("watch", true), c.getInt("goal", 8000)); for (java.util.Map.Entry<String, Long> e : StepLog.days(x).entrySet()) d.put(e.getKey(), e.getValue()); }
        o.put("days", d); c.resolve(o);
    }
    @PluginMethod public void askSteps(PluginCall c) { if (Steps.allowed(getContext())) steps(c); else requestPermissionForAlias("steps", c, "askedSteps"); }
    @PermissionCallback private void askedSteps(PluginCall c) { steps(c); }

    @PluginMethod public void plan(PluginCall c) { Planner.save(getContext(), c.getArray("items", new JSArray()).toString()); c.resolve(); }
    @PluginMethod public void test(PluginCall c) { Planner.test(getContext(), c.getString("k", "n"), c.getObject("item", new JSObject()).toString()); c.resolve(); }
    @PluginMethod public void pickSound(PluginCall c) { Intent i = new Intent(android.media.RingtoneManager.ACTION_RINGTONE_PICKER).putExtra(android.media.RingtoneManager.EXTRA_RINGTONE_TYPE, android.media.RingtoneManager.TYPE_ALARM).putExtra(android.media.RingtoneManager.EXTRA_RINGTONE_SHOW_SILENT, false).putExtra(android.media.RingtoneManager.EXTRA_RINGTONE_SHOW_DEFAULT, true); String s = c.getString("sound"); if (s != null) i.putExtra(android.media.RingtoneManager.EXTRA_RINGTONE_EXISTING_URI, Uri.parse(s)); try { startActivityForResult(c, i, "picked"); } catch (ActivityNotFoundException e) { c.reject("No sound picker"); } }
    @ActivityCallback private void picked(PluginCall c, androidx.activity.result.ActivityResult r) { if (c == null) return; Uri u = r.getData() == null ? null : r.getData().getParcelableExtra(android.media.RingtoneManager.EXTRA_RINGTONE_PICKED_URI); JSObject o = new JSObject(); if (u != null) { o.put("sound", u.toString()); android.media.Ringtone q = android.media.RingtoneManager.getRingtone(getContext(), u); o.put("title", q == null ? "Chosen sound" : q.getTitle(getContext())); } c.resolve(o); }

    @PluginMethod public void start(PluginCall c) {
        if (!has(Manifest.permission.ACCESS_FINE_LOCATION)) { c.reject("Location is not allowed"); return; }
        boolean cont = c.getBoolean("cont", false); if (!cont) TrackLog.clear(getContext());
        TrackLog.prefs(getContext()).edit().putBoolean("active", true).putString("type", c.getString("type", "run")).putBoolean("auto", c.getBoolean("auto", true)).putBoolean("voice", c.getBoolean("voice", true)).putLong("start", c.getLong("start", System.currentTimeMillis())).commit();
        go(c, cont ? "cont" : "start");
    }
    private void go(PluginCall c, String a) { try { ContextCompat.startForegroundService(getContext(), TrackService.intent(getContext(), a)); c.resolve(); } catch (RuntimeException e) { c.reject(String.valueOf(e.getMessage())); } }
    @PluginMethod public void pause(PluginCall c) { go(c, "pause"); }
    @PluginMethod public void resume(PluginCall c) { go(c, "resume"); }
    @PluginMethod public void stop(PluginCall c) { TrackLog.prefs(getContext()).edit().putBoolean("active", false).commit(); getContext().stopService(TrackService.intent(getContext(), "stop")); getContext().getSystemService(android.app.NotificationManager.class).cancel(1); c.resolve(); }
    @PluginMethod public void since(PluginCall c) throws JSONException {
        ArrayList<String> l = TrackLog.all(getContext()); int n = c.getInt("n", 0), size = l.size(), to = Math.min(size, n + 3000); JSONArray a = new JSONArray(); for (int i = n; i < to; i++) a.put(new JSONArray(l.get(i)));
        JSObject o = new JSObject(); o.put("items", a); o.put("more", to < size); o.put("on", TrackService.on); c.resolve(o);
    }

    @PluginMethod public void speak(PluginCall c) { c.resolve(); Voice.say(getContext(), c.getString("text", ""), c.getFloat("rate", 1f), null); }
    @PluginMethod public void hush(PluginCall c) { Voice.hush(); c.resolve(); }
    @PluginMethod public void rest(PluginCall c) { RestAlarm.set(getContext(), c.getLong("at", 0L)); c.resolve(); }
    @PluginMethod public void awake(PluginCall c) { boolean on = c.getBoolean("on", false); getActivity().runOnUiThread(() -> { if (on) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); c.resolve(); }); }
    @PluginMethod public void bars(PluginCall c) { getActivity().runOnUiThread(() -> { ((MainActivity) getActivity()).bars(c.getString("color", "#F5F5F3"), c.getBoolean("dark", false)); c.resolve(); }); }
    @PluginMethod public void battery(PluginCall c) { try { getActivity().startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getContext().getPackageName()))); } catch (ActivityNotFoundException e) { getActivity().startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); } c.resolve(); }
    @PluginMethod public void settings(PluginCall c) { String w = c.getString("what", "app"); getActivity().startActivity(w.equals("notes") ? new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName()) : w.equals("full") && Build.VERSION.SDK_INT >= 34 ? new Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, Uri.parse("package:" + getContext().getPackageName())) : w.equals("gps") ? new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS) : new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName()))); c.resolve(); }

    @PluginMethod public void share(PluginCall c) {
        try {
            Intent i = new Intent(Intent.ACTION_SEND); String t = c.getString("text"), d = c.getString("data"); i.setType(d == null ? "text/plain" : c.getString("mime", "image/jpeg")); if (t != null) i.putExtra(Intent.EXTRA_TEXT, t);
            if (d != null) { File dir = new File(getContext().getCacheDir(), "share"); dir.mkdirs(); File f = new File(dir, clean(c.getString("name", "lockin.jpg"))); try (FileOutputStream o = new FileOutputStream(f)) { o.write(Base64.decode(d, Base64.DEFAULT)); } Uri u = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f); i.putExtra(Intent.EXTRA_STREAM, u); i.setClipData(ClipData.newRawUri("", u)); i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); }
            getActivity().startActivity(Intent.createChooser(i, null)); c.resolve();
        } catch (Exception e) { c.reject(String.valueOf(e.getMessage())); }
    }
    private static String clean(String s) { return s.replaceAll("[^A-Za-z0-9._-]", "-"); }
    @PluginMethod public void save(PluginCall c) {
        if (Build.VERSION.SDK_INT < 29) { share(c); return; }
        try {
            String mime = c.getString("mime", "application/octet-stream"); boolean pic = mime.startsWith("image/"); ContentValues v = new ContentValues(); v.put(MediaStore.MediaColumns.DISPLAY_NAME, clean(c.getString("name", "lockin"))); v.put(MediaStore.MediaColumns.MIME_TYPE, mime); v.put(MediaStore.MediaColumns.RELATIVE_PATH, pic ? "Pictures/Lockin" : "Download");
            Uri u = getContext().getContentResolver().insert(pic ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI : MediaStore.Downloads.EXTERNAL_CONTENT_URI, v); try (OutputStream o = getContext().getContentResolver().openOutputStream(u)) { o.write(Base64.decode(c.getString("data", ""), Base64.DEFAULT)); } c.resolve();
        } catch (Exception e) { c.reject(String.valueOf(e.getMessage())); }
    }
}
