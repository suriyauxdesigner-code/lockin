package com.suriya.lockin;

import android.content.Context;
import android.media.*;
import android.os.Bundle;
import android.speech.tts.*;
import java.util.*;

/** Reads text aloud. Music gets quieter while it speaks. */
class Voice {
    private static TextToSpeech tts; private static boolean ready; private static int n = 0;
    private static final Map<String, Runnable> ends = new HashMap<>(); private static final List<Runnable> waiting = new ArrayList<>();
    static synchronized void say(Context c, String text, float rate, Runnable done) {
        Context app = c.getApplicationContext(); Runnable go = () -> speak(app, text, rate, done);
        if (ready) { go.run(); return; } waiting.add(go);
        if (tts == null) tts = new TextToSpeech(app, s -> { synchronized (Voice.class) { ready = s == TextToSpeech.SUCCESS; if (ready) { Locale l = new Locale("en", "IN"); tts.setLanguage(tts.isLanguageAvailable(l) >= 0 ? l : Locale.ENGLISH); for (Runnable r : waiting) r.run(); } else tts = null; waiting.clear(); } });
    }
    private static void speak(Context c, String text, float rate, Runnable done) {
        AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        AudioAttributes at = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
        AudioFocusRequest f = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(at).build(); am.requestAudioFocus(f);
        String id = "v" + ++n; ends.put(id, () -> { am.abandonAudioFocusRequest(f); if (done != null) done.run(); });
        tts.setAudioAttributes(at); tts.setSpeechRate(rate);
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            public void onStart(String i) { } public void onDone(String i) { end(i); } public void onError(String i) { end(i); } @Override public void onStop(String i, boolean b) { end(i); }
        });
        tts.speak(text, TextToSpeech.QUEUE_ADD, new Bundle(), id);
    }
    private static synchronized void end(String id) { Runnable r = ends.remove(id); if (r != null) r.run(); }
    static synchronized void hush() { waiting.clear(); if (tts != null && ready) tts.stop(); }
}
