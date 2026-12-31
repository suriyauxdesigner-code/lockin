import { signal } from '@preact/signals';
import { all, one, put, iso, at, shift, keep, kept, newId } from './store.js';
import { exercise, groups, isTimed, isBody, jump, GROUPS } from './data/guides.js';
import { LB, targetsFor } from './body.js';
import { add } from './data/foods.js';

export const sel = signal(iso()); // the day being looked at
export const me = () => (one('me', 'me') || { data: {} }).data;
export const setMe = (x) => put('me', 'me', { ...me(), ...x });
export const targets = () => ({ kcal: 2000, p: 100, c: 250, f: 65, water: 2500, ...(me().targets || {}) });
export const n0 = (x) => Math.round(x || 0).toLocaleString('en-IN');
export const n1 = (x) => (Math.round((x || 0) * 10) / 10).toLocaleString('en-IN');
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const dayName = (s) => DAY[at(s).getDay()];
export const month = (y, m) => MON[m] + ' ' + y;
export const short = (s) => { const d = at(s); return d.getDate() + ' ' + MON[d.getMonth()].slice(0, 3); };
export const long = (s) => dayName(s) + ', ' + at(s).getDate() + ' ' + MON[at(s).getMonth()];
export const ago = (s) => { const n = Math.round((at(iso()) - at(s)) / 864e5); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : n > 1 && n < 7 ? n + ' days ago' : short(s); };
export const clock = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
export const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

export const isLb = () => (me().units || {}).w === 'lb';
export const wUnit = () => (isLb() ? 'lb' : 'kg');
export const wNum = (kg) => Math.round(kg * (isLb() ? LB : 1) * 10) / 10;
// Everything the target formula needs, from the profile and the latest weight.
export const bodyNow = () => { const m = me(), w = weights(), l = w[w.length - 1], left = m.goalDate ? Math.max(1, Math.round((at(m.goalDate) - at(iso())) / 6048e5)) : m.weeks; return { goals: m.goals, sex: m.sex, age: m.age, height: m.height, weight: l ? l.data.kg : 65, goalKg: m.goalKg, weeks: left, activity: m.activity, days: plan() ? plan().per : 3 }; };
export const aim = () => targetsFor(bodyNow());
export const refresh = () => { const m = me(); if (m.manual || !m.height || !m.goals) return 0; const t = aim(), was = targets().kcal; setMe({ targets: { kcal: t.kcal, p: t.p, c: t.c, f: t.f, water: t.water } }); return t.kcal - was; };

// Workouts
export const workouts = () => all('workout').sort((a, b) => (a.data.start < b.data.start ? 1 : -1));
export const plan = () => { const p = me().plan; return p && p.days ? { ...p, week: p.days.map((d) => d.wd), per: p.roll ? 7 / p.roll.gap : p.days.length, often: p.roll ? 'Every other day' : plural(p.days.length, 'day') + ' a week', t: { id: p.tpl, n: p.n, weeks: p.weeks, days: p.days } } : null; };
const pos = (d) => (d + 6) % 7;
// Every other day: the workouts take turns, so wd is a place in the line instead of a weekday.
// The next one is due two days after the last. If that day has passed, it waits for you.
function turn(p) {
  const l = workouts().find((w) => w.data.run === p.run && w.date >= p.roll.from && p.days.some((d) => d.wd === w.data.di)), t = iso(), n = p.days.length;
  const i = l ? (p.days.findIndex((d) => d.wd === l.data.di) + 1) % n : (p.roll.first || 0) % n; let on = l ? shift(l.date, p.roll.gap) : p.roll.from;
  if (on < t) on = t; if (on === t && trained(t)) on = shift(t, 1); return { i, on };
}
// The next n sessions of the rotation, with their dates.
export const coming = (n, p = plan()) => { if (!p || !p.roll || !p.days.length) return []; const { i, on } = turn(p); return Array.from({ length: n }, (_, k) => { const x = (i + k) % p.days.length, s = shift(on, k * p.roll.gap), d = p.days[x]; return { ...d, ...(s === iso() ? tweaked(p, d.wd) : {}), tpl: p.tpl, run: p.run, di: d.wd, on: s, i: x }; }); };
// The first sensible day to start on: two days after the last workout, or today.
export const freeDay = () => { const l = workouts()[0], s = l ? shift(l.date, 2) : iso(); return s < iso() ? iso() : s; };
export const rolling = (days, from, first = 0) => ({ days: days.map((d, i) => ({ n: d.n, items: d.items, mins: d.mins, wd: i })), roll: { gap: 2, from, first } });
// Moves the next workout of the rotation to another day. The rest follow from there.
export const moveNext = (s) => { const p = plan(), { i } = turn(p); setMe({ tweak: null, plan: { ...me().plan, roll: { ...p.roll, from: s, first: i } } }); };
export const slotName = (wd) => { const p = plan(), d = p && p.days.find((x) => x.wd === wd); return p && p.roll ? (d ? d.n : 'New workout') : DAY[wd]; };
// Which planned workout is being done: the one in progress, or today's.
export const slotNow = () => { const p = plan(), l = live.value; if (!p) return null; if (l) return l.run === p.run && p.days.some((d) => d.wd === l.di) ? l.di : null; const d = nextUp(); return d && d.on === iso() ? d.di : null; };
// Each workout belongs to a weekday. This finds today's, or the next one coming up.
export function nextUp() { const p = plan(); if (!p || !p.days.length) return null; if (p.roll) { const { i, on } = turn(p), d = p.days[i]; return { ...d, ...(on === iso() ? tweaked(p, d.wd) : {}), tpl: p.tpl, run: p.run, di: d.wd, on }; } const t = at(iso()).getDay(); for (let i = 0; i < 8; i++) { const wd = (t + i) % 7, d = p.days.find((x) => x.wd === wd); if (d && !(i === 0 && trained(iso()))) return { ...d, ...(i === 0 ? tweaked(p, wd) : {}), tpl: p.tpl, run: p.run, di: wd, on: shift(iso(), i) }; } return null; }
// A change made for today only. The weekly plan stays as it is.
const tweaked = (p, wd) => { const t = me().tweak; return t && t.date === iso() && t.run === p.run && t.wd === wd ? { items: t.items, mins: t.mins || undefined } : {}; };
export const isToday = (d) => { const n = nextUp(); return !!(d && n && !d.mine && d.run === n.run && d.di === n.di && n.on === iso()); };
export const saveDay = (d, items) => { const was = me().tweak || null; setMe({ tweak: { date: iso(), run: d.run, wd: d.di, items } }); return () => setMe({ tweak: was }); };
// Changes one workout in the plan itself. Returns an undo.
export const changeDay = (fn, wd) => { const p = me().plan, was = p.days; setMe({ plan: { ...p, days: p.days.map((d) => (d.wd === wd ? { ...d, items: fn(d.items) } : d)) } }); return () => setMe({ plan: { ...me().plan, days: was } }); };
export const setDay = (wd, w) => { const p = me().plan, days = p.days.filter((d) => d.wd !== wd), t = me().tweak; if (w) days.push({ ...w, wd }); setMe({ tweak: t && t.wd === wd ? null : t || null, plan: { ...p, days: days.sort((a, b) => (p.roll ? a.wd - b.wd : pos(a.wd) - pos(b.wd))) } }); };
export const isTrainDay = (s) => { const p = plan(); if (p && p.roll) { if (!p.days.length) return false; const { on } = turn(p); return s >= on && Math.round((at(s) - at(on)) / 864e5) % p.roll.gap === 0; } return !!p && s >= p.start && p.week.includes(at(s).getDay()); };
export const weekNo = () => { const p = plan(); return p ? Math.min(p.t.weeks, Math.floor((at(iso()) - at(p.start)) / 6048e5) + 1) : 0; };
export const trained = (s) => all('workout').some((w) => w.date === s);
export const mondayOf = (s) => shift(s, -((at(s).getDay() + 6) % 7));
export function streak() { const got = new Set(all('workout').map((w) => mondayOf(w.date))); let m = mondayOf(iso()), n = 0; if (!got.has(m)) m = shift(m, -7); while (got.has(m)) { n++; m = shift(m, -7); } return n; }
export const runs = (ex) => workouts().map((w) => { const i = w.data.items.filter((x) => x.ex === ex).flatMap((x) => x.sets); return i.length ? { date: w.date, id: w.id, start: w.data.start, sets: i } : null; }).filter(Boolean);
export const topSet = (sets) => sets.reduce((a, b) => (!a || b.kg > a.kg || (b.kg === a.kg && b.reps > a.reps) ? b : a), null);
export const best = (ex) => topSet(runs(ex).flatMap((r) => r.sets));
export const rm = (s) => (s.reps === 1 ? s.kg : s.kg * (1 + Math.min(s.reps, 12) / 30));
export const setText = (e, s) => (isTimed(e) ? s.reps + ' s' + (s.kg ? ' · ' + n1(s.kg) + ' kg' : '') : s.kg ? n1(s.kg) + ' kg × ' + s.reps : s.reps + ' reps');
// Add weight only after every planned set reached its reps last time.
export function advise(item) {
  const e = exercise(item.ex), last = runs(item.ex)[0]; if (!last) return { kg: item.kg || 0, reps: item.reps, up: 0, last: null };
  const t = topSet(last.sets), hit = last.sets.length >= item.sets && last.sets.every((s) => s.reps >= item.reps && s.kg >= t.kg);
  if (isTimed(e)) return { kg: t.kg, reps: hit ? Math.min(item.reps + 5 * Math.ceil((Math.min(...last.sets.map((s) => s.reps)) - item.reps + 1) / 5), 120) : item.reps, up: 0, last };
  if (isBody(e) && !t.kg) return { kg: 0, reps: hit ? Math.min(Math.min(...last.sets.map((s) => s.reps)) + 1, 30) : item.reps, up: 0, last };
  const j = hit ? jump(e) : 0; return { kg: t.kg + j, reps: item.reps, up: j, last };
}
export function setsBy(days = 7) { const from = shift(iso(), -days + 1), o = Object.fromEntries(GROUPS.map((g) => [g, 0])); for (const w of all('workout')) if (w.date >= from) for (const i of w.data.items) for (const g of groups(exercise(i.ex))) o[g] += i.sets.length; return o; }
export const usedLifts = () => { const o = {}; for (const w of workouts()) for (const i of w.data.items) (o[i.ex] = o[i.ex] || []).push(w.date); return Object.entries(o).sort((a, b) => b[1].length - a[1].length).map(([ex, d]) => ({ ex, n: d.length, last: d[0] })); };
export const series = (ex) => runs(ex).slice().reverse().map((r) => ({ date: r.date, top: topSet(r.sets), vol: r.sets.reduce((s, x) => s + x.kg * x.reps, 0), id: r.id }));
export function stalled() { for (const l of usedLifts()) { const e = exercise(l.ex); if (isTimed(e) || isBody(e)) continue; const s = series(l.ex); if (s.length < 4) continue; const old = Math.max(...s.slice(0, -3).map((x) => rm(x.top))); if (Math.max(...s.slice(-3).map((x) => rm(x.top))) <= old + 0.01) return { ex: l.ex, since: s[s.length - 3].date }; } return null; }

// A workout in progress lives on this phone until it is finished.
export const live = signal(kept('lk-live'));
export const setLive = (x) => { live.value = x; keep('lk-live', x); };
export const editLive = (fn) => { const x = structuredClone(live.value); fn(x); setLive(x); };
export const makeItem = (i) => { const a = advise(i); return { ex: i.ex, goal: i.reps, sets: Array.from({ length: i.sets }, () => ({ kg: a.kg, reps: a.reps, done: false })) }; };
export const begin = (d) => setLive({ n: d.n, tpl: d.tpl || null, run: d.run || null, di: d.di ?? null, warm: !!d.warm, start: Date.now(), at: 0, items: d.items.map(makeItem) });
export function finish() {
  const l = live.value, items = l.items.map((i) => ({ ex: i.ex, sets: i.sets.filter((s) => s.done).map(({ kg, reps }) => ({ kg, reps })) })).filter((i) => i.sets.length);
  if (!items.length) { setLive(null); return null; }
  const bests = []; for (const i of items) { const e = exercise(i.ex), was = best(i.ex), t = topSet(i.sets); if (was && !isTimed(e) && (t.kg > was.kg || (t.kg === was.kg && t.reps > was.reps))) bests.push({ ex: i.ex, kg: t.kg, reps: t.reps, from: was.kg }); }
  const vol = Math.round(items.reduce((s, i) => (isTimed(exercise(i.ex)) ? s : s + i.sets.reduce((a, x) => a + x.kg * x.reps, 0)), 0)), id = newId();
  put('workout', id, { n: l.n, tpl: l.tpl, run: l.run, di: l.di, start: l.start, secs: Math.min(Math.round((Date.now() - l.start) / 1000), 4 * 3600), items, vol, bests, ...(l.warm ? { warm: true } : {}) }, iso(new Date(l.start)));
  setLive(null); return id;
}

// Food
export const MEALS = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];
export const mealNow = () => { const h = new Date().getHours(); return h < 11 ? 'Breakfast' : h < 16 ? 'Lunch' : h < 19 ? 'Snack' : 'Dinner'; };
export const eaten = (s) => all('food').filter((x) => x.date === s).sort((a, b) => a.data.t - b.data.t);
export const totals = (s) => add(eaten(s).map((x) => x.data.v));
export const loggedDays = (n) => { const o = []; for (let i = n; i >= 1; i--) { const s = shift(iso(), -i), l = eaten(s); o.push({ s, v: l.length ? add(l.map((x) => x.data.v)) : null }); } return o; };
export const metGoal = (v) => { const t = targets(); return v.p >= t.p * 0.95 && v.kcal <= t.kcal * 1.1 && v.kcal >= t.kcal * 0.8; };
const mark = (s) => { const v = totals(s); const m = v.kcal > 0 && metGoal(v), was = one('goal', s); if (v.kcal > 0 || was) { if (!was || was.data.met !== m) put('goal', s, { met: m }, s); } };
export const eat = (x, s = sel.value) => { const id = put('food', newId(), { t: Date.now(), ...x }, s); mark(s); return id; };
export const remark = mark;
export function recent(n = 14) { const o = new Map(); for (const x of all('food').sort((a, b) => b.data.t - a.data.t)) { const k = x.data.n + '|' + x.data.unit; if (!o.has(k)) o.set(k, x.data); if (o.size >= n) break; } return [...o.values()]; }
export const water = (s) => (one('water', s) || { data: { ml: 0 } }).data.ml;
export const drink = (ml, s = sel.value) => put('water', s, { ml: Math.max(0, water(s) + ml) }, s);
export const weights = () => all('weight').sort((a, b) => (a.date > b.date ? 1 : -1));
export const measures = () => all('measure').sort((a, b) => (a.date > b.date ? 1 : -1));
