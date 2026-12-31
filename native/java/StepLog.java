package com.suriya.lockin;

import android.content.*;
import android.provider.Settings;
import java.text.SimpleDateFormat;
import java.util.*;

/** Turns the phone's running step total into steps per day. */
class StepLog {
    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("steps", Context.MODE_PRIVATE); }
    private static SimpleDateFormat form() { return new SimpleDateFormat("yyyy-MM-dd", Locale.US); }
    static synchronized void feed(Context c, long total, long now) {
        SharedPreferences p = prefs(c); int boot = Settings.Global.getInt(c.getContentResolver(), "boot_count", 0); long last = p.getLong("last", -1), at = p.getLong("at", 0); SharedPreferences.Editor e = p.edit();
        // The sensor counts from the last restart. The first reading is only a starting point.
        if (last >= 0 && now >= at) for (Map.Entry<String, Long> x : split(at, now, boot != p.getInt("boot", boot) || total < last ? total : total - last).entrySet()) e.putLong("d" + x.getKey(), p.getLong("d" + x.getKey(), 0) + x.getValue());
        String old = form().format(new Date(now - 60L * 86400000)); for (String k : p.getAll().keySet()) if (k.startsWith("d2") && k.substring(1).compareTo(old) < 0) e.remove(k);
        e.putLong("last", total).putLong("at", now).putInt("boot", boot).apply();
    }
    /** Shares steps between days when no reading was taken around midnight. */
    static Map<String, Long> split(long from, long to, long n) {
        Map<String, Long> m = new TreeMap<>(); if (n <= 0) return m; long left = n, a = from; double all = Math.max(1, to - from);
        while (true) {
            Calendar q = Calendar.getInstance(); q.setTimeInMillis(a); q.set(Calendar.HOUR_OF_DAY, 0); q.set(Calendar.MINUTE, 0); q.set(Calendar.SECOND, 0); q.set(Calendar.MILLISECOND, 0); q.add(Calendar.DATE, 1); long end = q.getTimeInMillis(); String d = form().format(new Date(a));
            if (end > to) { if (left > 0) m.put(d, left); return m; }
            long x = Math.min(left, Math.round(n * ((end - a) / all))); if (x > 0) m.put(d, x); left -= x; a = end;
        }
    }
    static synchronized Map<String, Long> days(Context c) { Map<String, Long> m = new TreeMap<>(); for (Map.Entry<String, ?> e : prefs(c).getAll().entrySet()) if (e.getKey().startsWith("d2")) m.put(e.getKey().substring(1), (Long) e.getValue()); return m; }
}
