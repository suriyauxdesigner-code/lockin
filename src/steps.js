import { signal } from '@preact/signals';
import { all, iso, one, put, ready, shift, user } from './store.js';
import { me, setMe } from './logic.js';
import { call, native } from './native.js';
// Steps come from the phone's own step sensor, which only the Android app can read. In a browser they are typed in.
// n is the phone's count and h is a number typed by hand. The higher one counts.
export const stepsOn = signal(null); // null until the phone answers, then { sensor, allowed }
const now = signal(0); // today's live count, shown before it is saved
export const goalOf = () => me().stepGoal || 8000;
export const setGoal = (g) => setMe({ stepGoal: g });
export const stepsOf = (s) => { const r = one('steps', s), n = r ? Math.max(r.data.n || 0, r.data.h || 0) : 0; return s === iso() ? Math.max(n, now.value) : n; };
export const typeSteps = (s, h) => put('steps', s, { ...((one('steps', s) || {}).data || {}), h }, s);
export const anySteps = () => all('steps').length > 0 || now.value > 0;
// A walking step is about 41% of your height.
export const stepKm = (n) => (n * (me().height || 168) * 0.414) / 1e5;
export const lastDays = (k) => Array.from({ length: k }, (_, i) => { const s = shift(iso(), i - k + 1); return { s, n: stepsOf(s) }; });
let saved = 0, busy = false;
export async function pullSteps(force) {
  if (!native || busy || !user.value || !ready.value) return; busy = true;
  try {
    const r = await call('steps', { watch: me().stepWatch !== false, goal: goalOf() }), t = iso(); stepsOn.value = { sensor: r.sensor, allowed: r.allowed }; if (!user.value) return;
    now.value = (r.days || {})[t] || 0; const due = force || Date.now() - saved > 120000; if (due) saved = Date.now();
    for (const [s, n] of Object.entries(r.days || {})) { const o = (one('steps', s) || {}).data || {}; if (n > (o.n || 0) && (due || s !== t)) put('steps', s, { ...o, n }, s); }
  } catch { /* an older app without steps */ } finally { busy = false; }
}
export const askSteps = () => call('askSteps').then(() => call('askNotes')).catch(() => {}).then(() => pullSteps(true));
if (native) { setInterval(() => { if (!document.hidden) pullSteps(); }, 5000); document.addEventListener('visibilitychange', () => pullSteps(true)); ready.subscribe((x) => { if (x) setTimeout(() => pullSteps(true), 300); }); user.subscribe((u) => { if (!u) now.value = 0; }); }
