import { useRef, useState } from 'preact/hooks';
import { all, at, del, iso, keep, kept, shift } from '../store.js';
import { ago, drink, eat, eaten, isTrainDay, live, me, mealNow, mondayOf, n0, n1, nextUp, plan, remark, setMe, setsBy, short, stalled, streak, targets, totals, trained, wNum, wUnit, water, weights, workouts } from '../logic.js';
import { back, buzz, go, sheet, tab, toast } from '../nav.jsx';
import { Btn, Food as Pic, Head, IB, Icon, Page, Ring, Switch, tap } from '../ui.jsx';
import { exercise } from '../data/guides.js';
import { moves } from '../run.js';
import { native } from '../native.js';
import { anySteps, goalOf, stepsOf } from '../steps.js';

// The cards on Today. People can hide them and change their order; new cards join at their usual place.
export const BLOCKS = [['glance', 'Today at a glance', 'What’s done and what’s left'], ['workout', 'Workout', 'Today’s or the next one'], ['quick', 'Quick log', 'Log things in one tap'], ['tip', 'Tip', 'From your own logs'], ['food', 'Food', 'Calories, protein, carbs, fat'], ['steps', 'Steps', 'Count and daily goal'], ['body', 'Water and weight', ''], ['cardio', 'Cardio', 'After a run, walk or ride'], ['week', 'This week', 'Your week in six numbers']];
export const layout = () => { const h = me().home || {}, ids = BLOCKS.map((b) => b[0]), l = (h.order || []).filter((k) => ids.includes(k)); ids.forEach((k, i) => { if (!l.includes(k)) l.splice(h.order ? Math.min(i, l.length) : l.length, 0, k); }); return { order: l, hide: (h.hide || []).filter((k) => ids.includes(k)) }; };
const eatNow = (x) => { const { t, ...f } = x, s = iso(), id = eat({ ...f, meal: mealNow() }, s); buzz([6, 30, 12]); toast(x.n + ' added', 'Undo', () => { del('food', id); remark(s); }); };

export function Glance({ s }) {
  const t = targets(), v = totals(s), ml = water(s), n = stepsOf(s), g = goalOf(), did = trained(s), l = [];
  if (did || (isTrainDay(s) && s >= iso())) l.push({ k: 'Workout', i: 'dumbbell', v: did ? 1 : 0, x: did ? 'Done' : 'To do', ok: did, left: 'your workout', go: () => { const w = workouts().find((q) => q.date === s); if (w) go('Summary', { id: w.id }); else if (nextUp()) go('Preview', { d: nextUp() }); } });
  l.push({ k: 'Calories', i: 'fire', v: v.kcal / t.kcal, x: n0(v.kcal), ok: v.kcal >= t.kcal * 0.9 && v.kcal <= t.kcal * 1.1, left: v.kcal < t.kcal ? n0(t.kcal - v.kcal) + ' kcal' : '', go: () => { tab.value = 'food'; } }, { k: 'Protein', i: 'egg', v: v.p / t.p, x: n0(v.p) + ' g', ok: v.p >= t.p * 0.95, left: n0(t.p - v.p) + ' g protein', go: () => { tab.value = 'food'; } });
  if (native || anySteps()) l.push({ k: 'Steps', i: 'steps', v: n / g, x: n >= 1e4 ? n1(n / 1000) + 'k' : n0(n), ok: n >= g, left: n0(g - n) + ' steps', go: () => go('Steps') });
  l.push({ k: 'Water', i: 'water', v: ml / t.water, x: +(ml / 1000).toFixed(2) + ' L', ok: ml >= t.water, left: +((t.water - ml) / 1000).toFixed(2) + ' L water', go: () => sheet('Water') });
  const done = l.filter((x) => x.ok).length, left = l.filter((x) => !x.ok && x.left).map((x) => x.left), now = s === iso();
  return <div class="card glance"><div><h3>{done === l.length ? 'Everything done' : done + ' of ' + l.length + ' done'}</h3>{now && left.length > 0 && <small>Still to go: {left.join(', ')}</small>}</div><div class="rings" style={{ '--n': l.length }}>{l.map((x) => <button key={x.k} aria-label={x.k + ', ' + x.x + (x.ok ? ', done' : '')} onClick={tap(x.go)}><Ring s={50} w={5} v={Math.min(1, x.v || 0)}><Icon i={x.ok ? 'check' : x.i} s={20} /></Ring><b>{x.x}</b><small>{x.k}</small></button>)}</div></div>;
}

// What someone usually eats at this time of day, most often first.
function usual() { const m = mealNow(), from = shift(iso(), -30), had = new Set(eaten(iso()).map((x) => x.data.n)), o = {}; for (const x of all('food')) if (x.date >= from && x.data.meal === m && !had.has(x.data.n)) { const q = (o[x.data.n] = o[x.data.n] || { n: 0, d: x.data }); q.n++; if (x.data.t > q.d.t) q.d = x.data; } return Object.values(o).filter((x) => x.n > 1).sort((a, b) => b.n - a.n).slice(0, 4).map((x) => x.d); }
export function Quick() {
  const m = mealNow(), w = weights(), l = usual(), B = ({ i, t, on }) => <button class="qk" onClick={tap(on)}><span class="tile"><Icon i={i} s={22} /></span><b>{t}</b></button>;
  return <div class="qks"><B i={{ Breakfast: 'coffee', Lunch: 'rice', Snack: 'apple', Dinner: 'dish' }[m]} t={m} on={() => go('AddFood', { meal: m })} />{l.map((x) => <button class="qk" key={x.n} aria-label={'Add ' + x.n + ', ' + n0(x.v.kcal) + ' kilocalories'} onClick={tap(() => eatNow(x))}><Pic slug={x.ph} s={44} /><b>{x.n}</b><small>{n0(x.v.kcal)} kcal</small></button>)}<B i="water" t="250 ml" on={() => { drink(250, iso()); toast('250 ml added', 'Undo', () => drink(-250, iso())); }} /><B i="run" t="Cardio" on={() => go('Track')} />{(!w.length || w[w.length - 1].date !== iso()) && <B i="scale" t="Weight" on={() => sheet('WeightSheet')} />}<B i="barcode" t="Scan" on={() => go('Scan', { meal: m })} /></div>;
}

// Tips come only from what someone logged. The first one that applies is shown; closing it brings the next.
function tips() {
  const h = new Date().getHours(), s = iso(), t = targets(), v = totals(s), ml = water(s), o = [], w = weights(), last = w[w.length - 1], g = goalOf(), n = stepsOf(s), foods = all('food'), left = Math.round(t.p - v.p), room = t.kcal - v.kcal;
  if (!foods.length) o.push({ k: 'first', i: 'food', t: 'Log your first meal', s: 'After a few days, Lockin can show what to eat more of.', a: 'Add food', go: () => go('AddFood', { meal: mealNow() }) });
  if (h >= 20 && foods.length > 5 && v.kcal < t.kcal * 0.5) o.push({ k: 'missed', i: 'dish', t: 'Did you miss logging something?', s: 'Only ' + n0(v.kcal) + ' of ' + n0(t.kcal) + ' kcal is logged today.', a: 'Add food', go: () => go('AddFood', { meal: mealNow() }) });
  if (h >= 12 && left >= 20 && foods.length) { const had = new Set(eaten(s).map((x) => x.data.n)), best = {}; for (const x of foods) if (x.date >= shift(s, -45) && x.data.v.p >= 8 && !had.has(x.data.n) && x.data.v.kcal <= Math.max(200, room)) best[x.data.n] = x.data; const b = Object.values(best).sort((a, c) => c.v.p / c.v.kcal - a.v.p / a.v.kcal)[0]; o.push({ k: 'protein', i: 'egg', t: left + ' g of protein to go', s: b ? 'Your usual ' + b.n + ' has about ' + Math.round(b.v.p) + ' g.' : 'Curd, dal, eggs or paneer would help you get there.', a: b ? 'Add ' + b.n : 'Add food', go: () => (b ? eatNow(b) : go('AddFood', { meal: mealNow() })) }); }
  if (h >= 16 && n > g * 0.4 && n < g) o.push({ k: 'steps', i: 'steps', t: n0(g - n) + ' steps to your goal', s: 'That’s about ' + Math.max(5, Math.round((g - n) / 110 / 5) * 5) + ' minutes of walking.', a: 'Start a walk', go: () => go('Track', { type: 'walk' }) });
  if (h >= 11 && h < 22 && t.water * Math.min(1, (h - 7) / 13) - ml >= 600) o.push({ k: 'water', i: 'water', t: 'Water is running behind', s: +(ml / 1000).toFixed(2) + ' of ' + +(t.water / 1000).toFixed(2) + ' litres so far.', a: 'Add 250 ml', go: () => { drink(250, s); toast('250 ml added', 'Undo', () => drink(-250, s)); } });
  const st = stalled(); if (st) o.push({ k: 'lift' + st.ex, i: 'dumbbell', t: exercise(st.ex).n + ' hasn’t moved since ' + short(st.since), s: 'Try one more set, or take a little weight off and build back up.', a: 'See the lift', go: () => go('Lift', { ex: st.ex }) });
  if (workouts().length > 3) { const b = setsBy(), z = Object.keys(b).find((k) => !b[k]); if (z) o.push({ k: 'muscle' + z, i: 'muscle', t: 'No ' + z.toLowerCase() + ' work in the last 7 days', s: 'One extra exercise next time keeps things balanced.', a: 'Pick one', go: () => { tab.value = 'train'; } }); }
  if (last && Math.round((at(s) - at(last.date)) / 864e5) >= 7) o.push({ k: 'weigh', i: 'scale', t: 'Last weighed ' + ago(last.date).toLowerCase(), s: 'Once a week is enough to see a trend.', a: 'Add weight', go: () => sheet('WeightSheet') });
  const m = me(), first = w[0]; if (m.goalKg && first && last && Math.abs(first.data.kg - last.data.kg) >= 1 && (last.data.kg - first.data.kg) * (m.goalKg - first.data.kg) > 0) { const more = Math.abs(m.goalKg - last.data.kg), there = (m.goalKg - last.data.kg) * (m.goalKg - first.data.kg) <= 0; o.push({ k: 'trend', i: 'chart', t: wNum(Math.abs(first.data.kg - last.data.kg)) + ' ' + wUnit() + ' closer to your goal', s: there ? 'You’ve reached it. Set a new one when you’re ready.' : 'Since ' + short(first.date) + '. ' + wNum(more) + ' ' + wUnit() + ' to go.', a: 'See the trend', go: () => go('BodyPage') }); }
  return o;
}
export function Tip() {
  const c = kept('lk-tips'), [off, set] = useState(c && c.d === iso() ? c.l : []), x = tips().find((q) => !off.includes(q.k)); if (!x || live.value) return null;
  return <div class="card tip" key={x.k}><div class="fx top0"><span class="tile"><Icon i={x.i} s={22} /></span><div class="g"><b>{x.t}</b><small>{x.s}</small></div><IB i="close" k="ghost" label="Next tip" onClick={() => { const l = [...off, x.k]; keep('lk-tips', { d: iso(), l }); set(l); }} /></div><Btn k="line" z="m" onClick={x.go}>{x.a}</Btn></div>;
}

export function ThisWeek() {
  const m = mondayOf(iso()), ws = workouts().filter((x) => x.date >= m).length, p = plan(), cs = moves().filter((x) => x.date >= m).reduce((a, x) => a + x.data.secs, 0), days = Array.from({ length: 7 }, (_, i) => shift(m, i)).filter((s) => s <= iso()), st = days.map(stepsOf).filter(Boolean), w = weights(), last = w[w.length - 1], old = last && w.filter((x) => x.date <= shift(last.date, -6)).pop(), d = old ? wNum(last.data.kg) - wNum(old.data.kg) : null, met = all('goal').filter((x) => x.date >= m), run = streak(), mi = Math.round(cs / 60);
  const S = ({ l, v, u, on }) => <button onClick={tap(on)}><small>{l}</small><b>{v}{u && <em> {u}</em>}</b></button>;
  return <><Head t="This week" a="Progress" onA={() => { tab.value = 'progress'; }} /><div class="card wk"><S l="Workouts" v={ws} u={p && !p.roll ? 'of ' + p.per : ''} on={() => go('History')} /><S l="Streak" v={run} u={run === 1 ? 'week' : 'weeks'} on={() => go('History')} /><S l="Cardio" v={mi < 60 ? mi : Math.floor(mi / 60) + ':' + String(mi % 60).padStart(2, '0')} u={mi < 60 ? 'min' : 'h'} on={() => go('Runs')} /><S l="Steps a day" v={st.length ? n0(st.reduce((a, x) => a + x, 0) / st.length) : '–'} on={() => go('Steps')} /><S l="Weight" v={d == null ? '–' : (d > 0 ? '+' : d < 0 ? '−' : '') + n1(Math.abs(d))} u={d == null ? '' : wUnit()} on={() => go('BodyPage')} /><S l="Food goal" v={met.filter((x) => x.data.met).length} u={'of ' + days.length + (days.length === 1 ? ' day' : ' days')} on={() => go('Nutrition')} /></div></>;
}

const RH = 68;
export function Arrange() {
  const { order, hide } = layout(), [dr, setDr] = useState(null), y0 = useRef(0), save = (x) => setMe({ home: { order, hide, ...x } }), list = dr ? dr.l : order;
  const down = (k) => (e) => { e.currentTarget.setPointerCapture(e.pointerId); y0.current = e.clientY; buzz(8); setDr({ k, from: order.indexOf(k), dy: 0, l: order }); };
  const move = (e) => { if (!dr) return; const dy = e.clientY - y0.current, to = Math.max(0, Math.min(order.length - 1, dr.from + Math.round(dy / RH))), l = order.filter((q) => q !== dr.k); l.splice(to, 0, dr.k); if (l.indexOf(dr.k) !== dr.l.indexOf(dr.k)) buzz(5); setDr({ ...dr, dy, l }); }, up = () => { if (dr) { save({ order: dr.l }); setDr(null); } };
  const nudge = (k, d) => { const i = order.indexOf(k), to = Math.max(0, Math.min(order.length - 1, i + d)), l = order.filter((q) => q !== k); l.splice(to, 0, k); save({ order: l }); };
  return <Page title="Arrange Today" action={me().home ? <button class="link" style="padding:10px 0" onClick={tap(() => setMe({ home: null }))}>Reset</button> : null}><p class="dim">Hold the handle to move a card. Switch off the ones you don’t need.</p>
    <div class="arr" style={{ height: order.length * RH + 'px' }}>{BLOCKS.map(([k, t, s]) => { const i = list.indexOf(k), me_ = dr && dr.k === k, on = !hide.includes(k); return <div key={k} class={'arow' + (me_ ? ' up' : '') + (on ? '' : ' offed')} style={{ transform: 'translateY(' + (me_ ? dr.from * RH + dr.dy : i * RH) + 'px)' }}><div class="g"><b>{t}</b>{s && <small>{s}</small>}</div><Switch on={on} label={t} set={(v) => save({ hide: v ? hide.filter((q) => q !== k) : [...hide, k] })} /><button class="grip" aria-label={'Move ' + t + ', place ' + (i + 1)} onPointerDown={down(k)} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={(e) => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); nudge(k, e.key === 'ArrowUp' ? -1 : 1); } }}><i /><i /><i /></button></div>; })}</div><Btn onClick={back}>Done</Btn></Page>;
}
