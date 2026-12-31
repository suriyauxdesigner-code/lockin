import { Fragment } from 'preact';
import { useState } from 'preact/hooks';
import { iso, shift, at, one, all } from '../store.js';
import { sel, me, targets, totals, eaten, water, drink, weights, nextUp, isTrainDay, weekNo, trained, long, n0, n1, plan, MEALS, mealNow, live, mondayOf, workouts, begin, ago, wNum, wUnit } from '../logic.js';
import { go, sheet, swap, tab, toast, buzz, back } from '../nav.jsx';
import { Btn, IB, Icon, Ring, Bar, Badge, Muscle, Num, Row, SheetHead, Chips, Stepper, Note } from '../ui.jsx';
import { exercise } from '../data/guides.js';
import { prompt, installed, ios, hidden } from '../theme.js';
import { keep } from '../store.js';
import { dayTitle } from './train.jsx';
import { RunCard, RunRow } from './run.jsx';
import { StepsCard } from './steps.jsx';
import { Glance, layout, Quick, ThisWeek, Tip } from './glance.jsx';
import { moves, track } from '../run.js';
import { startWorkout, StretchCard } from './routine.jsx';
const ago2 = (s) => (s === shift(iso(), 1) ? 'tomorrow' : 'on ' + long(s).split(',')[0]);

export const initials = (n) => (n || '?').trim().split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase();
export const Week = () => { const m = mondayOf(sel.value); return <div class="week">{[0, 1, 2, 3, 4, 5, 6].map((i) => { const s = shift(m, i), did = trained(s); return <button key={s} class={(s === sel.value ? 'on ' : '') + (did ? 'did' : isTrainDay(s) && s >= iso() ? 'plan' : '') + (moves().some((x) => x.date === s) ? ' ran' : '')} disabled={s > iso()} aria-label={long(s) + (did ? ', trained' : '')} onClick={() => { buzz(5); sel.value = s; }}>{'MTWTFSS'[i]}<b>{at(s).getDate()}</b></button>; })}</div>; };
export const DayTitle = ({ t }) => <div><small>{long(sel.value)}</small><h1>{sel.value === iso() ? t : ago(sel.value)}</h1></div>;
const Macro = ({ n, v, g, k }) => <div><div class="fx sb" style="font-size:14px;line-height:18px;margin-bottom:6px;font-weight:500"><span class="dim">{n}</span><span>{n0(v)} / {g} g</span></div><Bar v={v / g} k={k} /></div>;

export function TodayTab() {
  const s = sel.value, isNow = s === iso(), t = targets(), v = totals(s), d = nextUp(), w = weights(), last = w[w.length - 1], done = workouts().find((x) => x.date === s), left = t.kcal - v.kcal, ml = water(s), train = isTrainDay(s) && !done, [inst, setInst] = useState(!installed() && !hidden('install'));
  const top = <header class="top main"><DayTitle t="Today" /><IB i="add" k="lime" label="Add to today" onClick={() => sheet('QuickAdd')} /><button class="av ink" aria-label="Profile" onClick={() => go('Profile')}>{initials(me().name)}</button></header>;
  // Each card on its own, so people can hide and reorder them.
  const { order, hide } = layout(), card = {
      glance: () => <Glance s={s} />, quick: () => isNow && <Quick />, tip: () => isNow && <Tip />, week: () => isNow && <ThisWeek />,
      workout: () => <>{done ? <button class="card lime" onClick={() => go('Summary', { id: done.id })}><div class="fx top0"><div class="g col"><h2>{done.data.n} done</h2><p>{Math.max(1, Math.round(done.data.secs / 60))} min{done.data.vol ? ' · ' + n0(done.data.vol) + ' kg lifted' : ''}</p></div><Icon i="trophy" s={32} /></div>{done.data.bests.length > 0 && <span class="badge" style="background:var(--on);color:var(--no)">{done.data.bests.length} new best{done.data.bests.length > 1 ? 's' : ''}</span>}</button>
        : isNow && d && (train || live.value) ? <div class="card hero" onClick={() => go(live.value ? 'Player' : 'Preview', { d })}><div class="fx top0"><div class="g col gap8"><Badge k="hero">Week {weekNo()} of {plan().t.weeks}</Badge><h2>{dayTitle(plan(), d)}</h2><small>{d.items.length} exercises · {d.items.reduce((a, x) => a + x.sets, 0)} sets · {d.mins} min</small></div><Muscle e={exercise(d.items[0].ex)} s={88} /></div><Btn k="lime" i="play" onClick={(e) => { e.stopPropagation(); startWorkout(d); }}>{live.value ? 'Continue workout' : 'Start workout'}</Btn></div>
        : isNow && d ? <div class="card lime"><div class="fx top0"><div class="g col"><h2>Rest day</h2><p>Your muscles grow between sessions. Next up is {d.n}, {ago2(d.on)}.</p></div><Icon i="moon" s={32} /></div><Btn z="m" onClick={() => go('Preview', { d })}>See the next workout</Btn></div>
        : <div class="card"><p class="dim">No workout logged on this day.</p></div>}
      {done && <StretchCard w={done} />}</>,
      cardio: () => moves().filter((x) => x.date === s).map((x) => <RunRow key={x.id} x={x} />),
      steps: () => <StepsCard s={s} />,
      food: () => <button class="card" onClick={() => { tab.value = 'food'; }}><div class="fx sb"><h3>Food</h3><small>{n0(v.kcal)} of {n0(t.kcal)} kcal</small></div><div class="fx" style="gap:20px"><Ring s={120} w={10} v={v.kcal / t.kcal} k={v.kcal > t.kcal * 1.1 ? 'over' : ''}><b><Num v={Math.abs(left)} /></b><small>{left < 0 ? 'kcal over' : 'kcal left'}</small></Ring><div class="g col gap12"><Macro n="Protein" v={v.p} g={t.p} k="p" /><Macro n="Carbs" v={v.c} g={t.c} k="c" /><Macro n="Fat" v={v.f} g={t.f} k="f" /></div></div></button>,
      body: () => <div class="two"><div class="card" style="padding:16px;gap:12px;border-radius:20px" onClick={() => sheet('Water')}><div class="fx sb"><small>Water</small><span style="color:var(--wat)"><Icon i="water" s={20} /></span></div><div class="fx sb"><p class="stat" style="padding:0;background:none;white-space:nowrap"><b style="font-size:24px;letter-spacing:-.03em"><Num v={ml / 1000} dp={2} /></b><em>/ {n1(t.water / 1000)} L</em></p><IB i="add" k="lime" label="Add 250 millilitres" onClick={(e) => { e.stopPropagation(); drink(250); toast('250 ml added', 'Undo', () => drink(-250, s)); }} /></div></div>
        <div class="card" style="padding:16px;gap:12px;border-radius:20px" onClick={() => go('BodyPage')}><div class="fx sb"><small>Weight</small><Icon i="scale" s={20} c="dim" /></div><div class="fx sb"><p class="stat" style="padding:0;background:none"><b style="font-size:26px;letter-spacing:-.03em">{last ? <Num v={wNum(last.data.kg)} dp={1} /> : '–'}</b><em> {wUnit()}</em></p><IB i="add" k="sunk" label="Log weight" onClick={(e) => { e.stopPropagation(); sheet('WeightSheet'); }} /></div></div></div>,
  };
  return <div class="pg">{top}
    <div class="scroll"><div class="stack"><Week />{isNow && <RunCard slim />}{order.filter((k) => !hide.includes(k)).map((k) => <Fragment key={k}>{card[k]()}</Fragment>)}
      {inst && isNow && <div class="card" style="gap:12px;border-radius:20px"><div class="fx top0"><span class="tile lime"><Icon i="download" s={22} /></span><div class="g"><h3>Put Lockin on your home screen</h3><small>{prompt ? 'It opens full screen, like any other app.' : ios() ? 'In Safari, tap Share, then Add to Home Screen.' : 'In Chrome, open the menu and tap Add to Home screen.'}</small></div><IB i="close" k="ghost" label="Dismiss" onClick={() => { keep('lk-hide-install', 1); setInst(false); }} /></div>{prompt && <Btn z="m" onClick={async () => { prompt.prompt(); const c = await prompt.userChoice; if (c.outcome === 'accepted') setInst(false); }}>Install</Btn>}</div>}
      <Btn k="ghost" z="m" i="edit" onClick={() => go('Arrange')}>Arrange this page</Btn>
    </div></div></div>;
}
export function QuickAdd() {
  const w = weights(), l = w[w.length - 1], d = nextUp();
  return <><SheetHead t="Add to today" /><div class="sbody" style="gap:0"><Row i="food" t="Food" s="Search, scan or pick a saved dish" onClick={() => swap('AddFood', {})} /><Row i="dumbbell" t="Workout" s={live.value ? 'Continue ' + live.value.n : d ? 'Next up: ' + d.n : 'Start an empty one'} onClick={() => (live.value ? swap('Player') : swap('Preview', { d }))} /><Row i="run" t="Cardio" s={track.value ? 'In progress' : 'Run, walk, cycle or treadmill'} onClick={() => swap('Track')} /><Row i="water" t="Water" s={n1(water(iso()) / 1000) + ' of ' + n1(targets().water / 1000) + ' litres'} onClick={() => swap('Water', {}, true)} /><Row i="scale" t="Body weight" s={l ? 'Last logged ' + ago(l.date).toLowerCase() : 'Not logged yet'} onClick={() => swap('WeightSheet', {}, true)} /><Row i="ruler" t="Measurements" s="Chest, waist, arms and more" onClick={() => swap('Measure')} /><Row i="camera" t="Progress photo" s="Private to you" onClick={() => swap('Photos')} /></div></>;
}
export function Water() {
  const [q, setQ] = useState(250), s = sel.value, ml = water(s), goal = targets().water, n = Math.max(1, Math.round(goal / 250));
  return <><SheetHead t="Water" s={Math.round(ml / 10) / 100 + ' of ' + n1(goal / 1000) + ' litres' + (s === iso() ? ' today' : '')} /><div class="sbody"><div class="glass">{Array.from({ length: Math.min(n, 16) }, (_, i) => <i key={i} style={{ '--v': Math.max(0, Math.min(1, (ml - (i * goal) / Math.min(n, 16)) / (goal / Math.min(n, 16)))), '--k': i % 6 }} />)}</div><Stepper v={q} set={setQ} step={50} min={50} max={3000} unit="ml" /><Chips fit list={[[150, '150'], [250, '250'], [500, '500'], [750, '750']]} v={q} set={setQ} /><Btn onClick={() => { drink(q); buzz([6, 30, 12]); if (ml < goal && ml + q >= goal) { toast('Water goal reached'); back(); } }}>Add {q} ml</Btn>{ml > 0 && <Btn k="ghost" z="m" onClick={() => drink(-Math.min(q, ml))}>Take away {Math.min(q, ml)} ml</Btn>}</div></>;
}
