package com.suriya.lockin;

import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.graphics.Insets;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.view.*;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle b) {
        SplashScreen.installSplashScreen(this); registerPlugin(LockinPlugin.class); super.onCreate(b);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false); getWindow().setStatusBarColor(Color.TRANSPARENT); getWindow().setNavigationBarColor(Color.TRANSPARENT); if (android.os.Build.VERSION.SDK_INT >= 29) getWindow().setNavigationBarContrastEnforced(false);
        // Keeps the app clear of the status bar, the navigation bar and the keyboard.
        ViewCompat.setOnApplyWindowInsetsListener(root(), (v, in) -> { Insets s = in.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()), k = in.getInsets(WindowInsetsCompat.Type.ime()); v.setPadding(s.left, s.top, s.right, Math.max(s.bottom, k.bottom)); return WindowInsetsCompat.CONSUMED; });
        android.content.SharedPreferences p = getSharedPreferences("look", MODE_PRIVATE); bars(p.getString("color", "#F5F5F3"), p.getBoolean("dark", false));
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) { @Override public void handleOnBackPressed() { WebView w = getBridge().getWebView(); if (w.canGoBack()) w.goBack(); else moveTaskToBack(true); } });
        jump(getIntent());
    }
    private View root() { return findViewById(android.R.id.content); }
    void bars(String color, boolean dark) {
        root().setBackgroundColor(Color.parseColor(color)); WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), root()); c.setAppearanceLightStatusBars(!dark); c.setAppearanceLightNavigationBars(!dark);
        getSharedPreferences("look", MODE_PRIVATE).edit().putString("color", color).putBoolean("dark", dark).apply();
    }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); jump(i); }
    private void jump(Intent i) { String g = i == null ? null : i.getStringExtra("go"); if (g != null && g.matches("[a-z]+")) { i.removeExtra("go"); getBridge().getWebView().loadUrl(getBridge().getServerUrl() + "/?go=" + g); } }
}
