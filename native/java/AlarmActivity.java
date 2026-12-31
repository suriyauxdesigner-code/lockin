package com.suriya.lockin;

import android.app.*;
import android.content.Intent;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.os.*;
import android.view.*;
import android.widget.*;
import java.lang.ref.WeakReference;
import org.json.JSONObject;

/** The ringing screen. It shows over the lock screen and turns the display on. */
public class AlarmActivity extends Activity {
    private static WeakReference<AlarmActivity> open = new WeakReference<>(null);
    static void close() { AlarmActivity a = open.get(); if (a != null) a.finishAndRemoveTask(); }
    private int dp(float x) { return Math.round(x * getResources().getDisplayMetrics().density); }
    private TextView text(String s, float size, int color, boolean bold) { TextView t = new TextView(this); t.setText(s); t.setTextSize(size); t.setTextColor(color); t.setGravity(Gravity.CENTER); t.setTypeface(Typeface.create("sans-serif-medium", bold ? Typeface.BOLD : Typeface.NORMAL)); return t; }
    private Button button(String s, int back, int color, Runnable go) { Button b = new Button(this); b.setText(s); b.setAllCaps(false); b.setTextSize(18); b.setTextColor(color); b.setStateListAnimator(null); b.setTypeface(Typeface.create("sans-serif-medium", Typeface.BOLD)); GradientDrawable g = new GradientDrawable(); g.setColor(back); g.setCornerRadius(dp(40)); b.setBackground(g); b.setOnClickListener(v -> go.run()); return b; }
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); AlarmService s = AlarmService.now; if (s == null) { finish(); return; } open = new WeakReference<>(this);
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); } else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON); getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); getWindow().setStatusBarColor(Color.BLACK); getWindow().setNavigationBarColor(Color.BLACK);
        JSONObject o = s.data(); LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); l.setBackgroundColor(Color.BLACK); l.setPadding(dp(24), dp(72), dp(24), dp(48)); l.setGravity(Gravity.CENTER_HORIZONTAL);
        TextClock c = new TextClock(this); c.setFormat12Hour("h:mm"); c.setFormat24Hour("H:mm"); c.setTextSize(96); c.setTextColor(Color.WHITE); c.setGravity(Gravity.CENTER); c.setTypeface(Typeface.create("sans-serif-medium", Typeface.NORMAL)); c.setLetterSpacing(-0.04f); l.addView(c, wide(0, -2)); l.addView(text(o.optString("t", "Alarm"), 24, Color.WHITE, true), wide(8, -2)); l.addView(text(o.optString("s"), 16, 0xFF9C9C96, false), wide(6, -2));
        l.addView(new View(this), new LinearLayout.LayoutParams(-1, 0, 1));
        if ("workout".equals(o.optString("go"))) l.addView(button("Start workout", 0xFF272725, Color.WHITE, () -> { AlarmService a = AlarmService.now; if (a != null) a.end(false); getSystemService(KeyguardManager.class).requestDismissKeyguard(this, null); startActivity(new Intent(this, MainActivity.class).putExtra("go", "workout").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP)); finish(); }), wide(12, dp(64)));
        l.addView(button("Snooze " + s.snoozeMinutes() + " min", 0xFF272725, Color.WHITE, () -> { AlarmService a = AlarmService.now; if (a != null) a.end(true); finish(); }), wide(12, dp(64))); l.addView(button("Stop", Color.WHITE, 0xFF141413, () -> { AlarmService a = AlarmService.now; if (a != null) a.end(false); finish(); }), wide(12, dp(72)));
        setContentView(l); if (Build.VERSION.SDK_INT >= 30) l.setOnApplyWindowInsetsListener((v, in) -> { Insets q = in.getInsets(WindowInsets.Type.systemBars()); v.setPadding(dp(24), q.top + dp(56), dp(24), q.bottom + dp(24)); return in; });
    }
    private LinearLayout.LayoutParams wide(int top, int height) { LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, height); p.topMargin = dp(top); return p; }
    @SuppressWarnings("deprecation") @Override public void onBackPressed() { /* use Snooze or Stop */ }
}
