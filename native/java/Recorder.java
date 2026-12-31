package com.suriya.lockin;

import android.annotation.SuppressLint;
import android.content.Context;
import com.google.android.gms.common.*;
import com.google.android.gms.fitness.*;
import com.google.android.gms.fitness.data.*;
import com.google.android.gms.fitness.request.LocalDataReadRequest;
import java.text.SimpleDateFormat;
import java.util.*;
import java.util.concurrent.TimeUnit;

/** A second source: Google Play services can keep the last 10 days of steps on the phone, even if Android closes Lockin. No account, nothing uploaded. */
class Recorder {
    private static final Map<String, Long> days = new TreeMap<>(); private static long asked = 0; private static boolean on = false;
    static boolean usable(Context c) { try { return GoogleApiAvailability.getInstance().isGooglePlayServicesAvailable(c, LocalRecordingClient.LOCAL_RECORDING_CLIENT_MIN_VERSION_CODE) == ConnectionResult.SUCCESS; } catch (RuntimeException e) { return false; } }
    @SuppressLint("MissingPermission") static synchronized void refresh(Context c) {
        long now = System.currentTimeMillis(); if (now - asked < 60000 || !usable(c)) return; asked = now;
        try {
            LocalRecordingClient k = FitnessLocal.getLocalRecordingClient(c.getApplicationContext()); if (!on) { on = true; k.subscribe(LocalDataType.TYPE_STEP_COUNT_DELTA).addOnFailureListener(e -> on = false); }
            Calendar q = Calendar.getInstance(); q.set(Calendar.HOUR_OF_DAY, 0); q.set(Calendar.MINUTE, 0); q.set(Calendar.SECOND, 0); q.set(Calendar.MILLISECOND, 0); q.add(Calendar.DATE, -8);
            k.readData(new LocalDataReadRequest.Builder().aggregate(LocalDataType.TYPE_STEP_COUNT_DELTA).bucketByTime(1, TimeUnit.DAYS).setTimeRange(q.getTimeInMillis(), now, TimeUnit.MILLISECONDS).build()).addOnSuccessListener(r -> {
                synchronized (Recorder.class) { for (LocalBucket b : r.getBuckets()) { long n = 0; for (LocalDataSet s : b.getDataSets()) for (LocalDataPoint p : s.getDataPoints()) n += p.getValue(LocalField.FIELD_STEPS).asInt(); if (n > 0) days.put(new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date(b.getStartTime(TimeUnit.MILLISECONDS))), n); } }
            });
        } catch (RuntimeException e) { /* the phone's own sensor still counts */ }
    }
    static synchronized Map<String, Long> merge(Map<String, Long> m) { for (Map.Entry<String, Long> e : days.entrySet()) m.merge(e.getKey(), e.getValue(), Math::max); return m; }
}
