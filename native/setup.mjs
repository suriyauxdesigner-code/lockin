// Turns the plain Capacitor project into the Lockin app. Run after "npx cap add android".
import fs from 'node:fs'; import sharp from 'sharp';
const A = 'android/app/src/main/', R = A + 'res/', J = A + 'java/com/suriya/lockin/', read = (f) => fs.readFileSync(f, 'utf8');
const edit = (f, ...p) => { let t = read(f); for (const [a, b] of p) { if (!t.includes(a)) throw new Error(f + ' has no ' + a); t = t.replace(a, () => b); } fs.writeFileSync(f, t); };
const write = (f, t) => { fs.mkdirSync(f.slice(0, f.lastIndexOf('/')), { recursive: true }); fs.writeFileSync(f, t); };
fs.rmSync(A + 'java', { recursive: true }); fs.mkdirSync(J, { recursive: true }); for (const f of fs.readdirSync('java')) fs.copyFileSync('java/' + f, J + f);

const uses = ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION', 'FOREGROUND_SERVICE', 'FOREGROUND_SERVICE_LOCATION', 'POST_NOTIFICATIONS', 'WAKE_LOCK', 'VIBRATE', 'CAMERA', 'USE_EXACT_ALARM', 'ACTIVITY_RECOGNITION', 'FOREGROUND_SERVICE_HEALTH', 'FOREGROUND_SERVICE_SYSTEM_EXEMPTED', 'USE_FULL_SCREEN_INTENT', 'RECEIVE_BOOT_COMPLETED', 'REQUEST_IGNORE_BATTERY_OPTIMIZATIONS'].map((p) => '    <uses-permission android:name="android.permission.' + p + '" />').join('\n');
edit(A + 'AndroidManifest.xml', ['    <!-- Permissions -->', uses + `
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" android:maxSdkVersion="32" />
    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <uses-feature android:name="android.hardware.location.gps" android:required="false" />
    <queries><intent><action android:name="android.intent.action.TTS_SERVICE" /></intent></queries>`],
  ['android:allowBackup="true"', 'android:allowBackup="false"'],
  ['            </intent-filter>', '            </intent-filter>\n            <meta-data android:name="android.app.shortcuts" android:resource="@xml/shortcuts" />'],
  ['        <provider', `        <service android:name=".TrackService" android:exported="false" android:foregroundServiceType="location" />
        <service android:name=".StepWatch" android:exported="false" android:foregroundServiceType="health" />
        <service android:name=".AlarmService" android:exported="false" android:foregroundServiceType="systemExempted" />
        <activity android:name=".AlarmActivity" android:exported="false" android:launchMode="singleInstance" android:excludeFromRecents="true" android:taskAffinity="" android:showWhenLocked="true" android:turnScreenOn="true" android:theme="@android:style/Theme.DeviceDefault.NoActionBar" />
        <receiver android:name=".Planner" android:exported="false"><intent-filter><action android:name="android.intent.action.BOOT_COMPLETED" /><action android:name="android.intent.action.MY_PACKAGE_REPLACED" /></intent-filter></receiver>
        <receiver android:name=".RestAlarm" android:exported="false" />
        <receiver android:name=".Steps" android:exported="false"><intent-filter><action android:name="android.intent.action.BOOT_COMPLETED" /><action android:name="android.intent.action.MY_PACKAGE_REPLACED" /></intent-filter></receiver>

        <provider`]);
const cut = (k, label, icon) => `  <shortcut android:shortcutId="${k}" android:enabled="true" android:icon="@drawable/ic_note" android:shortcutShortLabel="@string/go_${k}"><intent android:action="android.intent.action.VIEW" android:targetPackage="com.suriya.lockin" android:targetClass="com.suriya.lockin.MainActivity"><extra android:name="go" android:value="${k}" /></intent></shortcut>`;
write(R + 'xml/shortcuts.xml', '<?xml version="1.0" encoding="utf-8"?>\n<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">\n' + ['workout', 'run', 'food'].map((k) => cut(k)).join('\n') + '\n</shortcuts>\n');
edit(R + 'values/strings.xml', ['</resources>', '    <string name="go_workout">Workout</string>\n    <string name="go_run">Cardio</string>\n    <string name="go_food">Add food</string>\n</resources>']);

// Icons and the opening screen
const src = '../public/icons/mask-512.png'; for (const [d, s] of [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]) { const o = R + 'mipmap-' + d + '/'; await sharp(src).resize(Math.round(s * 2.25)).png().toFile(o + 'ic_launcher_foreground.png'); const r = Buffer.from(`<svg width="${s}" height="${s}"><circle cx="${s / 2}" cy="${s / 2}" r="${s / 2}"/></svg>`); await sharp(src).resize(s).composite([{ input: r, blend: 'dest-in' }]).png().toFile(o + 'ic_launcher.png'); fs.copyFileSync(o + 'ic_launcher.png', o + 'ic_launcher_round.png'); }
edit(R + 'values/ic_launcher_background.xml', ['#FFFFFF', '#141413']);
write(R + 'drawable/ic_note.xml', '<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24"><path android:fillColor="#FFFFFFFF" android:pathData="M6,6h3v12h-3zM2.5,9h2.5v6h-2.5zM15,6h3v12h-3zM19,9h2.5v6h-2.5zM9.5,10.75h5v2.5h-5z" /></vector>\n');
edit(R + 'values/styles.xml', ['<item name="android:background">@drawable/splash</item>', '<item name="windowSplashScreenBackground">#141413</item>\n        <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher_foreground</item>\n        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>']);
write(R + 'values/colors.xml', '<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="colorPrimary">#141413</color><color name="colorPrimaryDark">#141413</color><color name="colorAccent">#141413</color></resources>\n');

// Version and signing. The same key every time, so a new version installs over the old one.
const n = +process.env.BUILD || 1; edit('android/variables.gradle', ['minSdkVersion = 23', 'minSdkVersion = 26']);
edit('android/app/build.gradle', ['versionCode 1', 'versionCode ' + n], ['versionName "1.0"', 'versionName "1.' + n + '"'], ['    buildTypes {', "    buildFeatures { buildConfig true }\n    signingConfigs { release { storeFile file(System.getenv('KEYSTORE')); storePassword System.getenv('KEYPASS'); keyAlias 'lockin'; keyPassword System.getenv('KEYPASS') } }\n    buildTypes {"], ['            minifyEnabled false', '            signingConfig signingConfigs.release\n            minifyEnabled false'], ["    implementation project(':capacitor-android')", "    implementation project(':capacitor-android')\n    implementation \"androidx.core:core:$androidxCoreVersion\""]);
