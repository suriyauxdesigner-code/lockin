import { useState } from 'preact/hooks';
import { all, iso, newId } from '../store.js';
import { me, setMe, plan, setDay, plural, dayName, best } from '../logic.js';
import { go, sheet, back, toast, buzz } from '../nav.jsx';
import { Btn, IB, Icon, Badge, Chip, Chips, Seg, Row, Head, Page, Ex, Stat, Note, SheetHead, tap } from '../ui.jsx';
import { exercise, words, cap, isTimed } from '../data/guides.js';
import { PLANS, planOf, WEEKS, build, ready, minutes } from '../data/plans.js';

const D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], FULL_D = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], order = [1, 2, 3, 4, 5, 6, 0], pos = (d) => (d + 6) % 7;
const opt = () => ({ goals: me().goals, level: me().level });
export const makePlan = (id, days, week) => { const p = planOf(id), w = week.slice().sort((a, b) => pos(a) - pos(b)); return { tpl: id, n: p.n, weeks: p.weeks, start: iso(), run: newId(), days: days.map((d, i) => ({ ...d, wd: w[i] })) }; };

export function Templates() {
  const p = plan(), [f, setF] = useState('all');
  return <Page title="Plans">{p && <button class="card hero" style="padding:16px 20px" onClick={tap(() => go('MyWeek'))}><div class="fx"><div class="g col"><small>Your plan</small><h2>{p.t.n}</h2><small>{plural(p.week.length, 'day')} a week</small></div><span class="btn s lime"><Icon i="edit" s={16} />Edit my week</span></div></button>}
    <Chips fit list={[['all', 'All'], ['gym', 'Gym'], ['home', 'Dumbbells'], ['none', 'No kit']]} v={f} set={setF} />{PLANS.filter((t) => f === 'all' || t.place === f).map((t) => <button class="row pics" key={t.id} onClick={tap(() => go('Plan', { id: t.id }))}><img class="expic" src={'/ex/' + t.ph + '.webp'} width="88" height="88" alt="" /><span class="tx" style="gap:4px">{p && p.tpl === t.id && <Badge k="lime">In use</Badge>}<b style="font-size:17px;line-height:24px">{t.n}</b><small>{t.min} to {t.max} days a week · {t.level.toLowerCase()}</small></span><Icon i="right" s={20} c="dim" /></button>)}
    <Row i="edit" t="Make my own week" s="Choose what to do on each day" onClick={() => go('MyWeek', { fresh: true })} /></Page>;
}
export function Plan({ id }) {
  const t = planOf(id), p = plan(), on = p && p.tpl === id, [n, setN] = useState(on ? Math.max(t.min, Math.min(t.max, p.week.length)) : t.days), [week, setWeek] = useState(on && p.week.length === n ? p.week : WEEKS[n]), [k, setK] = useState(0), [days, setDays] = useState(on && p.week.length === n ? p.t.days : build(id, n, opt()));
  const count = (x) => { setN(x); setWeek(WEEKS[x]); setDays(build(id, x, opt())); setK(0); };
  const tog = (d) => { if (week.includes(d)) { if (week.length > t.min) { const w = week.filter((x) => x !== d); setWeek(w); setN(w.length); setDays(build(id, w.length, opt())); setK(0); } else toast(t.n + ' needs at least ' + t.min + ' days'); } else if (week.length < t.max) { const w = [...week, d]; setWeek(w); setN(w.length); setDays(build(id, w.length, opt())); } else toast('Keep one day free to recover'); };
  const use = () => { setMe({ plan: makePlan(id, days, week) }); buzz([8, 40, 14]); toast(t.n + ' is your plan now'); back(); }, sorted = week.slice().sort((a, b) => pos(a) - pos(b)), day = days[k] || days[0];
  return <Page title="Plan" foot={<Btn onClick={use}>{on ? 'Restart with this week' : 'Use this plan'}</Btn>}><div class="col gap8"><h1>{t.n}</h1><p class="dim">{t.about}</p></div>
    <Head t="Days a week" /><Chips fit list={Array.from({ length: t.max - t.min + 1 }, (_, i) => t.min + i)} v={n} set={count} /><div class="chips fit">{order.map((d) => <Chip key={d} on={week.includes(d)} onClick={() => tog(d)}>{D[d][0]}</Chip>)}</div>
    <div class="three"><Stat l="Workouts" v={days.length} u="different" /><Stat l="Time" v={day.mins} u="min" /><Stat l="Length" v={t.weeks} u="weeks" /></div>
    <Head t="Your workouts" /><Chips list={days.map((d, i) => [i, d.n.replace('Workout ', '') + ' · ' + D[sorted[i]]])} v={k} set={setK} /><div class="col gap8 swapin" key={n + '-' + k}>{day.items.map((x, i) => { const e = exercise(x.ex); return <div class="row pics" key={x.ex} onClick={() => go('HowTo', { id: x.ex })}><Ex id={x.ex} /><button class="tx" onClick={(v) => { v.stopPropagation(); buzz(6); go('HowTo', { id: x.ex }); }}><b>{e.n}</b><small>{x.sets} × {x.reps}{isTimed(e) ? ' s' : ''} · {cap(words(e.m).slice(0, 2).join(', '))}</small></button><IB i="swap" k="sunk" label={'Swap ' + e.n} onClick={(v) => { v.stopPropagation(); sheet('SwapSheet', { ex: x.ex, pick: (ex) => setDays(days.map((d, j) => (j === k ? { ...d, items: d.items.map((z, y) => (y === i ? { ...z, ex, kg: 0 } : z)) } : d))) }); }} /></div>; })}</div>
    <Note>No exercise repeats in the same week. You can change any day later in “Edit my week”.</Note></Page>;
}
export function MyWeek({ fresh }) {
  const p = plan(), on = p && !fresh; const [ok, setOk] = useState(!fresh); if (fresh && !ok) { setTimeout(() => { setMe({ plan: { tpl: 'own', n: 'My week', weeks: 12, start: iso(), run: newId(), days: [] } }); setOk(true); }, 0); }
  const days = p ? p.t.days : [];
  return <Page title="My week" action={<IB i="calendar" label="All plans" onClick={() => go('Templates')} />}><div class="col gap8"><h1>{p ? p.t.n : 'My week'}</h1><p class="dim">Tap a day to choose its workout, change the exercises or make it a rest day.</p></div>
    <div class="col gap8">{order.map((wd) => { const d = days.find((x) => x.wd === wd); return <button class="row" key={wd} onClick={tap(() => sheet('DayPick', { wd }))}><span class={'wd' + (d ? ' on' : '')}>{D[wd]}</span><span class="tx"><b>{d ? d.n : 'Rest'}</b><small>{d ? plural(d.items.length, 'exercise') + ' · ' + d.mins + ' min' : 'Nothing planned'}</small></span>{d && <Ex id={d.items[0].ex} s={44} />}<Icon i={d ? 'edit' : 'add'} s={18} c="dim" /></button>; })}</div>
    {on !== false && days.length > 6 && <Note>Muscles grow between sessions. Keep at least one rest day.</Note>}</Page>;
}
export function DayPick({ wd }) {
  const p = plan(), d = p && p.t.days.find((x) => x.wd === wd), mine = all('routine'), g = ready(opt()), [k, setK] = useState(d ? 'now' : p && planOf(p.tpl) ? (p.t.id === 'home' || p.t.id === 'none' ? p.t.id : 'gym') : 'gym'), list = g.find((x) => x.k === k), used = new Set(p ? p.t.days.map((x) => x.n + x.items[0].ex) : []);
  const put = (w) => { setDay(wd, w && { n: w.n, items: w.items, mins: w.mins || minutes(w.items) }); buzz([6, 30, 8]); toast(w ? w.n + ' on ' + FULL_D[wd] : FULL_D[wd] + ' is a rest day'); back(); };
  return <><SheetHead t={FULL_D[wd]} s={d ? d.n + ', ' + plural(d.items.length, 'exercise') : 'Rest day'} /><div style="padding:0 20px 10px"><Chips list={[...(d ? [['now', 'Now']] : []), ...g.map((x) => [x.k, { gym: 'Full body', home: 'Dumbbells', none: 'No kit', part: 'Body part' }[x.k]]), ['mine', 'Mine']]} v={k} set={setK} /></div>
    <div class="scroll sbody swapin" style="gap:0" key={k}>{k === 'now' && <>{d.items.map((x) => <Row key={x.ex} pic={<Ex id={x.ex} s={44} />} t={exercise(x.ex).n} s={x.sets + ' × ' + x.reps + (isTimed(exercise(x.ex)) ? ' s' : '')} />)}<div class="col gap8" style="padding-top:12px"><Btn i="edit" onClick={() => { back(); setTimeout(() => go('Builder', { wd }), 80); }}>Change the exercises</Btn><Btn k="ghost" i="moon" onClick={() => put(null)}>Make it a rest day</Btn></div></>}
      {list && list.l.map((w) => <Row key={w.n} pic={<Ex id={w.items[0].ex} s={48} />} t={w.n} s={[...new Set(w.items.flatMap((i) => words(exercise(i.ex).m).slice(0, 1)))].slice(0, 4).join(', ')} v={used.has(w.n + w.items[0].ex) ? <small>In your week</small> : null} onClick={() => put(w)} />)}
      {k === 'mine' && <>{mine.map((r) => <Row key={r.id} pic={<Ex id={r.data.items[0].ex} s={48} />} t={r.data.n} s={plural(r.data.items.length, 'exercise')} onClick={() => put(r.data)} />)}<div style="padding-top:12px"><Btn i="add" style="width:100%" onClick={() => { back(); setTimeout(() => go('Builder', { wd, blank: true }), 80); }}>Pick exercises for {FULL_D[wd]}</Btn></div></>}</div></>;
}
