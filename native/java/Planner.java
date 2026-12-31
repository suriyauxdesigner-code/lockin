package com.suriya.lockin;

import android.app.*;
import android.content.*;
import java.text.NumberFormat;
import java.util.Locale;
import org.json.*;

/**
 * Reminders and alarms. The app works out what should come when and hands over a list for the next weeks; this keeps
 * it on the phone and wakes up for the next one, also with the app closed, without internet and after a restart.
 */
public class Planner extends BroadcastReceiver {
    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("plan", Context.MODE_PRIVATE); }
    static JSONArray items(Context c) { try { return new JSONArray(prefs(c).getString("items", "[]")); } catch (JSONException e) { return new JSONArray(); } }
    static void save(Context c, String items) { long now = System.currentTimeMillis(); prefs(c).edit().putString("items", items).putLong("n", now).putLong("a", now).apply(); arm(c); }
    private static PendingIntent pi(Context c, int code, String action, String item) { Intent i = new Intent(c, Planner.class).setAction(action); if (item != null) i.putExtra("item", item); return PendingIntent.getBroadcast(c, code, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT); }
    private static JSONObject next(Context c, String kind) { JSONArray l = items(c); long after = prefs(c).getLong(kind, 0); JSONObject b = null; for (int i = 0; i < l.length(); i++) { JSONObject o = l.optJSONObject(i); if (o != null && kind.equals(o.optString("k")) && o.optLong("at") > after && (b == null || o.optLong("at") < b.optLong("at"))) b = o; } return b; }
    static void arm(Context c) {
        AlarmManager m = c.getSystemService(AlarmManager.class); JSONObject n = next(c, "n"), a = next(c, "a"); PendingIntent pn = pi(c, 21, "note", null), pa = pi(c, 20, "alarm", null); m.cancel(pn); m.cancel(pa);
        if (n != null) try { m.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, n.optLong("at"), pn); } catch (SecurityException e) { m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, n.optLong("at"), pn); }
        if (a != null) ring(c, a.optLong("at"), pa); String z = prefs(c).getString("snooze", null); if (z != null) try { JSONObject o = new JSONObject(z); ring(c, Math.max(System.currentTimeMillis() + 1000, o.optLong("at")), pi(c, 22, "again", z)); } catch (JSONException e) { /* nothing to repeat */ }
    }
    private static void ring(Context c, long at, PendingIntent p) { AlarmManager m = c.getSystemService(AlarmManager.class); PendingIntent show = open(c, 23, "alarm"); try { m.setAlarmClock(new AlarmManager.AlarmClockInfo(at, show), p); } catch (SecurityException e) { m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p); } }
    static PendingIntent open(Context c, int code, String go) { return PendingIntent.getActivity(c, code, new Intent(c, MainActivity.class).setAction("go." + go).putExtra("go", go).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT); }
    /** Tries a reminder or an alarm a few seconds from now. */
    static void test(Context c, String kind, String item) { long at = System.currentTimeMillis() + 5000; if (kind.equals("a")) ring(c, at, pi(c, 24, "again", item)); else { try { show(c, new JSONObject(item)); } catch (JSONException e) { /* bad item */ } } }

    static void snooze(Context c, String item, int minutes) {
        try { JSONObject o = new JSONObject(item); long at = System.currentTimeMillis() + minutes * 60000L; o.put("at", at).put("round", o.optInt("round") + 1); prefs(c).edit().putString("snooze", o.toString()).apply(); arm(c);
            channel(c, "remind", "Reminders", NotificationManager.IMPORTANCE_DEFAULT); String t = android.text.format.DateFormat.getTimeFormat(c).format(new java.util.Date(at));
            c.getSystemService(NotificationManager.class).notify(31, new Notification.Builder(c, "remind").setSmallIcon(R.drawable.ic_note).setColor(0xFF141413).setContentTitle("Snoozed until " + t).setContentText(o.optString("t")).setOnlyAlertOnce(true).setGroup("quiet").setGroupAlertBehavior(Notification.GROUP_ALERT_SUMMARY).setTimeoutAfter(minutes * 60000L).addAction(new Notification.Action.Builder(null, "Turn off", pi(c, 25, "off", null)).build()).build());
        } catch (JSONException e) { /* bad item */ }
    }
    static void unsnooze(Context c) { prefs(c).edit().remove("snooze").apply(); c.getSystemService(AlarmManager.class).cancel(pi(c, 22, "again", null)); c.getSystemService(NotificationManager.class).cancel(31); }
    static void channel(Context c, String id, String name, int level) { NotificationChannel ch = new NotificationChannel(id, name, level); if (id.equals("alarm")) { ch.setSound(null, null); ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC); ch.setBypassDnd(true); } c.getSystemService(NotificationManager.class).createNotificationChannel(ch); }
    private static void show(Context c, JSONObject o) {
        String text = o.optString("s"); int goal = o.optInt("goal"); if (goal > 0) { long n = StepLog.today(c); if (n >= goal || n < goal * 0.4) return; text = NumberFormat.getInstance(new Locale("en", "IN")).format(goal - n) + " to go. A short walk gets you there."; }
        channel(c, "remind", "Reminders", NotificationManager.IMPORTANCE_DEFAULT); int id = 100 + Math.abs(o.optString("id").hashCode() % 900);
        c.getSystemService(NotificationManager.class).notify(id, new Notification.Builder(c, "remind").setSmallIcon(R.drawable.ic_note).setColor(0xFF141413).setContentTitle(o.optString("t")).setContentText(text).setStyle(new Notification.BigTextStyle().bigText(text)).setContentIntent(open(c, id, o.optString("go", "today"))).setAutoCancel(true).setTimeoutAfter(4 * 3600000L).build());
    }
    @Override public void onReceive(Context c, Intent i) {
        String a = String.valueOf(i.getAction()); long now = System.currentTimeMillis();
        if (a.equals("off")) { unsnooze(c); return; }
        if (a.equals("again")) { prefs(c).edit().remove("snooze").apply(); c.getSystemService(NotificationManager.class).cancel(31); AlarmService.start(c, i.getStringExtra("item")); return; }
        if (a.equals("alarm")) { JSONObject o = next(c, "a"); if (o != null && o.optLong("at") <= now + 2000) { prefs(c).edit().putLong("a", o.optLong("at")).apply(); AlarmService.start(c, o.toString()); } arm(c); return; }
        // A reminder is due, or the phone restarted: show what came up in the last two hours
        long from = Math.max(prefs(c).getLong("n", 0), now - 2 * 3600000L); JSONArray l = items(c); for (int k = 0; k < l.length(); k++) { JSONObject o = l.optJSONObject(k); if (o != null && "n".equals(o.optString("k")) && o.optLong("at") > from && o.optLong("at") <= now + 1500) show(c, o); }
        SharedPreferences.Editor e = prefs(c).edit().putLong("n", now + 1500); if (!a.equals("note")) e.putLong("a", Math.max(prefs(c).getLong("a", 0), now)); e.apply(); arm(c);
    }
}
