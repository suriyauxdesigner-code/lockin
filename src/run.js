import { batch, signal } from '@preact/signals';
import { call, native } from './native.js';
import { all, iso, keep, kept, newId, put, user } from './store.js';
import { weights } from './logic.js';

// Distances are metres, times are seconds. A point is [lat, lng, moving seconds, altitude or null, 1 after a break].
export const dist = (a, b) => { const r = Math.PI / 180, x = Math.sin(((b[0] - a[0]) * r) / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(((b[1] - a[1]) * r) / 2) ** 2; return 12742000 * Math.asin(Math.min(1, Math.sqrt(x))); };
export const km = (m) => (m / 1000).toFixed(2);
export const time = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), p = (x) => String(x).padStart(2, '0'); return (h ? h + ':' + p(Math.floor((s % 3600) / 60)) : Math.floor(s / 60)) + ':' + p(s % 60); };
export const paceOf = (m, s) => (m >= 20 && s > 0 ? s / (m / 1000) : 0);
export const pace = (p) => (p > 0 && p < 5999 ? time(p) : '–:––');
export const kmh = (m, s) => (m >= 20 && s > 0 ? (m / s) * 3.6 : 0);
export const KIND = { run: ['Run', 'running'], walk: ['Walk', 'walking'], ride: ['Ride', 'cycling'], tread: ['Treadmill', 'treadmill'] };
export const TYPES = [['run', 'Run'], ['walk', 'Walk'], ['ride', 'Cycle'], ['tread', 'Treadmill']];
// Rides and treadmills are read as speed, runs and walks as time per kilometre.
export const fast = (type) => type === 'ride' || type === 'tread';
export const rate = (type, m, s) => { if (!fast(type)) return pace(paceOf(m, s)); const v = kmh(m, s); return v ? v.toFixed(1) : '–'; };
export const rateU = (type) => (fast(type) ? 'km/h' : '/km');
export const lap = (type) => (type === 'ride' ? 5000 : 1000);
// max: faster than this is a GPS jump. v: usual speed. w: slowest speed that still counts as moving. Metres per second.
const GO = { run: { max: 8, v: 2.6, w: 1.2 }, walk: { max: 4, v: 1.3, w: 0.65 }, ride: { max: 25, v: 4.5, w: 1.6 } };
export const dayPart = (d, type) => { const h = new Date(d).getHours(); return (h < 5 ? 'Night' : h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : h < 21 ? 'Evening' : 'Night') + ' ' + KIND[type][0].toLowerCase(); };
export const moves = () => all('run').sort((a, b) => b.data.start - a.data.start);

// Squeezes a route into a short text, five decimals per point.
const num_ = (v) => { let x = v < 0 ? ~(v << 1) : v << 1, o = ''; while (x >= 32) { o += String.fromCharCode((32 | (x & 31)) + 63); x >>= 5; } return o + String.fromCharCode(x + 63); };
export const pack = (l) => { let a = 0, b = 0, o = ''; for (const p of l) { const x = Math.round(p[0] * 1e5), y = Math.round(p[1] * 1e5); o += num_(x - a) + num_(y - b); a = x; b = y; } return o; };
export const unpack = (t) => { const o = []; let i = 0, a = 0, b = 0; const nx = () => { let s = 0, r = 0, c; do { c = t.charCodeAt(i++) - 63; r |= (c & 31) << s; s += 5; } while (c >= 32); return r & 1 ? ~(r >> 1) : r >> 1; }; while (i < t.length) { a += nx(); b += nx(); o.push([a / 1e5, b / 1e5]); } return o; };
// Drops points that sit within 2.5 m of a straight line, so a long route stays small.
function thin(l, tol = 2.5) {
  if (l.length < 3) return l; const k = 111320, c = Math.cos((l[0][0] * Math.PI) / 180), P = l.map((p) => [p[1] * k * c, p[0] * k]), on = new Uint8Array(l.length), st = [[0, l.length - 1]]; on[0] = on[l.length - 1] = 1;
  while (st.length) { const [a, b] = st.pop(), [ax, ay] = P[a], dx = P[b][0] - ax, dy = P[b][1] - ay, q = dx * dx + dy * dy; let w = -1, m = tol; for (let i = a + 1; i < b; i++) { const t = q ? Math.max(0, Math.min(1, ((P[i][0] - ax) * dx + (P[i][1] - ay) * dy) / q)) : 0, d = Math.hypot(P[i][0] - ax - t * dx, P[i][1] - ay - t * dy); if (d > m) { m = d; w = i; } } if (w > 0) { on[w] = 1; st.push([a, w], [w, b]); } }
  return l.filter((_, i) => on[i]);
}
export const parts = (pts) => { const o = []; for (const p of pts) { if (!o.length || p[4]) o.push([]); o[o.length - 1].push(p); } return o; };
const along = (pts) => { let d = 0; return pts.map((p, i) => { if (i && !p[4]) d += dist(pts[i - 1], p); return d; }); };
const when = (pts, D, m) => { const i = D.findIndex((x) => x >= m); if (i < 0) return pts[pts.length - 1][2]; if (!i) return pts[0][2]; const a = D[i - 1], b = D[i]; return b === a ? pts[i][2] : pts[i - 1][2] + ((pts[i][2] - pts[i - 1][2]) * (m - a)) / (b - a); };
function smooth(pts) { const l = pts.map((p) => p[3]).filter((x) => x != null); if (l.length < pts.length * 0.6 || l.length < 12) return null; let last = l[0]; const f = pts.map((p) => (last = p[3] ?? last)); return f.map((_, i) => { const w = f.slice(Math.max(0, i - 7), i + 8).sort((a, b) => a - b); return w[w.length >> 1]; }); }
const climb = (a) => { let up = 0, low = a[0]; for (const x of a) { if (x > low + 5) { up += x - low; low = x; } else if (x < low) low = x; } return Math.round(up); };
export function splitsOf(pts, end, L = 1000, D = along(pts)) { const all_ = D[D.length - 1] || 0, o = []; let t = 0; for (let m = L; m <= all_; m += L) { const x = when(pts, D, m); o.push([L, Math.round(x - t)]); t = x; } const rest = all_ - o.length * L; if (rest > 50) o.push([Math.round(rest), Math.round(Math.max(1, (end ?? pts[pts.length - 1][2]) - t))]); return o; }
// Fastest stretch of a given length anywhere in the activity.
function fastest(pts, D, m) { if (D[D.length - 1] < m) return null; let b = Infinity; for (let i = 0; i < pts.length && D[i] + m <= D[D.length - 1]; i++) b = Math.min(b, when(pts, D, D[i] + m) - pts[i][2]); return Math.round(b); }
export const BESTS = [[1000, '1 km'], [5000, '5 km'], [10000, '10 km'], [21097, 'Half marathon']];
// Calories on top of what you burn at rest. Rides go by speed (Compendium of Physical Activities), treadmills by
// speed and incline (the ACSM walking and running formulas).
const MET = [[16, 4], [19, 6.8], [22.5, 8], [25.7, 10], [Infinity, 12]], kilos = () => { const w = weights(); return w.length ? w[w.length - 1].data.kg : 65; };
const beltKcal = (v, inc, s) => { const x = v / 0.06, g = inc / 100; return ((v < 7.5 ? 0.1 * x + 1.8 * x * g : 0.2 * x + 0.9 * x * g) * kilos() * s) / 12000; };
export const kcalOf = (type, m, s = 0, inc = 0) => { const v = kmh(m, s); return Math.round(type === 'tread' ? beltKcal(v, inc, s) : type === 'ride' ? (v ? (MET.find((x) => v < x[0])[1] - 1) * kilos() * (s / 3600) : 0) : (m / 1000) * kilos() * (type === 'run' ? 1 : 0.7)); };
export function summary(type, pts, secs, D = along(pts)) {
  const m = Math.round(D[D.length - 1] || 0), a = smooth(pts), n = Math.min(40, Math.floor(m / 100)), ps = [], al = [];
  for (let i = 0; i < n; i++) { const x = (m * i) / n, y = (m * (i + 1)) / n; ps.push(Math.round(paceOf(y - x, when(pts, D, y) - when(pts, D, x)))); if (a) al.push(Math.round(a[Math.max(0, D.findIndex((q) => q >= (x + y) / 2))])); }
  return { type, dist: m, secs: Math.round(secs), up: a ? climb(a) : null, kcal: kcalOf(type, m, secs), pl: type === 'tread' ? [] : parts(pts).filter((x) => x.length > 1).map((x) => pack(thin(x))), splits: pts.length > 1 ? splitsOf(pts, secs, lap(type), D) : [], ps, al, best: Object.fromEntries(BESTS.map(([k]) => [k, type === 'run' && pts.length > 1 ? fastest(pts, D, k) : null]).filter((x) => x[1])) };
}
export const bestRuns = (skip) => BESTS.map(([k, n]) => { const l = moves().filter((x) => x.id !== skip && x.data.best && x.data.best[k]).sort((a, b) => a.data.best[k] - b.data.best[k])[0]; return l ? { k, n, s: l.data.best[k], id: l.id, date: l.date } : null; }).filter(Boolean);

// One activity at a time. It is kept on the phone as you go, so a reload or a crash doesn't lose it.
export const track = signal(null); // null, or the activity in progress
export const gps = signal({ ok: null, acc: null, here: null }); // ok: null waiting, true, or the reason it failed
let id = null, lockd = null, saved = 0; const heard = new Set();
export const onSplit = (f) => { heard.add(f); return () => heard.delete(f); };
export const moving = (t, now = Date.now()) => t.acc + (t.st === 'on' ? Math.max(0, now - t.since) : 0);
const store = (force) => { if (force || Date.now() - saved > 4000) { saved = Date.now(); keep('lk-run', track.value); } };
const set = (x, force) => { track.value = { ...track.value, ...x }; store(force); };
const awake = async () => { try { if (!document.hidden && track.value && !lockd) { lockd = await navigator.wakeLock.request('screen'); lockd.addEventListener('release', () => { lockd = null; }); } } catch { /* not allowed */ } };
export function watch() { if (id != null || (track.value && (track.value.native || track.value.type === 'tread'))) return; if (!('geolocation' in navigator)) { gps.value = { ...gps.value, ok: 'none' }; return; } id = navigator.geolocation.watchPosition(fix, (e) => { if (e.code === 1) { gps.value = { ...gps.value, ok: 'denied' }; unwatch(true); } else if (gps.value.ok !== true) gps.value = { ...gps.value, ok: 'weak' }; }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 }); }
export function unwatch(force) { if (id != null && (force || !track.value)) { navigator.geolocation.clearWatch(id); id = null; } }
function fix({ coords: c }) { const now = Date.now(); gps.value = { ok: true, acc: c.accuracy, here: [c.latitude, c.longitude], at: now }; if (track.value && !track.value.native && track.value.type !== 'tread') take([c.latitude, c.longitude], c.accuracy, c.altitude != null && (c.altitudeAccuracy == null || c.altitudeAccuracy < 20) ? Math.round(c.altitude * 10) / 10 : null, now, c.speed); }
function take(p, acc, alt, now, speed) { const t = track.value, x = step(t, p, acc, alt, now, t.seen || now, speed), L = lap(t.type), a = Math.floor(t.dist / L), b = x && x.pts ? Math.floor(x.dist / L) : a; set({ ...x, seen: now }); if (b > a && !t.native) heard.forEach((f) => f(b, track.value)); }
// In the Android app the phone records every reading by itself, also while it is locked. This reads what is
// new since last time and works through it in order, so the result is the same as if the app had stayed open.
let busy = null;
export function pull() {
  if (busy || !track.value || !track.value.native) return busy || Promise.resolve();
  busy = (async () => { for (let more = true; more;) { const r = await call('since', { n: track.value.n }); more = r.more; if (!track.value) return; batch(() => { for (const i of r.items) replay(i); }); } store(true); })().catch(() => {}).finally(() => { busy = null; }); return busy;
}
function replay([k, ...v]) {
  const t = track.value; track.value = { ...t, n: t.n + 1 };
  if (k === 'p') halt(v[0]); else if (k === 'r') { if (t.st === 'pause') carry(v[0]); } else { const [lat, lng, acc, alt, speed, now] = v, z = idle(t, now, t.seen || now); if (z) track.value = { ...track.value, ...z }; gps.value = { ok: true, acc, here: [lat, lng], at: now }; take([lat, lng], acc, alt, now, speed); }
}
// GPS readings wander by a few metres, and adding up every wobble makes a route too long. So a new point
// counts only once you are clearly away from the last one: further when the signal is poor, or after a stop.
const far = (acc, st) => (st === 'auto' ? Math.max(16, Math.min(32, acc * 1.8)) : Math.max(9, Math.min(24, acc * 1.25)));
// Decides what one GPS reading means: ignore it, count it, or start a fresh line.
export function step(t, p, acc, alt, now, before, speed = null) {
  if (t.st === 'pause' || acc > 35) return null; const last = t.pts[t.pts.length - 1], sec = (s) => Math.round(moving(s, now) / 100) / 10;
  if (!last || t.brk) return { pts: [...t.pts, [p[0], p[1], sec(t), alt, last ? 1 : 0]], dist: t.dist, brk: false, move: now, bad: 0 };
  const d = dist(last, p), dt = Math.max(0.5, (now - t.move) / 1000); if (d < far(acc, t.st) || (speed != null && speed >= 0 && speed < 0.3 && d < 40)) return { need: far(acc, 'on') }; // standing still, or GPS wobble
  if (d / dt > GO[t.type].max) return t.bad < 4 ? { bad: t.bad + 1 } : { pts: [...t.pts, [p[0], p[1], sec(t), alt, 1]], dist: t.dist, move: now, bad: 0 };
  const gap = (now - before) / 1000, up = t.st === 'auto' ? { st: 'on', since: now - Math.min(dt, d / GO[t.type].v) * 1000 } : {}, s = { ...t, ...up };
  return { ...up, pts: [...t.pts, [p[0], p[1], sec(s), alt, 0]], dist: t.dist + d, move: now, bad: 0, gap: t.gap + (gap > 20 ? Math.round(gap) : 0) };
}
// Stops the clock at a red light: readings keep coming, but you haven't got anywhere for a while.
export function idle(t, now, seen) { return t.auto && t.st === 'on' && t.pts.length > 1 && now - seen < 6000 && now - t.move > Math.max(12, (t.need || 9) / GO[t.type].w) * 1000 ? { st: 'auto', acc: t.acc + Math.max(0, t.move - t.since) } : null; }
setInterval(() => { const t = track.value; if (!t) return; if (t.native) { if (!document.hidden) pull(); return; } if (t.type === 'tread') { const k = Math.floor(distOf(t) / 1000); if (k > (t.km || 0)) { set({ km: k }, true); heard.forEach((f) => f(k, track.value)); } return; } const x = idle(t, Date.now(), gps.value.at || 0); if (x) set(x, true); }, 1000);
// Treadmill: there is no GPS indoors, so distance is the belt's speed times the time at that speed. It needs only
// the clock, which is why it stays right with the phone locked.
const belt = (t, now) => { const s = Math.max(0, moving(t, now) / 1000 - t.mark); return { m: (t.v / 3.6) * s, k: beltKcal(t.v, t.inc, s), s }; };
export const distOf = (t, now = Date.now()) => t.dist + (t.type === 'tread' ? belt(t, now).m : 0);
export const kcalNow = (t, now = Date.now()) => (t.type === 'tread' ? Math.round(t.kc + belt(t, now).k) : kcalOf(t.type, t.dist, moving(t, now) / 1000));
export function setBelt(v, inc) { const t = track.value, now = Date.now(), b = belt(t, now), mark = t.mark + b.s, l = t.segs[t.segs.length - 1], dist = t.dist + b.m, up = t.up + b.m * (t.inc / 100); keep('lk-belt', { v, inc }); set({ v, inc, dist, up, kc: t.kc + b.k, mark, segs: l[0] >= mark - 3 ? [...t.segs.slice(0, -1), [l[0], l[1], v, inc]] : [...t.segs, [mark, dist, v, inc]] }, true); }
export const beltSplits = (t, now = Date.now()) => { const s = moving(t, now) / 1000, pts = [...t.segs.map((x) => [0, 0, x[0], null, 0]), [0, 0, s, null, 0]]; return splitsOf(pts, s, 1000, [...t.segs.map((x) => x[1]), distOf(t, now)]); };
function beltDone(t, secs, m) { const real = distOf(t), k = m && real ? m / real : 1, D = [...t.segs.map((x) => x[1] * k), real * k], pts = [...t.segs.map((x) => [0, 0, x[0], null, 0]), [0, 0, secs, null, 0]], b = belt(t); return { ...summary('tread', pts, secs, D), up: Math.round((t.up + b.m * (t.inc / 100)) * k), kcal: Math.round((t.kc + b.k) * k), inc: Math.max(...t.segs.map((x) => x[3])) }; }
const phoneStart = (t, cont) => call('start', { type: t.type, auto: t.auto, voice: kept('lk-run-voice') !== 0, start: t.start, cont: !!cont });
export function begin(type, auto, b) { const now = Date.now(); if (type === 'tread') { track.value = { type, auto: false, start: now, st: 'on', since: now, acc: 0, pts: [], dist: 0, gap: 0, up: 0, kc: 0, mark: 0, v: b.v, inc: b.inc, segs: [[0, 0, b.v, b.inc]], native: false }; keep('lk-belt', b); store(true); awake(); return; } track.value = { type, auto, start: now, st: 'on', since: now, acc: 0, pts: [], dist: 0, move: now, bad: 0, gap: 0, brk: false, seen: now, n: 0, native }; store(true); awake(); if (native) { unwatch(true); phoneStart(track.value).then(pull).catch(() => { if (track.value) { track.value = { ...track.value, native: false }; watch(); } }); } else watch(); }
const halt = (now) => { const t = track.value; if (!t || t.st === 'pause') return; set({ st: 'pause', acc: moving(t, now) }, true); }, carry = (now) => set({ st: 'on', since: now, move: now, seen: now, brk: true }, true);
export function pause() { const t = track.value; if (t && t.native) call('pause').then(pull).catch(() => halt(Date.now())); else halt(Date.now()); }
export function resume() { const t = track.value; awake(); if (t && t.native) call('resume').then(() => setTimeout(pull, 60)).catch(() => {}); else { carry(Date.now()); watch(); } }
export function drop() { if (track.value && track.value.native) call('stop').catch(() => {}); track.value = null; keep('lk-run', null); if (lockd) { lockd.release(); lockd = null; } unwatch(); }
export function finish(m) { const t = track.value, secs = moving(t) / 1000, id_ = newId(); put('run', id_, { ...(t.type === 'tread' ? beltDone(t, secs, m) : summary(t.type, t.pts, secs)), n: dayPart(t.start, t.type), start: t.start, total: Math.round((Date.now() - t.start) / 1000), gap: t.gap, by: t.type === 'tread' ? 'belt' : 'gps' }, iso(new Date(t.start))); drop(); return id_; }
// Pace over roughly the last 25 seconds.
export function nowRate(t) { const none = rate(t.type, 0, 0); if (t.st !== 'on' || t.pts.length < 3) return none; const l = t.pts, e = l[l.length - 1]; if (moving(t) / 1000 - e[2] > 12) return none; let i = l.length - 1, d = 0; while (i > 0 && !l[i][4] && e[2] - l[i][2] < 25) { d += dist(l[i - 1], l[i]); i--; } return rate(t.type, d, e[2] - l[i][2]); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (track.value) store(true); } else { awake(); pull(); } });
addEventListener('pagehide', () => track.value && store(true));
user.subscribe((u) => { if (u && !track.value) { const t = kept('lk-run'); if (t && t.pts && Date.now() - t.start < 864e5) { track.value = t; if (t.native) pull().then(() => call('ready')).then((r) => { const q = track.value; if (q && !r.on && q.st !== 'pause') phoneStart(q, true); }).catch(() => {}); if (t.st !== 'pause') { watch(); awake(); } } else if (t) keep('lk-run', null); } else if (u === null && track.value) drop(); });

// A GPX file from a watch or another app.
export function gpx(text) {
  const x = new DOMParser().parseFromString(text, 'text/xml'), l = [...x.getElementsByTagName('*')].filter((e) => e.localName === 'trkpt'), get = (e, n) => { const c = [...e.children].find((q) => q.localName === n); return c ? c.textContent : null; };
  const raw = l.map((e) => ({ p: [+e.getAttribute('lat'), +e.getAttribute('lon')], t: Date.parse(get(e, 'time')) / 1000, a: get(e, 'ele') })).filter((q) => Number.isFinite(q.p[0]) && Number.isFinite(q.p[1])); if (raw.length < 2 || !Number.isFinite(raw[0].t)) throw new Error('This file has no timed route in it.');
  const pts = []; let s = 0; raw.forEach((q, i) => { if (i) { const dt = q.t - raw[i - 1].t, d = dist(raw[i - 1].p, q.p); if (!(dt > 0)) return; if (dt < 12 || d / dt > 0.4) s += dt; } pts.push([q.p[0], q.p[1], s, q.a == null ? null : +q.a, 0]); });
  const m = along(pts)[pts.length - 1], type = m / s > 4.8 ? 'ride' : m / s > 2 ? 'run' : 'walk', start = raw[0].t * 1000; return { data: { ...summary(type, pts, s), n: dayPart(start, type), start, total: Math.round(raw[raw.length - 1].t - raw[0].t), by: 'file' }, date: iso(new Date(start)) };
}
