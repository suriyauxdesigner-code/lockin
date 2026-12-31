import { signal } from '@preact/signals';
import { useEffect, useRef, useState } from 'preact/hooks';
import { at, iso } from '../store.js';
import { nextUp, live, editLive, makeItem, best, runs, setText, topSet, plural, changeDay, saveDay, slotNow, slotName } from '../logic.js';
import { go, sheet, swap, back, toast, buzz } from '../nav.jsx';
import { Badge, Btn, Empty, Ex, Head, IB, Icon, Muscle, Page, Seg, SheetHead, tap } from '../ui.jsx';
import { EX, exercise, hasGuide, parts, equip, isTimed } from '../data/guides.js';
import { startWorkout } from './routine.jsx';

// Muscle groups the way people say them in a gym.
export const MUSCLES = [['chest', 'Chest', ['chest']], ['back', 'Back', ['upper-back']], ['shoulders', 'Shoulders', ['deltoids']], ['biceps', 'Biceps', ['biceps']], ['triceps', 'Triceps', ['triceps']], ['core', 'Core', ['abs', 'obliques']], ['quads', 'Quads', ['quadriceps']], ['hamstrings', 'Hamstrings', ['hamstring']], ['glutes', 'Glutes', ['gluteal']], ['calves', 'Calves', ['calves', 'tibialis']], ['traps', 'Traps', ['trapezius']], ['forearms', 'Forearms', ['forearm']], ['lowerback', 'Lower back', ['lower-back']], ['thighs', 'Inner thighs', ['adductors']]];
const KIND = [['db', 'Dumbbells', /^dumbbell$/], ['bar', 'Barbell', /^(barbell|ez_bar|trap_bar)$/], ['cable', 'Cable', /^cable$/], ['machine', 'Machines', /machine|^(leg_press|leg_curl|leg_extension|hack_squat|pec_deck|glute_ham_developer|sled)$/], ['body', 'No equipment', /^(none|flat_bench)$/], ['rig', 'Bars and rings', /^(pull_up_bar|dip_station|rings|suspension_trainer|climbing_rope)$/], ['kb', 'Kettlebell', /^kettlebell$/], ['band', 'Bands', /band$/], ['other', 'Other gear', /./]];
const kind = (e) => KIND.find((k) => k[2].test(e.eq))[0];
const hits = (e, m) => parts(e.m).some((p) => m[2].includes(p));
const of = (m) => EX.filter((e) => e.c !== 'cardio' && hits(e, m)).sort((a, b) => (hasGuide(b.id) ? 1 : 0) - (hasGuide(a.id) ? 1 : 0) || parts(a.m).length - parts(b.m).length || a.n.length - b.n.length);
// The muscle people would name first for an exercise.
const MAIN = ['chest', 'back', 'quads', 'hamstrings', 'shoulders', 'triceps', 'biceps', 'core', 'calves', 'glutes', 'thighs', 'lowerback', 'traps', 'forearms'];
export const muscleOf = (ex) => MAIN.find((k) => hits(exercise(ex), MUSCLES.find((m) => m[0] === k))) || 'core';
// Equipment that is free right now. Kept while the app is open, so it carries over between muscles.
const free = signal([]);
// Today's workout: the one in progress, or the one planned for today.
const today = () => { if (live.value) return { live: true, n: live.value.n, items: live.value.items }; const d = nextUp(); return d && d.on === iso() ? { d, n: d.n, items: d.items } : null; };
const fit = (ex, sets, reps, was) => { const t = isTimed(exercise(ex)), b = best(ex); return { ex, sets, reps: was && isTimed(exercise(was)) === t ? reps : t ? 30 : 10, kg: b ? b.kg : 0 }; };

export function MuscleRow() {
  const t = today(), now = (m) => !!t && t.items.some((i) => hits(exercise(i.ex), m)), l = [...MUSCLES.filter(now), ...MUSCLES.filter((m) => !now(m))];
  return <><Head t="By muscle" a="Search all" onA={() => go('Library')} /><div class="mus">{l.map((m) => <button key={m[0]} class={now(m) ? 'on' : ''} onClick={tap(() => go('MusclePage', { m: m[0] }))}><span><Muscle part={m[2][0]} s={72} /></span><b>{m[1]}</b>{now(m) && <small>Today</small>}</button>)}</div></>;
}

// Every exercise for one muscle. With `pick`, choosing one hands it back instead.
export function MusclePage({ m: m0, pick, not }) {
  const [id, setId] = useState(m0), [open, setOpen] = useState({}), bar = useRef(), m = MUSCLES.find((x) => x[0] === id), t = pick ? null : today(), all = of(m).filter((e) => e.id !== not), f = free.value.filter((k) => all.some((e) => kind(e) === k)), l = f.length ? all.filter((e) => f.includes(kind(e))) : all, mine = t ? t.items.filter((i) => hits(exercise(i.ex), m)) : [], got = new Set(t ? t.items.map((i) => i.ex) : []);
  useEffect(() => { const b = bar.current, x = b && b.querySelector('.on'); if (x) b.scrollLeft += x.offsetLeft + x.offsetWidth / 2 - b.offsetLeft - b.scrollLeft - b.offsetWidth / 2; }, [id]);
  const strong = l.filter((e) => e.c !== 'stretching'), secs = [...KIND.map(([k, n]) => [k, n, strong.filter((e) => kind(e) === k)]), ['stretch', 'Stretches', l.filter((e) => e.c === 'stretching')]].filter((s) => s[2].length);
  const tog = (k) => { buzz(6); free.value = free.value.includes(k) ? free.value.filter((x) => x !== k) : [...free.value, k]; };
  const row = (e, on) => { const r = runs(e.id)[0], act = () => { if (pick) { pick(e.id); buzz([6, 30, 8]); back(); } else sheet('UseSheet', { id: e.id, m: id }); }; return <div class="row pics" key={e.id}><button class="fx g mrow" onClick={tap(() => go('HowTo', { id: e.id }))}><Ex id={e} s={64} /><span class="tx"><b>{e.n}</b><small>{equip(e)}{r ? ' · ' + setText(e, topSet(r.sets)) : e.l ? ' · ' + e.l : ''}</small></span></button>{on ? <Badge k="lime">Today</Badge> : <IB i={pick ? 'swap' : mine.length ? 'swap' : 'add'} k="sunk" label={(pick ? 'Swap to ' : 'Use ') + e.n} onClick={act} />}</div>; };
  return <Page title={m[1]} close={!!pick}>
    <div class="chips" ref={bar}>{MUSCLES.map((x) => <button key={x[0]} class={'chip' + (x[0] === id ? ' on' : '')} aria-pressed={x[0] === id} onClick={tap(() => { setId(x[0]); setOpen({}); })}>{x[1]}</button>)}</div>
    <div class="card" style="gap:14px;padding:16px"><div class="fx"><Muscle part={m[2][0]} s={72} /><div class="g"><h3>What’s free now?</h3><small>{f.length ? plural(l.length, 'exercise') + ' you can do' : plural(all.length, 'exercise') + ' for ' + m[1].toLowerCase()}</small></div>{f.length > 0 && <Btn z="s" k="line" onClick={() => { free.value = []; }}>Clear</Btn>}</div><div class="chips eqs">{KIND.filter((k) => all.some((e) => kind(e) === k[0])).map(([k, n]) => <button key={k} class={'chip' + (f.includes(k) ? ' on' : '')} aria-pressed={f.includes(k)} onClick={() => tog(k)}>{n}</button>)}</div></div>
    <div class="col swapin" style="gap:20px" key={id}>
      {mine.length > 0 && <div class="col gap8"><Head t={t.live ? 'In this workout' : 'In today’s workout'} />{mine.map((i) => row(exercise(i.ex), true))}</div>}
      {secs.map(([k, n, x]) => { const y = x.filter((e) => !(got.has(e.id) && mine.some((i) => i.ex === e.id))), all_ = open[k] || f.length === 1; return y.length > 0 && <div class="col gap8" key={k}><Head t={n} a={y.length > 5 && !all_ ? 'All ' + y.length : null} onA={() => setOpen({ ...open, [k]: true })} />{(all_ ? y : y.slice(0, 5)).map((e) => row(e))}</div>; })}
      {!secs.length && <Empty i="search" t="Nothing here" s="Choose other equipment." />}
    </div></Page>;
}

export function UseSheet({ id, m }) {
  const t = today(), e = exercise(id), M = MUSCLES.find((x) => x[0] === m), same = (i) => hits(exercise(i.ex), M), [forever, setF] = useState('day'), [more, setMore] = useState(false), [key] = useState(slotNow), dn = key != null ? slotName(key) : '', planned = !!t && key != null;
  const l = t ? t.items.map((i, k) => ({ i, k })).sort((a, b) => (same(b.i) ? 1 : 0) - (same(a.i) ? 1 : 0)) : [], near = l.filter((x) => same(x.i)), show = near.length && !more ? near : l, every = planned && forever === 'week';
  const say = (x, undo) => { buzz([6, 30, 8]); back(); toast(x + (every ? ' every ' + dn : t && t.live ? '' : ' for today'), 'Undo', undo); };
  const replace = (k, old) => {
    const undo = [];
    if (t.live) { const was = live.value; undo.push(() => { if (live.value && live.value.start === was.start) editLive((x) => { x.items = was.items; x.at = was.at; }); });
      // Sets already done stay in the log under the old exercise.
      editLive((x) => { const o = x.items[k], done = o.sets.filter((s) => s.done), left = o.sets.length - done.length || 1, n = makeItem(fit(id, done.length ? left : o.sets.length, o.goal, o.ex)); if (done.length) { x.items.splice(k, 1, { ...o, sets: done }, n); x.at = k + 1; } else { x.items[k] = n; x.at = k; } x.restEnd = 0; }); }
    else undo.push(saveDay(t.d, t.items.map((i, j) => (j === k ? fit(id, i.sets, i.reps, i.ex) : i))));
    if (every) undo.push(changeDay((items) => items.map((i) => (i.ex === old ? fit(id, i.sets, i.reps, i.ex) : i)), key));
    say('Swapped', () => undo.reverse().forEach((f) => f()));
  };
  const plus = () => {
    if (!t) { buzz([6, 30, 8]); startWorkout({ n: M[1] + ' workout', items: [fit(id, 3, 10)] }, swap); return; }
    const undo = [];
    if (t.live) { const was = live.value; undo.push(() => { if (live.value && live.value.start === was.start) editLive((x) => { x.items = was.items; x.at = was.at; }); }); editLive((x) => { x.items.push(makeItem(fit(id, 3, 10))); }); } else undo.push(saveDay(t.d, [...t.items, fit(id, 3, 10)]));
    if (every) undo.push(changeDay((items) => (items.some((i) => i.ex === id) ? items : [...items, fit(id, 3, 10)]), key));
    say('Added', () => undo.reverse().forEach((f) => f()));
  };
  return <><SheetHead t={e.n} s={t ? 'Swap it into ' + (t.live ? 'the workout in progress' : 'today’s workout') : 'No workout planned for today'} /><div class="scroll sbody">
    {planned && <Seg list={[['day', 'Just today'], ['week', 'Every ' + dn]]} v={forever} set={setF} />}
    {l.length > 0 && <div class="col">{show.map(({ i, k }) => { const o = exercise(i.ex), n = t.live ? i.sets.filter((s) => s.done).length : 0, c = t.live ? i.sets.length : i.sets, full = t.live && n === c; return <button class="row userow" key={k} disabled={full} onClick={tap(() => replace(k, i.ex))}><Ex id={o} s={52} /><span class="tx"><b>{o.n}</b><small>{full ? 'Finished' : n ? n + ' of ' + plural(c, 'set') + ' done, the rest move over' : plural(c, 'set') + (same(i) ? ' · also ' + M[1].toLowerCase() : '')}</small></span>{!full && <span class="fx swp"><Icon i="swap" s={18} />Swap</span>}</button>; })}</div>}
    {show.length < l.length && <Btn k="ghost" z="m" onClick={() => setMore(true)}>Swap a different exercise</Btn>}
    <Btn k={t ? 'line' : 'ink'} i={t ? 'add' : 'play'} onClick={plus}>{t ? 'Add as an extra exercise' : 'Start a workout with this'}</Btn></div></>;
}
