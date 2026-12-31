package com.suriya.lockin;

import android.content.*;
import android.provider.Settings;
import java.text.SimpleDateFormat;
import java.util.*;

/** Steps per day, and where the phone's own running total stood when it was last read. */
class StepLog {
    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("steps", Context.MODE_PRIVATE); }
    private static SimpleDateFormat form() { return new SimpleDateFormat("yyyy-MM-dd", Locale.US); }
    /** Notes a new total. Returns how many steps are new and the time of the reading before it, or null the first time. */
    static synchronized long[] read(Context c, long total, long now) {
        SharedPreferences p = prefs(c); int boot = Settings.Global.getInt(c.getContentResolver(), "boot_count", 0); long last = p.getLong("last", -1), at = p.getLong("at", 0);
        p.edit().putLong("last", total).putLong("at", Math.max(now, at)).putInt("boot", boot).apply();
        if (last < 0) return null; return new long[] { boot != p.getInt("boot", boot) || total < last ? total : total - last, Math.min(at, now) }; // the sensor starts again from zero when the phone restarts
    }
    static synchronized void add(Context c, long from, long to, long n) {
        SharedPreferences p = prefs(c); SharedPreferences.Editor e = p.edit(); for (Map.Entry<String, Long> x : split(from, to, n).entrySet()) e.putLong("d" + x.getKey(), p.getLong("d" + x.getKey(), 0) + x.getValue());
        String old = form().format(new Date(to - 60L * 86400000)); for (String k : p.getAll().keySet()) if (k.startsWith("d2") && k.substring(1).compareTo(old) < 0) e.remove(k); e.apply();
    }
    static long today(Context c) { return prefs(c).getLong("d" + form().format(new Date()), 0); }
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
