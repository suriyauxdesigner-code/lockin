import { useEffect, useRef, useState } from 'preact/hooks';
import { iso, keep, kept, one, put } from '../store.js';
import { live, begin, advise, clock, me, setMe, n1, plural } from '../logic.js';
import { go, sheet, swap, back, toast, buzz } from '../nav.jsx';
import { Btn, Empty, Ex, Flip, Head, IB, Icon, Note, Page, Row, SheetHead, Switch, tap } from '../ui.jsx';
import { exercise, words, cap } from '../data/guides.js';
import { warmup, cooldown, ramps, others, move, total, worked, READY } from '../data/routines.js';
import { wake, beep, useNow, useAwake } from './player.jsx';

const mins = (s) => Math.max(1, Math.round(s / 60)) + ' min', len = (m) => (m.two ? m.secs + ' s each side' : m.secs >= 120 ? m.secs / 60 + ' min' : m.secs + ' s');
const names = (e) => (e.m.includes('hip_flexors') ? ['hips', ...words(e.m).filter((x) => x !== 'inner thighs')] : words(e.m));
const kgOf = (i) => (Array.isArray(i.sets) ? i.sets[0].kg : advise(i).kg);
export const warmInfo = (items) => { const l = warmup(items), r = ramps(items, kgOf); return mins(total(l, r)) + ' · ' + plural(l.length, 'move') + (r.length ? ' and lighter sets' : ''); };
export const coolInfo = (items) => { const l = cooldown(items); return mins(total(l)) + ' · ' + plural(l.length, 'stretch').replace('stretchs', 'stretches'); };
// Every "Start workout" button comes through here, so the warm-up is offered first.
export const startWorkout = (d, open = go) => { if (live.value) { open('Player'); return; } if (me().noWarm) { begin(d); open('Player'); } else open('Routine', { kind: 'warm', items: d.items, d }); };

export function Routine({ kind, items, d, id }) {
  const warm = kind === 'warm', [list, setList] = useState(() => (warm ? warmup(items) : cooldown(items))), [r] = useState(() => (warm ? ramps(items, kgOf) : [])), [on, setOn] = useState(false), t = worked(items).slice(0, 3), all = [...new Set(items.flatMap((i) => names(exercise(i.ex))))];
  const end = (did) => {
    if (id && did && !warm) { const w = one('workout', id); if (w) put('workout', id, { ...w.data, stretch: true }, w.date); }
    if (d && !live.value) { begin({ ...d, warm: did }); buzz([10, 30, 16]); swap('Player'); return; }
    if (did) toast(warm ? 'Warm-up done' : 'Stretching done'); back();
  };
  if (on) return <Run list={list} warm={warm} ramps={r} starts={!!d && !live.value} done={() => end(true)} stop={() => setOn(false)} />;
  const change = (k) => sheet('MoveSheet', { m: list[k], kind, items, used: list.map((x) => x.id), pick: (x) => setList((l) => l.map((y, i) => (i === k ? move(x, kind) : y))), cut: list.length > 1 ? () => setList((l) => l.filter((_, i) => i !== k)) : null });
  return <Page title={warm ? 'Warm-up' : 'Stretch'} close={!!d} foot={<>{d && !live.value && <Btn k="line" onClick={() => end(false)}>Skip</Btn>}<Btn k="lime" i="play" disabled={!list.length} onClick={() => { wake(); setOn(true); }}>{warm ? 'Start warm-up' : 'Start stretching'}</Btn></>}>
    <div class="col"><h1>{mins(total(list, r))}</h1><p class="dim">{warm ? 'Gets you ready for ' : 'For the muscles you trained: '}{t.length ? all.slice(0, 4).join(', ') : 'your workout'}.</p></div>
    {list.length ? <div class="col gap8">{list.map((m, k) => { const e = exercise(m.id); return <div class="row pics" key={m.id}><button class="fx g mrow" onClick={tap(() => go('HowTo', { id: m.id }))}><Ex id={e} s={64} /><span class="tx"><b>{e.n}</b><small>{len(m)}{warm && k === 0 ? ' · raises your heart rate' : names(e).length ? ' · ' + names(e).slice(0, 2).join(', ') : ''}</small></span></button><IB i="swap" k="sunk" label={'Change ' + e.n} onClick={() => change(k)} /></div>; })}</div> : <Empty i="run" t="Nothing to do here" s="Go back and add an exercise first." />}
    {r.length > 0 && <><Head t="Then, lighter sets" /><div class="card tight">{r.map((x) => <Row key={x.ex} pic={<Ex id={x.ex} s={52} />} t={exercise(x.ex).n} s={x.sets.map((s) => n1(s.kg) + ' kg × ' + s.reps).join(', ') + '. Then your ' + n1(x.kg) + ' kg sets'} />)}</div></>}
    {warm && <div class="card" style="padding:16px;border-radius:20px"><div class="fx"><div class="g"><b style="font-size:15px">Show before every workout</b><small style="display:block">You can always open it from the workout page.</small></div><Switch on={!me().noWarm} set={(v) => setMe({ noWarm: !v })} label="Show the warm-up before every workout" /></div></div>}
    <Note>{warm ? 'Start small and slow, then move a little further each time.' : 'Hold still and keep breathing. You should feel a gentle pull, never pain.'}</Note></Page>;
}

// Each move becomes: get ready, go, and for one-sided moves, change sides and go again.
const plan_ = (l) => l.flatMap((m, k) => [{ k, t: 'ready', s: READY }, { k, t: 'go', s: m.secs, side: m.two ? 1 : 0 }, ...(m.two ? [{ k, t: 'change', s: READY }, { k, t: 'go', s: m.secs, side: 2 }] : [])]);
function Run({ list, warm, ramps: r, starts, done, stop }) {
  const [segs] = useState(() => plan_(list)), [st, set] = useState({ at: 0, end: Date.now() + READY * 1000, left: 0 }), now = useNow(200), [voice, setVoice] = useState(!!kept('lk-voice')), rang = useRef(-1), ref = useRef(done); ref.current = done; useAwake();
  const last = st.at >= segs.length, g = segs[Math.min(st.at, segs.length - 1)], m = list[g.k], e = exercise(m.id), paused = !st.end, left = paused ? st.left : Math.max(0, st.end - now), secs = Math.ceil(left / 1000), go_ = g.t === 'go';
  const say = (x) => { try { speechSynthesis.cancel(); if (x) { const u = new SpeechSynthesisUtterance(x); u.rate = 0.96; speechSynthesis.speak(u); } } catch { /* no voice */ } };
  const to = (at) => { const s = segs[at]; if (!s) { if (r.length) set({ at, end: 0, left: 0 }); else ref.current(); return; } set((x) => (x.end ? { at, end: Date.now() + s.s * 1000, left: 0 } : { at, end: 0, left: s.s * 1000 })); };
  useEffect(() => { if (last || paused || left > 0 || rang.current === st.at) return; rang.current = st.at; const n = segs[st.at + 1]; beep(n && n.t === 'go' ? 2 : 1); buzz(n && n.t === 'go' ? [60, 60, 120] : [80]); to(st.at + 1); }, [left, st]);
  useEffect(() => { if (!voice) return; if (last) say('Now your lighter sets.'); else if (g.t === 'ready') say((st.at ? 'Next, ' : '') + e.n + '. ' + (m.two ? m.secs + ' seconds each side.' : m.secs + ' seconds.')); else if (g.t === 'change') say('Change sides.'); else say('Go.'); }, [st.at, voice]);
  useEffect(() => () => say(null), []);
  const hop = (d) => { buzz(6); rang.current = -1; const k = g.k + d; if (last) { to(segs.findIndex((s) => s.k === list.length - 1)); return; } if (k < 0) { to(0); return; } to(k >= list.length ? segs.length : segs.findIndex((s) => s.k === k)); };
  const pause = () => { rang.current = -1; set((x) => (x.end ? { ...x, end: 0, left: Math.max(200, x.end - Date.now()) } : { ...x, end: Date.now() + x.left, left: 0 })); };
  const nx = list[g.k + 1], title = warm ? 'Warm-up' : 'Stretch';
  if (last) return <Page title={title} close onBack={stop} foot={<><button class="ib" style="width:56px;height:56px" aria-label="Previous move" onClick={() => hop(-1)}><Icon i="left" s={22} /></button><Btn k="lime" i={starts ? 'play' : 'check'} onClick={done}>{starts ? 'Start workout' : 'Done'}</Btn></>}><div class="col swapin"><h1>Lighter sets first</h1><p class="dim">A few easy sets with the same movement get your joints and muscles ready for the real weight.</p></div>{r.map((x) => <div class="card" key={x.ex} style="gap:14px"><div class="fx"><Ex id={x.ex} s={64} /><div class="g"><h3>{exercise(x.ex).n}</h3><small>Your working weight is {n1(x.kg)} kg</small></div></div><div class="two">{x.sets.map((s, i) => <div class="stat" key={i} style="background:var(--sunk)"><small>Easy set {i + 1}</small><p>{n1(s.kg)}<em>kg × {s.reps}</em></p></div>)}</div></div>)}<Note>{r.length > 1 ? 'Do the second one when you reach that exercise. ' : ''}These don’t count towards your logged sets.</Note></Page>;
  return <Page title={title} close onBack={stop} action={'speechSynthesis' in window ? <IB i={voice ? 'volume' : 'mute'} k={voice ? 'lime' : ''} label={voice ? 'Stop reading aloud' : 'Read aloud'} onClick={() => { keep('lk-voice', voice ? null : 1); setVoice(!voice); }} /> : undefined} foot={<><button class="ib" style="width:56px;height:56px" aria-label="Previous move" onClick={() => hop(-1)}><Icon i="left" s={22} /></button><Btn i={paused ? 'play' : 'pause'} onClick={pause}>{paused ? 'Carry on' : 'Pause'}</Btn><button class="ib" style="width:56px;height:56px" aria-label="Next move" onClick={() => hop(1)}><Icon i="right" s={22} /></button></>}>
    <div class="prog" style="padding:4px 0">{list.map((x, k) => <i key={x.id} class={k < g.k ? 'on' : k === g.k ? 'on half' : ''} />)}</div>
    <div class="swapin" key={g.k} style="display:grid;gap:12px"><button class="runpic" onClick={tap(() => { if (!paused) pause(); go('HowTo', { id: m.id }); })} aria-label={'How to do ' + e.n}><Flip e={e} k="soft" play={!paused} /></button><div class="center col"><h1>{e.n}</h1><p class="dim">{g.k + 1} of {list.length}{names(e).length ? ' · ' + cap(names(e).slice(0, 2).join(', ')) : ''}</p></div></div>
    <div class={'runbox' + (go_ ? ' go' : '')}><i style={{ transform: 'scaleX(' + (go_ ? 1 - left / (g.s * 1000) : 0) + ')' }} /><span>{go_ ? (g.side ? (g.side === 1 ? 'First side' : 'Other side') : warm ? 'Keep moving' : 'Hold') : g.t === 'change' ? 'Change sides' : 'Get ready'}</span><b role="timer">{secs >= 60 ? clock(secs) : secs}</b></div>
    <p class="dim center" style="font-size:14px;line-height:20px">{nx ? 'Next: ' + exercise(nx.id).n : r.length ? 'Next: lighter sets' : 'Last one'}</p></Page>;
}
export function MoveSheet({ m, kind, items, used, pick, cut }) {
  const l = others(m.id, kind, items, used), end = (f) => { f(); buzz([6, 30, 8]); back(); };
  return <><SheetHead t="Change this one" s={exercise(m.id).n} /><div class="scroll sbody" style="gap:0">{l.map((x) => { const e = exercise(x); return <Row key={x} pic={<Ex id={e} />} t={e.n} s={len(move(x, kind)) + (names(e).length ? ' · ' + names(e).slice(0, 2).join(', ') : '')} onClick={() => end(() => pick(x))} />; })}{cut && <Btn k="ghost" i="minus" onClick={() => end(cut)}>Leave it out</Btn>}</div></>;
}
// Shown after a finished workout until the stretch is done.
export function StretchCard({ w, big }) {
  if (w.data.stretch || w.date !== iso()) return null; const open = () => go('Routine', { kind: 'cool', items: w.data.items, id: w.id });
  return big ? <div class="card hero" style="gap:14px"><div class="fx top0"><div class="g col"><h2>Stretch while you’re warm</h2><small>{coolInfo(w.data.items)}, picked for this workout</small></div><Icon i="run" s={32} /></div><Btn k="lime" i="play" onClick={open}>See the stretches</Btn></div> : <Row i="run" t="Stretch" s={coolInfo(w.data.items) + ', for today’s workout'} onClick={open} />;
}
