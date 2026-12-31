package com.suriya.lockin;

/**
 * Decides whether a few seconds of movement are walking or just a moving hand.
 * In real walking the phone turns once for every two steps, because your legs and arms take turns. When you shake
 * or wave the phone, it turns once per "step". Tuned on the MotionSense recordings of 24 people.
 */
class StepJudge {
    static final int WALK = 1, SHAKE = -1, UNSURE = 0;
    private static final double DT = 0.02; private static final int MAX = 400;
    private final double[] at = new double[MAX * 4], gt = new double[MAX * 4]; private final double[][] a = new double[3][MAX * 4], g = new double[3][MAX * 4]; private int na = 0, ng = 0;

    void clear() { na = ng = 0; }
    void accel(double ms, double x, double y, double z) { if (na < at.length) { at[na] = ms; a[0][na] = x; a[1][na] = y; a[2][na++] = z; } }
    void gyro(double ms, double x, double y, double z) { if (ng < gt.length) { gt[ng] = ms; g[0][ng] = x; g[1][ng] = y; g[2][ng++] = z; } }
    double seconds() { return na < 2 ? 0 : (at[na - 1] - at[0]) / 1000; }

    /** Even 50 Hz steps, whatever speed the phone delivers. */
    private static double[] even(double[] t, double[] v, int n, double from, int len) { double[] o = new double[len]; int j = 0; for (int i = 0; i < len; i++) { double q = from + i * DT * 1000; while (j < n - 2 && t[j + 1] < q) j++; double d = t[j + 1] - t[j]; o[i] = d <= 0 ? v[j] : v[j] + (v[j + 1] - v[j]) * Math.max(0, Math.min(1, (q - t[j]) / d)); } return o; }
    /** Strength of one rhythm, allowing for small changes of pace. */
    private static double band(double[] x, double f) {
        double best = 0, mean = 0; int n = x.length; for (double v : x) mean += v / n;
        for (double q : new double[] { .94, .97, 1, 1.03, 1.06 }) { double re = 0, im = 0; for (int i = 0; i < n; i++) { double w = (x[i] - mean) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1))), p = 2 * Math.PI * f * q * i * DT; re += w * Math.cos(p); im += w * Math.sin(p); } best = Math.max(best, re * re + im * im); } return best;
    }
    /** The time after which the movement repeats itself, in samples, and how exactly it does. */
    private static double[] repeat(double[] x) {
        int n = x.length, hi = Math.min(75, n * 2 / 3); double mean = 0, all = 1e-9; for (double v : x) mean += v / n; for (double v : x) all += (v - mean) * (v - mean);
        double[] r = new double[hi + 1]; for (int k = 0; k <= hi; k++) { double s = 0; for (int i = 0; i + k < n; i++) s += (x[i] - mean) * (x[i + k] - mean); r[k] = s / all * n / (n - k); }
        double top = 0; for (int k = 12; k < hi; k++) if (r[k] > r[k - 1] && r[k] >= r[k + 1]) top = Math.max(top, r[k]); if (top < 0.05) return new double[] { 0, 0 };
        for (int k = 12; k < hi; k++) if (r[k] > r[k - 1] && r[k] >= r[k + 1] && r[k] >= 0.85 * top) return new double[] { k, r[k] }; return new double[] { 0, 0 };
    }
    private static double spread(double[] x) { double m = 0, s = 0; for (double v : x) m += v / x.length; for (double v : x) s += (v - m) * (v - m) / x.length; return Math.sqrt(s); }

    int verdict() {
        if (na < 60 || seconds() < 2.3) return UNSURE; int n = Math.min(MAX, (int) (seconds() / DT)); double[][] e = new double[3][], w = new double[3][]; for (int k = 0; k < 3; k++) e[k] = even(at, a[k], na, at[0], n);
        double[] m = new double[n], s = new double[n]; for (int i = 0; i < n; i++) m[i] = Math.sqrt(e[0][i] * e[0][i] + e[1][i] * e[1][i] + e[2][i] * e[2][i]); for (int i = 0; i < n; i++) s[i] = (m[Math.max(0, i - 1)] + m[i] + m[Math.min(n - 1, i + 1)]) / 3;
        // Leave out the part after you stopped
        int end = n; while (end >= 25) { double[] tail = java.util.Arrays.copyOfRange(s, end - 25, end); if (spread(tail) > 0.5) break; end -= 12; } if (end < 115) return UNSURE; if (end < n) { n = end; s = java.util.Arrays.copyOf(s, n); }
        double sd = spread(s); if (sd < 0.6) return UNSURE;
        if (ng >= 60) {
            double[][] c = new double[3][3]; double rot = 0; for (int k = 0; k < 3; k++) { w[k] = even(gt, g[k], ng, at[0], n); double mean = 0; for (double v : w[k]) mean += v / n; for (int i = 0; i < n; i++) w[k][i] -= mean; }
            for (int p = 0; p < 3; p++) for (int q = 0; q < 3; q++) for (int i = 0; i < n; i++) c[p][q] += w[p][i] * w[q][i] / n; rot = Math.sqrt(c[0][0] + c[1][1] + c[2][2]);
            // The axis the phone turns around most
            double[] v = { 1, 0.9, 0.8 }; for (int t = 0; t < 40; t++) { double[] u = new double[3]; double l = 1e-12; for (int p = 0; p < 3; p++) { for (int q = 0; q < 3; q++) u[p] += c[p][q] * v[q]; l += u[p] * u[p]; } l = Math.sqrt(l); for (int p = 0; p < 3; p++) v[p] = u[p] / l; }
            double[] turn = new double[n]; for (int i = 0; i < n; i++) turn[i] = w[0][i] * v[0] + w[1][i] * v[1] + w[2][i] * v[2]; double[] r = repeat(turn);
            if (rot > 0.85 && r[1] > 0.3) {
                double T = r[0] * DT, f = 1 / T; if (T < 0.62 && 2 * T <= 1.45 && sd < 10 && band(turn, f / 2) > 0.2 * band(turn, f)) { T *= 2; f /= 2; } // quick steps on stairs
                if (T < 0.62 || T > 1.45 || sd > 17 || (T < 0.85 && sd < 5)) return SHAKE; // no one's stride is that quick or that hard
                return band(s, 2 * f) + band(s, 4 * f) >= 0.8 * (band(s, f) + band(s, 3 * f)) ? WALK : SHAKE;
            }
            if (sd > 3.6) return SHAKE;
        } else if (sd > 8) return SHAKE;
        double[] r = repeat(s); double P = r[0] * DT; if (r[1] < 0.3) return SHAKE; while (P > 0.75) P /= 2; return P >= 0.4 ? WALK : SHAKE;
    }
}
