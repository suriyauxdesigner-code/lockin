import { signal } from '@preact/signals';
// Lockin also runs as an Android app: the same screens inside a small shell (see /native). In a browser this
// file does nothing. In the app it hands tracking, voice, sharing and the screen to the phone.
const C = window.Capacitor;
export const native = !!(C && C.isNativePlatform && C.isNativePlatform());
export const call = (m, o = {}) => (native ? C.nativePromise('Lk', m, o) : Promise.reject(new Error('Not in the app')));
export const APK = 'https://github.com/suriyauxdesigner-code/lockin/releases/latest/download/lockin.apk', NEED = 4;
export const android = /Android/i.test(navigator.userAgent);
export const phone = signal(null); // what the app shell reports: version, permissions, battery setting
export const check = () => (native ? call('ready').then((x) => { phone.value = x; return x; }).catch(() => null) : Promise.resolve(null));
export const openLink = (u) => { if (native) location.href = u; else window.open(u, '_blank', 'noopener'); };
const none = () => {}, b64 = (b) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(b); });
export async function saveFile(blob, name) {
  if (native) { await call('save', { name, mime: blob.type, data: await b64(blob) }); return; }
  const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
}
// The bars at the top and bottom of the phone take the colour of the screen.
export const bars = (dark, color = dark ? '#0B0B0A' : '#F5F5F3') => { if (native) call('bars', { dark, color }).catch(none); };
if (native) {
  document.documentElement.dataset.app = 'android';
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.rate = 1; } };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { cancel: () => call('hush').catch(none), speak: (u) => { if (u.text) call('speak', { text: u.text, rate: u.rate }).catch(none); } } });
  const held = new Set(), screen_ = () => call('awake', { on: held.size > 0 }).catch(none);
  Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { const l = { release: async () => { held.delete(l); await screen_(); }, addEventListener: none }; held.add(l); await screen_(); return l; } } });
  navigator.canShare = () => true;
  navigator.share = async ({ text, url, files }) => { const f = files && files[0]; await call('share', { text: [text, url].filter(Boolean).join(' ') || undefined, ...(f ? { name: f.name, mime: f.type, data: await b64(f) } : {}) }); };
  check(); document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
}
