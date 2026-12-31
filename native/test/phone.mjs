// Runs on an Android emulator: moves the pretend GPS with the screen off and checks what the app recorded.
import { _android } from 'playwright-core'; import { execSync } from 'node:child_process'; import fs from 'node:fs';
const P = 'com.suriya.lockin', wait = (s) => new Promise((r) => setTimeout(r, s * 1000)), out = [], bad = [];
const sh = (c) => { try { return execSync('adb ' + c, { encoding: 'utf8', maxBuffer: 5e7 }); } catch (e) { return String(e.stdout || '') + String(e.stderr || ''); } };
const ok = (n, c, x = '') => { const l = (c ? 'ok   ' : 'FAIL ') + n + ' ' + x; console.log(l); out.push(l); if (!c) bad.push(n); };
fs.mkdirSync('shots', { recursive: true }); const shot = (n) => fs.writeFileSync('shots/' + n + '.png', execSync('adb exec-out screencap -p', { maxBuffer: 5e7 }));
let lat = 13.0067; const fix = () => sh('emu geo fix 80.2574 ' + lat.toFixed(6) + ' 12'), move = async (s, v) => { for (let i = 0; i < s; i++) { const t = Date.now(); lat += v / 111320; fix(); await wait(Math.max(0, 1 - (Date.now() - t) / 1000)); } };
const top = () => /mWakefulness=Awake/.test(sh('shell dumpsys power'));
try {
  console.log(sh('install -r app.apk')); for (const x of ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION', 'POST_NOTIFICATIONS', 'ACTIVITY_RECOGNITION']) sh('shell pm grant ' + P + ' android.permission.' + x);
  sh('shell settings put secure location_mode 3'); sh('logcat -c'); sh('shell am start -W -n ' + P + '/.MainActivity'); await wait(2); shot('0-opening'); await wait(12);
  const [d] = await _android.devices(), web = await (await d.webView({ pkg: P }, { timeout: 60000 })).page(); await web.waitForFunction(() => window.Capacitor && document.querySelector('.hello,.tabs'), null, { timeout: 60000 }); shot('1-open');
  const call = (m, o = {}) => web.evaluate(([a, b]) => window.Capacitor.nativePromise('Lk', a, b), [m, o]); ok('opens the live app', /Lockin/.test(await web.innerText('body')), web.url()); const r = await call('ready'); ok('the phone answers', r.location && r.notes && r.gps, JSON.stringify(r));
  const st = await call('steps'); ok('steps answer', st.allowed === true, JSON.stringify(st)); await call('speak', { text: 'Hello' }); await call('bars', { dark: true, color: '#0B0B0A' }); await wait(1); shot('2-dark'); await call('bars', { dark: false, color: '#F5F5F3' });
  fix(); await call('start', { type: 'ride', auto: true, voice: true, start: Date.now() }); await move(15, 5); shot('3-tracking');
  // Lock the phone, unplug it and force deep sleep, for seven minutes
  sh('shell input keyevent 26'); await wait(2); ok('screen is off', !top()); sh('shell dumpsys battery unplug'); console.log(sh('shell dumpsys deviceidle force-idle')); await move(420, 5); const nt = sh('shell dumpsys notification --noredact'), title = (nt.match(/android\.title=String \(([\d.]+ km[^)]*)\)/) || [])[1]; ok('notification keeps counting', parseFloat(title) > 1.9, title); ok('still asleep', !top());
  await call('since', { n: 0 }).catch(() => 0); sh('shell dumpsys deviceidle unforce'); sh('shell dumpsys battery reset'); sh('shell input keyevent 224'); sh('shell wm dismiss-keyguard'); await wait(3); shot('4-back');
  let all = [], more = true; while (more) { const q = await call('since', { n: all.length }); all = all.concat(q.items); more = q.more; } const f = all.filter((x) => x[0] === 'f'); let gap = 0; for (let i = 1; i < f.length; i++) gap = Math.max(gap, f[i][6] - f[i - 1][6]); const m = (f[f.length - 1][1] - f[0][1]) * 111320; ok('every stretch recorded', gap < 15000 && m > 1900, f.length + ' readings, longest gap ' + gap / 1000 + ' s, ' + Math.round(m) + ' m');
  await call('pause'); await wait(1); ok('pause and carry on', (await call('since', { n: all.length })).items.some((x) => x[0] === 'p')); await call('resume'); await wait(1);
  // Android closes the app: tracking has to come back by itself
  const before = (await call('since', { n: 1e6 })).on; const pid = sh('shell pidof ' + P).trim(); sh('root'); await wait(3); sh('wait-for-device'); sh('shell kill -9 ' + pid); await move(25, 5); const after = sh('shell dumpsys activity services ' + P); ok('comes back after a crash', before && /TrackService/.test(after)); sh('shell am start -W -n ' + P + '/.MainActivity'); await wait(8);
  const web2 = await (await d.webView({ pkg: P }, { timeout: 60000 })).page(); await web2.waitForFunction(() => window.Capacitor, null, { timeout: 60000 }); const c2 = (m, o = {}) => web2.evaluate(([a, b]) => window.Capacitor.nativePromise('Lk', a, b), [m, o]); const s2 = await c2('since', { n: 0 }); ok('nothing lost', s2.items.length >= all.length, s2.items.length + ' readings'); await c2('stop'); await wait(2); ok('stops', !(await c2('ready')).on);
  await c2('rest', { at: Date.now() + 6000 }); sh('shell input keyevent 3'); await wait(11); ok('rest alarm', /Rest is over/.test(sh('shell dumpsys notification --noredact'))); shot('5-rest');
  sh('shell am start -W -n ' + P + '/.MainActivity --es go run'); await wait(4); shot('6-again');
  // No connection: the app still has to open
  sh('shell svc wifi disable'); sh('shell svc data disable'); await wait(5); sh('shell am force-stop ' + P); sh('shell am start -W -n ' + P + '/.MainActivity'); await wait(8); shot('7-offline'); const web3 = await (await d.webView({ pkg: P }, { timeout: 60000 })).page(); ok('opens without internet', (await web3.locator('.hello').count()) === 1, web3.url());
} catch (e) { bad.push('stopped'); out.push(String(e.stack || e)); console.log(e); try { shot('error'); } catch { /* no screen */ } }
fs.writeFileSync('shots/result.txt', out.join('\n') + '\n\n' + sh('logcat -d -t 6000').split('\n').filter((l) => /lockin|AndroidRuntime|Capacitor|FATAL/i.test(l)).slice(-250).join('\n')); process.exit(bad.length ? 1 : 0);
