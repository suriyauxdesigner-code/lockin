import { useState } from 'preact/hooks';
import { iso, shift } from '../store.js';
import { ago, long, me, n0, n1, setMe, short } from '../logic.js';
import { back, buzz, go, sheet, toast } from '../nav.jsx';
import { Bar, Btn, Field, Head, IB, Icon, Line, Note, Num, Page, Row, SheetHead, Stat, Stepper, Switch, num, tap } from '../ui.jsx';
import { APK, android, call, native, openLink } from '../native.js';
import { anySteps, askSteps, goalOf, lastDays, pullSteps, setGoal, stepKm, stepsOf, stepsOn, typeSteps } from '../steps.js';

const allow = () => askSteps().then(() => { if (!stepsOn.value || !stepsOn.value.allowed) { toast('Allow “Physical activity” to count steps', 'Settings', () => call('settings', { what: 'app' })); } }).catch(() => toast('Update the Lockin app to count steps'));
export function StepsCard({ s }) {
  const n = stepsOf(s), g = goalOf(), p = stepsOn.value, today = s === iso();
  if (native && today && p && p.sensor && !p.allowed) return <Row i="steps" t="Count my steps" s="Uses your phone’s step sensor. Tap to allow it" onClick={allow} />;
  if (!n && !today) return null;
  if (!n && !native && !anySteps()) return <Row i="steps" t="Steps" s={android ? 'Add them by hand, or get the Android app' : 'Add them by hand'} onClick={() => go('Steps')} />;
  return <button class="card" style="gap:12px" onClick={tap(() => go('Steps'))}><div class="fx sb"><h3>Steps</h3><small>{n >= g ? 'Goal reached' : n0(g - n) + ' to go'}</small></div><div class="fx sb end"><p class="stat" style="padding:0;background:none"><b style="font-size:32px;line-height:36px;letter-spacing:-.03em"><Num v={n} /></b><em> / {n0(g)}</em></p><small>about {n1(stepKm(n))} km</small></div><Bar v={n / g} k="acc" /></button>;
}
export function Steps() {
  const w = lastDays(7), m = lastDays(30), g = goalOf(), [at, setAt] = useState(6), d = w[at], got = m.filter((x) => x.n > 0), wk = w.filter((x) => x.n > 0 && x.s !== iso()), hi = Math.max(g, ...w.map((x) => x.n)), best = got.reduce((a, x) => (!a || x.n > a.n ? x : a), null), p = stepsOn.value;
  return <Page title="Steps" action={<IB i="add" label="Add steps by hand" onClick={() => sheet('StepsAdd', { s: d.s })} />}>
    <div class="card hero" style="gap:18px"><div class="fx sb end"><div><small>{ago(d.s)}</small><p class="big"><Num v={d.n} /></p></div><small style="text-align:right">of {n0(g)}<br />about {n1(stepKm(d.n))} km</small></div><div class="stepbars">{w.map((x, i) => <button key={x.s} class={(i === at ? 'on ' : '') + (x.n >= g ? 'met' : '')} aria-label={long(x.s) + ', ' + n0(x.n) + ' steps'} onClick={tap(() => setAt(i))}><i style={{ height: Math.max(4, (x.n / hi) * 96) + 'px' }} /><small>{long(x.s)[0]}</small></button>)}</div></div>
    {native && p && !p.sensor && <Note>This phone has no step sensor, so add your steps by hand.</Note>}{native && p && p.sensor && !p.allowed && <Row i="steps" t="Count my steps" s="Tap to allow your phone’s step sensor" onClick={allow} />}
    <div class="three"><Stat l="Daily average" v={wk.length ? n0(wk.reduce((a, x) => a + x.n, 0) / wk.length) : '–'} /><Stat l="Goal met" v={m.filter((x) => x.n >= g).length} u="days" /><Stat l="Best day" v={best ? n0(best.n) : '–'} /></div>
    <div class="card"><small>Daily goal</small><Stepper v={g} set={setGoal} step={500} min={1000} max={50000} /></div>
    {got.length > 2 && <><Head t="Last 30 days" /><div class="card"><Line label="Steps a day" pts={got.map((x) => ({ v: x.n, l: short(x.s), t: n0(x.n) }))} /></div></>}
    {native && p && p.sensor && p.allowed && <div class="card tight"><div class="fx" style="padding:12px 0"><span class="g"><b style="font-size:15px">Check my steps all day</b><small style="display:block">Ignores a shaken or waving phone, also with Lockin closed. Shows a quiet notification with your steps.</small></span><Switch on={me().stepWatch !== false} set={(v) => { setMe({ stepWatch: v }); setTimeout(() => pullSteps(true), 200); }} label="Check my steps all day" /></div></div>}
    {!native && android && <Row i="download" t="Count steps automatically" s="Get the Android app" onClick={() => openLink(APK)} />}
    <Note>{native ? 'Steps appear a few seconds after you start, once Lockin is sure you’re walking. A few steps on the spot don’t count. Your phone has to be on you. ' : 'Websites can’t read your phone’s step sensor, so you add steps here by hand. '}Steps don’t add to your calorie target, because it already includes your activity level.</Note></Page>;
}
export function StepsAdd({ s }) {
  const [day, setDay] = useState(s || iso()), [n, set] = useState(''), v = Math.round(num(n)), was = stepsOf(day);
  return <><SheetHead t="Add steps" s="From a watch, or another phone" /><div class="sbody"><div class="fx sb"><IB i="left" k="sunk" label="Day before" onClick={() => setDay(shift(day, -1))} /><b>{ago(day)}</b><IB i="right" k="sunk" label="Day after" disabled={day >= iso()} onClick={() => setDay(shift(day, 1))} /></div><Field label="Total for the day" inputMode="numeric" value={n} onValue={(x) => set(x.replace(/\D/g, '').slice(0, 6))} placeholder={was ? n0(was) + ' now' : '8000'} unit="steps" />{native && v > 0 && v < was && <small>Lockin counted {n0(was)}. The higher number is kept.</small>}<Btn disabled={!v} onClick={() => { typeSteps(day, v); buzz([6, 30, 10]); back(); toast('Steps saved'); }}>Save</Btn></div></>;
}
