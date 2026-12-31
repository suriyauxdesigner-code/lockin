package com.suriya.lockin;

/** The same rules as step() and idle() in src/run.js, so the notification and voice match the app. */
class TrackEngine {
    final boolean auto;
    /** The same table as GO in run.js: a GPS jump, usual speed and slowest speed, in metres per second. every: metres between spoken updates. */
    final double top, usual, slow; final int every;
    String st = "on";
    long since, acc = 0, move, seen;
    double lat, lng, dist = 0, need = 9, lastKmAt = 0;
    int pts = 0, bad = 0, kms = 0;
    boolean brk = false;

    TrackEngine(String type, boolean auto, long start) { boolean run = type.equals("run"), ride = type.equals("ride"); top = ride ? 25 : run ? 8 : 4; usual = ride ? 4.5 : run ? 2.6 : 1.3; slow = ride ? 1.6 : run ? 1.2 : 0.65; every = ride ? 5000 : 1000; this.auto = auto; since = move = seen = start; }

    static double metres(double a, double b, double c, double d) {
        double r = Math.PI / 180, x = Math.pow(Math.sin((c - a) * r / 2), 2) + Math.cos(a * r) * Math.cos(c * r) * Math.pow(Math.sin((d - b) * r / 2), 2);
        return 12742000 * Math.asin(Math.min(1, Math.sqrt(x)));
    }
    long moving(long now) { return acc + ("on".equals(st) ? Math.max(0, now - since) : 0); }
    private double far(double a, String s) { return "auto".equals(s) ? Math.max(16, Math.min(32, a * 1.8)) : Math.max(9, Math.min(24, a * 1.25)); }
    private void put(double a, double b, long now) { lat = a; lng = b; pts++; move = now; bad = 0; }

    /** Returns true when another full kilometre has just been covered. */
    boolean feed(double a, double b, double ac, Double speed, long now) {
        long before = seen; seen = now;
        if (auto && "on".equals(st) && pts > 1 && now - before < 6000 && now - move > Math.max(12, need / slow) * 1000) { acc += Math.max(0, move - since); st = "auto"; }
        if ("pause".equals(st) || ac > 35) return false;
        if (pts == 0 || brk) { put(a, b, now); brk = false; return false; }
        double d = metres(lat, lng, a, b), dt = Math.max(0.5, (now - move) / 1000.0);
        if (d < far(ac, st) || (speed != null && speed >= 0 && speed < 0.3 && d < 40)) { need = far(ac, "on"); return false; }
        if (d / dt > top) { if (bad < 4) bad++; else put(a, b, now); return false; }
        if ("auto".equals(st)) { st = "on"; since = now - Math.round(Math.min(dt, d / usual) * 1000); }
        dist += d; put(a, b, now);
        if ((int) (dist / every) > kms) { kms = (int) (dist / every); return true; }
        return false;
    }
    void pause(long now) { if (!"pause".equals(st)) { acc = moving(now); st = "pause"; } }
    void resume(long now) { if ("on".equals(st)) return; st = "on"; since = move = seen = now; brk = true; }
    /** Seconds the last kilometre took. */
    double split(long now) { double t = moving(now) / 1000.0, s = t - lastKmAt; lastKmAt = t; return s; }
}
