import { useEffect, useState } from 'preact/hooks';
import { MEALS, plan } from '../logic.js';
import { back, buzz, sheet, toast } from '../nav.jsx';
import { Btn, Chips, Empty, Field, Head, Icon, Note, Page, Row, Seg, SheetHead, Switch, tap } from '../ui.jsx';
import { APK, NEED, android, call, check, native, openLink, phone } from '../native.js';
import { alarmItem, dropAlarm, newAlarm, nextRing, NOTE, rem, saveAlarm, setRem, time12 } from '../remind.js';

const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const Time = ({ v, set, label }) => <input class="time" type="time" aria-label={label} value={v} onChange={(e) => { if (e.currentTarget.value) set(e.currentTarget.value); }} />;
const inTime = (t) => { const m = Math.max(1, Math.round((t - Date.now()) / 6e4)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), q = m % 60; return [d && d + ' d', h && h + ' h', !d && q && q + ' min'].filter(Boolean).join(' '); };
const daysOf = (a) => (a.mode === 'train' ? 'Workout days' : a.days.length === 7 ? 'Every day' : a.days.length ? [1, 2, 3, 4, 5, 6, 0].filter((d) => a.days.includes(d)).map((d) => LONG[d].slice(0, 3)).join(', ') : 'No days chosen');
const askNotes = () => call('askNotes').then((x) => { phone.value = x; if (!x.notes) toast('Notifications are off for Lockin', 'Settings', () => call('settings', { what: 'notes' })); return x.notes; }).catch(() => false);

export function Remind() {
  const r = rem(), p = phone.value; useEffect(() => { check(); }, []);
  if (!native) return <Page title="Reminders and alarms"><Empty i="clock" t="These need the Android app" s="A website can’t ring or remind you once it’s closed.">{android && <Btn z="m" i="download" onClick={() => openLink(APK)}>Get the Android app</Btn>}</Empty></Page>;
  if (p && p.version < NEED) return <Page title="Reminders and alarms"><Empty i="clock" t="Update Lockin first" s="Reminders and alarms are in the new version. It installs over this one and keeps your logs."><Btn z="m" i="download" onClick={() => openLink(APK)}>Download the update</Btn></Empty></Page>;
  const flip = (k) => (on) => { setRem({ [k]: { ...r[k], on } }); if (on) askNotes(); }, any = r.alarms.some((a) => a.on) || ['workout', 'meals', 'water', 'steps', 'weigh'].some((k) => r[k].on);
  const Line = ({ k, t, s, children }) => <div class="remrow"><div class="g"><b>{t}</b><small>{s}</small></div>{children}<Switch on={r[k].on} set={flip(k)} label={t} /></div>;
  return <Page title="Reminders and alarms">
    {any && p && !p.notes && <Row i="info" t="Notifications are off" s="Tap to allow them, or nothing can show" onClick={askNotes} />}
    {r.alarms.some((a) => a.on) && p && !p.full && <Row i="lock" t="Show alarms on the lock screen" s="Tap, then switch it on for Lockin" onClick={() => call('settings', { what: 'full' })} />}
    {any && p && !p.free && <Row i="bolt" t="Let Lockin run in the background" s="Without this, some phones silence alarms. Tap, then Allow" onClick={() => call('battery').then(() => setTimeout(check, 4000))} />}
    <Head t="Alarms" />{r.alarms.map((a) => { const n = a.on && nextRing(a); return <div class={'card alarm' + (a.on ? '' : ' offed')} key={a.id}><button class="g" onClick={tap(() => sheet('AlarmEdit', { a }))}><b class="big">{time12(a.time)}</b><small>{[a.label, daysOf(a)].filter(Boolean).join(' · ')}</small><small>{n ? 'Rings in ' + inTime(n.t) : a.on ? 'No workout days coming up' : 'Off'}</small></button><Switch on={a.on} set={(on) => { saveAlarm({ ...a, on }); if (on) askNotes(); }} label={'Alarm at ' + time12(a.time)} /></div>; })}
    <Btn k="line" i="add" onClick={() => sheet('AlarmEdit', {})}>Add an alarm</Btn>
    <Head t="Reminders" /><div class="card tight">
      <Line k="workout" t="Workout" s="On workout days"><Time v={r.workout.time} set={(time) => setRem({ workout: { ...r.workout, time } })} label="Workout reminder time" /></Line>
      <Line k="meals" t="Meals" s="If not logged yet"><button class="time" onClick={tap(() => sheet('MealTimes'))}>Times</button></Line>
      <Line k="water" t="Water" s={'Every ' + (r.water.every === 1 ? 'hour' : r.water.every + ' hours') + ' until your goal'}><button class="time" onClick={tap(() => sheet('WaterTimes'))}>Times</button></Line>
      <Line k="steps" t="Steps" s="If you’re near your goal"><Time v={r.steps.time} set={(time) => setRem({ steps: { ...r.steps, time } })} label="Step reminder time" /></Line>
      <Line k="weigh" t="Weigh-in" s={'Every ' + LONG[r.weigh.day]}><button class="time" onClick={tap(() => sheet('WeighTime'))}>{time12(r.weigh.time)}</button></Line></div>
    <div class="two"><Btn k="line" z="m" onClick={() => askNotes().then((y) => { if (y) call('test', { k: 'n', item: NOTE.workout(plan() && plan().days[0]) }); })}>Try a reminder</Btn><Btn k="line" z="m" onClick={() => askNotes().then(() => { call('test', { k: 'a', item: alarmItem(r.alarms[0] || newAlarm(), plan() && plan().days[0]) }); toast('Rings in 5 seconds. Try locking your phone'); })}>Try an alarm</Btn></div>
    <Note>Alarms use your phone’s alarm volume. Open Lockin at least every two weeks so reminders keep coming. Keep your usual alarm as a backup until you’ve seen this one work on your phone.</Note></Page>;
}
export function AlarmEdit({ a: a0 }) {
  const [a, set] = useState(a0 || { ...newAlarm(), mode: plan() ? 'train' : 'days' }), ch = (x) => set((q) => ({ ...q, ...x })), ok = a.mode === 'train' || a.days.length > 0;
  const pick = () => call('pickSound', a.sound ? { sound: a.sound.uri } : {}).then((x) => { if (x.sound) ch({ sound: { uri: x.sound, title: x.title } }); }).catch(() => toast('Couldn’t open your phone’s sounds'));
  return <><SheetHead t={a0 ? 'Edit alarm' : 'New alarm'} /><div class="scroll"><div class="sbody"><label class="bigtime"><input type="time" aria-label="Alarm time" value={a.time} onChange={(e) => e.currentTarget.value && ch({ time: e.currentTarget.value })} /></label>
    <Seg list={[['train', 'Workout days'], ['days', 'Pick days']]} v={a.mode} set={(mode) => ch({ mode })} />{a.mode === 'days' ? <div class="wdays">{[1, 2, 3, 4, 5, 6, 0].map((d) => <button key={d} class={a.days.includes(d) ? 'on' : ''} aria-pressed={a.days.includes(d)} aria-label={LONG[d]} onClick={tap(() => ch({ days: a.days.includes(d) ? a.days.filter((x) => x !== d) : [...a.days, d] }))}>{DAYS[d]}</button>)}</div> : <small>Follows your plan{plan() ? ', ' + plan().often.toLowerCase() : ''}. If you train earlier that day, it stays quiet.</small>}
    <Field label="Name" value={a.label} onValue={(label) => ch({ label })} maxLength={30} placeholder={a.mode === 'train' ? 'Time to train' : 'Alarm'} />
    <button class="fx plainrow" onClick={tap(pick)}><span class="g"><b>Sound</b><small>{a.sound ? a.sound.title : 'Your phone’s alarm sound'}</small></span><Icon i="right" s={20} c="dim" /></button>
    <div class="col gap8"><small>Snooze, minutes</small><Chips fit list={[[5, '5'], [10, '10'], [15, '15'], [20, '20']]} v={a.snooze} set={(snooze) => ch({ snooze })} /></div>
    <Btn k="lime" disabled={!ok} onClick={() => { const n = { ...a, on: true }; saveAlarm(n); back(); buzz([6, 30, 10]); const r = nextRing(n); setTimeout(() => toast(r ? 'Rings in ' + inTime(r.t) : 'Saved. No workout days coming up yet'), 200); askNotes(); }}>Save</Btn>{a0 && <Btn k="ghost" i="trash" onClick={() => { const u = dropAlarm(a.id); back(); setTimeout(() => toast('Alarm deleted', 'Undo', u), 200); }}>Delete</Btn>}</div></div></>;
}
export function MealTimes() {
  const m = rem().meals, put = (x) => setRem({ meals: { ...rem().meals, ...x } });
  return <><SheetHead t="Meal reminders" s="Set each a little after you usually eat" /><div class="sbody"><div class="tight">{MEALS.map((k) => <div class="remrow" key={k}><div class="g"><b>{k}</b></div><Time v={m.times[k]} set={(t) => put({ times: { ...m.times, [k]: t } })} label={k + ' time'} /><Switch on={!m.skip.includes(k)} set={(on) => put({ skip: on ? m.skip.filter((x) => x !== k) : [...m.skip, k] })} label={k} /></div>)}</div><Btn onClick={back}>Done</Btn></div></>;
}
export function WaterTimes() {
  const w = rem().water, put = (x) => setRem({ water: { ...rem().water, ...x } });
  return <><SheetHead t="Water reminders" s="Quiet outside these hours" /><div class="sbody"><div class="fx sb"><b>From</b><Time v={w.from} set={(from) => put({ from })} label="From" /></div><div class="fx sb"><b>Until</b><Time v={w.to} set={(to) => put({ to })} label="Until" /></div><div class="col gap8"><small>Hours between reminders</small><Chips fit list={[[1, '1'], [2, '2'], [3, '3'], [4, '4']]} v={w.every} set={(every) => put({ every })} /></div>{w.to <= w.from && <p class="err">“Until” needs to be later than “From”.</p>}<Btn onClick={back}>Done</Btn></div></>;
}
export function WeighTime() {
  const w = rem().weigh, put = (x) => setRem({ weigh: { ...rem().weigh, ...x } });
  return <><SheetHead t="Weigh-in" s="Same day and time each week" /><div class="sbody"><div class="wdays">{[1, 2, 3, 4, 5, 6, 0].map((d) => <button key={d} class={w.day === d ? 'on' : ''} aria-pressed={w.day === d} aria-label={LONG[d]} onClick={tap(() => put({ day: d }))}>{DAYS[d]}</button>)}</div><div class="fx sb"><b>Time</b><Time v={w.time} set={(time) => put({ time })} label="Time" /></div><Btn onClick={back}>Done</Btn></div></>;
}
