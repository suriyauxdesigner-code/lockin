import { at, iso, newId, one, ready, rev, shift, user } from './store.js';
import { coming, eaten, isTrainDay, me, n1, plan, plural, setMe, targets, trained, water } from './logic.js';
import { goalOf } from './steps.js';
import { call, native } from './native.js';
// Reminders and alarms. This works out everything that should come in the next weeks and hands the list to the phone,
// which does the ringing. It runs again after every change, so a meal you logged isn't asked for.
export const MEAL_TIMES = { Breakfast: '09:00', Lunch: '13:30', Snack: '17:30', Dinner: '20:30' };
export const rem = () => { const r = me().remind || {}; return { alarms: r.alarms || [], workout: { on: false, time: '17:00', ...r.workout }, meals: { on: false, times: { ...MEAL_TIMES, ...(r.meals || {}).times }, skip: (r.meals || {}).skip || [], ...(r.meals ? { on: !!r.meals.on } : {}) }, water: { on: false, from: '09:00', to: '21:00', every: 2, ...r.water }, steps: { on: false, time: '19:00', ...r.steps }, weigh: { on: false, day: 1, time: '07:30', ...r.weigh } }; };
export const setRem = (x) => setMe({ remind: { ...rem(), ...x } });
export const newAlarm = () => ({ id: newId(), on: true, time: '05:30', mode: 'train', days: [1, 2, 3, 4, 5], label: '', snooze: 10, sound: null });
export const saveAlarm = (a) => { const l = rem().alarms, i = l.findIndex((x) => x.id === a.id); setRem({ alarms: i < 0 ? [...l, a] : l.map((x) => (x.id === a.id ? a : x)) }); };
export const dropAlarm = (id) => { const was = rem().alarms; setRem({ alarms: was.filter((x) => x.id !== id) }); return () => setRem({ alarms: was }); };
const mins = (t) => { const [h, m] = t.split(':'); return +h * 60 + +m; };
const when = (s, t) => { const d = at(s); d.setHours(0, typeof t === 'number' ? t : mins(t), 0, 0); return +d; };
export const time12 = (t) => new Date(2026, 0, 1, 0, mins(t)).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
// The workout on a given day, if there is one.
function workoutOn() { const p = plan(), m = {}; if (!p) return () => null; if (p.roll) { for (const d of coming(40)) m[d.on] = d; return (s) => m[s] || null; } return (s) => (isTrainDay(s) ? p.days.find((d) => d.wd === at(s).getDay()) || null : null); }
const rings = (a, s, w) => (a.mode === 'train' ? !!w(s) && !(s === iso() && trained(s)) : a.days.includes(at(s).getDay()));
export function nextRing(a) { const w = workoutOn(), now = Date.now(); for (let i = 0; i < 60; i++) { const s = shift(iso(), i), t = when(s, a.time); if (t > now && rings(a, s, w)) return { s, t }; } return null; }
export const alarmItem = (a, d) => ({ k: 'a', id: a.id, t: a.label || (a.mode === 'train' ? 'Time to train' : 'Alarm'), s: d ? d.n + ', ' + plural(d.items.length, 'exercise') : '', go: d ? 'workout' : 'today', snooze: a.snooze, sound: a.sound ? a.sound.uri : '' });
export const NOTE = { workout: (d) => ({ k: 'n', id: 'workout', t: d ? d.n + ' today' : 'Workout today', s: d ? plural(d.items.length, 'exercise') + ', about ' + d.mins + ' minutes.' : '', go: 'workout' }) };
export function schedule() {
  const r = rem(), w = workoutOn(), now = Date.now(), t0 = iso(), o = [], put = (s, t, x) => { const q = when(s, t); if (q > now) o.push({ at: q, ...x }); };
  for (let i = 0; i < 60; i++) { const s = shift(t0, i); for (const a of r.alarms) if (a.on && rings(a, s, w)) put(s, a.time, alarmItem(a, w(s))); }
  for (let i = 0; i < 14; i++) {
    const s = shift(t0, i), today = !i, d = w(s);
    if (r.workout.on && d && !(today && trained(s))) put(s, r.workout.time, NOTE.workout(d));
    if (r.meals.on) for (const m in r.meals.times) if (!r.meals.skip.includes(m) && !(today && eaten(s).some((x) => x.data.meal === m))) put(s, r.meals.times[m], { k: 'n', id: 'meal' + m, t: 'Log your ' + m.toLowerCase(), s: 'It’s quickest while you still remember it.', go: 'food' });
    if (r.water.on && !(today && water(s) >= targets().water)) for (let q = mins(r.water.from); q <= mins(r.water.to); q += r.water.every * 60) put(s, q, { k: 'n', id: 'water', t: 'Time for some water', s: 'Your goal is ' + n1(targets().water / 1000) + ' litres a day.', go: 'water' });
    if (r.steps.on) put(s, r.steps.time, { k: 'n', id: 'steps', t: 'Nearly at your step goal', s: '', go: 'steps', goal: goalOf() });
    if (r.weigh.on && at(s).getDay() === r.weigh.day && !(today && one('weight', s))) put(s, r.weigh.time, { k: 'n', id: 'weigh', t: 'Weekly weigh-in', s: 'Before breakfast gives the steadiest number.', go: 'weigh' });
  }
  return o.sort((a, b) => a.at - b.at);
}
if (native) {
  let sent = null, wait = 0; const send = () => { if (user.value && !ready.value) return; const l = user.value ? schedule() : [], k = JSON.stringify(l); if (k === sent) return; call('plan', { items: l }).then(() => { sent = k; }).catch(() => {}); }, soon = () => { clearTimeout(wait); wait = setTimeout(send, 1200); };
  rev.subscribe(soon); ready.subscribe(soon); user.subscribe((u) => { if (u !== undefined) soon(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) soon(); });
}
