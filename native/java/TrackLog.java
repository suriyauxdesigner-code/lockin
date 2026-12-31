package com.suriya.lockin;

import android.content.Context;
import android.content.SharedPreferences;
import java.io.*;
import java.util.ArrayList;

/** Every GPS reading, pause and resume, in order. Kept in a file, so nothing is lost if Android closes the app. */
class TrackLog {
    private static ArrayList<String> lines; private static FileWriter out;
    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("track", Context.MODE_PRIVATE); }
    private static File file(Context c) { return new File(c.getFilesDir(), "track.log"); }
    static synchronized ArrayList<String> all(Context c) {
        if (lines == null) { lines = new ArrayList<>(); try (BufferedReader r = new BufferedReader(new FileReader(file(c)))) { String l; while ((l = r.readLine()) != null) if (l.endsWith("]")) lines.add(l); } catch (IOException e) { /* nothing saved yet */ } }
        return lines;
    }
    static synchronized void add(Context c, String line) {
        all(c).add(line); try { if (out == null) out = new FileWriter(file(c), true); out.write(line + "\n"); out.flush(); } catch (IOException e) { /* still in memory */ }
    }
    static synchronized void clear(Context c) { try { if (out != null) out.close(); } catch (IOException e) { /* closing anyway */ } out = null; file(c).delete(); lines = new ArrayList<>(); }
}
