import { useState } from 'preact/hooks';
import { db, iso, newId, put, signOut, user } from '../store.js';
import { me, setMe, suggest, n0 } from '../logic.js';
import { go, toast, buzz } from '../nav.jsx';
import { Body, Btn, IB, Icon, Field, Page, Seg, Chips, num, tap, Ex, Badge, Num, Note } from '../ui.jsx';
import { TEMPLATES, template } from '../data/templates.js';

const why = (e) => { const m = (e && e.message) || ''; if (/invalid login/i.test(m)) return 'That email and password don’t match. Check both and try again.'; if (/already registered|already exists/i.test(m)) return 'That email already has an account. Log in instead.'; if (/password/i.test(m) && /characters|weak|short/i.test(m)) return 'Use at least 8 characters for your password.'; if (/valid|format/i.test(m)) return 'Check the email address and try again.'; if (/rate|too many/i.test(m)) return 'Too many tries. Wait a few minutes and try again.'; if (/fetch|network|load failed/i.test(m)) return 'No connection. Check your internet and try again.'; return m || 'Something went wrong. Try again.'; };

export function Welcome() {
  return <div class="hello"><Body h={Math.max(560, innerHeight * 0.82)} /><div class="panel"><div class="col gap8"><small>Lockin</small><h1>Train, eat and see it add up.</h1><p class="dim">Workouts, food and body progress in one place, shared with the people you train with.</p></div><div class="col gap8"><Btn onClick={() => go('Account', { mode: 'up' })}>Create account</Btn><Btn k="ghost" onClick={() => go('Account', { mode: 'in' })}>I already have an account</Btn></div></div></div>;
}
export function Account({ mode }) {
  const up = mode === 'up', [name, setName] = useState(''), [email, setEmail] = useState(''), [pw, setPw] = useState(''), [see, setSee] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const ok = /\S+@\S+\.\S+/.test(email) && pw.length >= (up ? 8 : 1) && (!up || name.trim());
  const send = async (e) => {
    e && e.preventDefault(); if (!ok || busy) return; setBusy(true); setErr('');
    try {
      if (up) {
        const { data, error } = await db.auth.signUp({ email: email.trim(), password: pw, options: { data: { name: name.trim() } } });
        if (error) throw error; if (!data.session) throw new Error('Check your email to confirm your account, then log in.');
      } else { const { error } = await db.auth.signInWithPassword({ email: email.trim(), password: pw }); if (error) throw error; }
      history.go(-1);
    } catch (x) { setErr(why(x)); buzz([10, 40, 10]); setBusy(false); }
  };
  return <Page title={up ? 'Create account' : 'Log in'} foot={<Btn disabled={!ok || busy} onClick={send}>{busy ? 'One moment…' : up ? 'Create account' : 'Log in'}</Btn>}>
    <div class="col" style="padding:8px 0"><h1>{up ? 'Let’s set you up' : 'Welcome back'}</h1><p class="dim">{up ? 'Your logs are private until you choose to share them.' : 'Log in to pick up where you left off.'}</p></div>
    <form onSubmit={send} style="display:grid;gap:16px">
      {up && <Field label="Name" value={name} onValue={setName} autoComplete="name" maxLength={40} />}
      <Field label="Email" type="email" inputMode="email" autoCapitalize="none" autoComplete="email" value={email} onValue={setEmail} />
      <Field label="Password" type={see ? 'text' : 'password'} autoComplete={up ? 'new-password' : 'current-password'} value={pw} onValue={setPw} hint={up ? 'At least 8 characters' : ''} end={<button type="button" aria-label={see ? 'Hide password' : 'Show password'} style="padding:12px;margin-right:-12px" onClick={() => setSee(!see)}><Icon i={see ? 'hide' : 'view'} s={20} c="dim" /></button>} />
      <button type="submit" hidden />{err && <p class="err" role="alert" key={err}>{err}</p>}
    </form></Page>;
}
export const Opt = ({ on, i, pic, t, s, onClick }) => <button class={'opt' + (on ? ' on' : '')} aria-pressed={!!on} onClick={tap(onClick)}>{pic || <span class="tile"><Icon i={i} /></span>}<span class="tx"><b>{t}</b><small>{s}</small></span><i><Icon i="check" s={16} /></i></button>;
export const GOALS = [['muscle', 'Build muscle', 'Add size and strength', 'muscle'], ['lose', 'Lose fat', 'Keep strength while weight drops', 'fire'], ['strong', 'Get stronger', 'Focus on the big lifts', 'dumbbell'], ['active', 'Stay active', 'Build a habit you can keep', 'run']];
const pick = (days, place) => (place === 'none' ? 'none' : place === 'home' ? 'home' : days >= 6 ? 'ppl' : days >= 4 ? 'upper' : 'full');

export function Setup() {
  const [st, setSt] = useState(0), [dir, setDir] = useState(1), [f, set] = useState({ goal: 'muscle', sex: 'm', age: '', height: '', weight: '', days: 3, place: 'gym', tpl: null });
  const ch = (o) => set({ ...f, ...o }), tpl = f.tpl || pick(f.days, f.place), t = template(tpl);
  const body = { goal: f.goal, sex: f.sex, age: num(f.age), height: num(f.height), weight: num(f.weight), days: t.week.length };
  const fine = st !== 1 || (body.age >= 13 && body.age <= 100 && body.height >= 100 && body.height <= 230 && body.weight >= 25 && body.weight <= 300), g = fine && st === 3 ? suggest(body) : null;
  const move = (d) => { setDir(d); setSt(st + d); const s = document.querySelector('.setup .scroll'); if (s) s.scrollTop = 0; };
  const end = async () => {
    const nm = (user.value.user_metadata || {}).name || ''; put('weight', iso(), { kg: body.weight }, iso());
    setMe({ name: nm, goal: f.goal, sex: f.sex, age: body.age, height: body.height, targets: g, theme: 'light', plan: { tpl, start: iso(), week: t.week, run: newId() }, since: iso() });
    db.from('profiles').upsert({ id: user.value.id, name: nm }).then(({ error }) => error && console.warn(error.message)); buzz([10, 50, 20]);
  };
  const H = ({ a, b }) => <div class="col" style="padding:4px 0 8px"><h1>{a}</h1><p class="dim">{b}</p></div>;
  return <div class="pg setup"><header class="top">{st ? <IB i="left" label="Back" onClick={() => move(-1)} /> : <IB i="logout" label="Log out" onClick={() => signOut().catch((e) => toast(e.message))} />}<div class="prog" style="flex:1;padding:0 12px">{[0, 1, 2, 3].map((i) => <i key={i} class={i <= st ? 'on' : ''} />)}</div><span class="ib ghost" /></header>
    <div class="scroll"><div class="stack" key={st} style={dir < 0 ? '--dx:-26px' : ''}>
      {st === 0 && <><H a="What are you working on?" b="This sets your starting plan and food targets. You can change it any time." />{GOALS.map(([k, a, b, i]) => <Opt key={k} on={f.goal === k} i={i} t={a} s={b} onClick={() => ch({ goal: k })} />)}</>}
      {st === 1 && <><H a="A few numbers" b="Used to estimate your daily calories. Only you can see them." /><Seg list={[['m', 'Male'], ['f', 'Female']]} v={f.sex} set={(sex) => ch({ sex })} /><div class="two"><Field label="Age" inputMode="numeric" unit="years" value={f.age} onValue={(age) => ch({ age })} /><Field label="Height" inputMode="decimal" unit="cm" value={f.height} onValue={(height) => ch({ height })} /></div><Field label="Weight" inputMode="decimal" unit="kg" value={f.weight} onValue={(weight) => ch({ weight })} /><Note i="shield">The calorie formula is built around body type at birth, which is why it asks for male or female.</Note></>}
      {st === 2 && <><H a="How do you train?" b="We’ll pick a plan that fits. Every exercise can be swapped." /><h3>Days a week</h3><Chips fit list={[2, 3, 4, 5, 6]} v={f.days} set={(days) => ch({ days, tpl: null })} /><h3 style="margin-top:8px">Where</h3>{[['gym', 'At a gym', 'Machines, barbells and dumbbells', 'dumbbell'], ['home', 'At home', 'A pair of dumbbells', 'home'], ['none', 'Anywhere', 'No equipment at all', 'run']].map(([k, a, b, i]) => <Opt key={k} on={f.place === k} i={i} t={a} s={b} onClick={() => ch({ place: k, tpl: null })} />)}</>}
      {st === 3 && <><H a="Here’s your start" b="Built from your answers. Everything is editable." /><div class="card hero"><div class="fx"><div class="g col"><h2>{t.n}</h2><small>{t.week.length} days a week · {t.weeks} weeks</small></div><Ex id={t.days[0].items[0].ex} s={64} /></div><div class="three">{t.days.slice(0, 3).map((d, i) => <div class="stat" key={i}><small>{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][t.week[i]]}</small><b>{d.n}</b></div>)}</div></div>
        <div class="chips">{TEMPLATES.map((x) => <button key={x.id} class={'chip' + (x.id === tpl ? ' on' : '')} onClick={tap(() => ch({ tpl: x.id }))}>{x.n}</button>)}</div>
        <div class="card" style="gap:4px"><h3>Daily food target</h3>{[['Calories', g.kcal, 'kcal'], ['Protein', g.p, 'g'], ['Carbs', g.c, 'g'], ['Fat', g.f, 'g'], ['Water', g.water / 1000, 'L']].map(([a, v, u]) => <div class="leader" key={a}><span>{a}</span><i /><b><Num v={v} dp={u === 'L' ? 2 : 0} /> {u}</b></div>)}</div>
        <Note>These are estimates. Talk to a doctor or dietitian first if you’re pregnant or have a health condition{body.age < 18 ? ', or because you’re under 18' : ''}.</Note></>}
    </div></div><footer class="foot">{st < 3 ? <Btn disabled={!fine} onClick={() => move(1)}>Continue</Btn> : <Btn k="lime" onClick={end}>Start with this plan</Btn>}</footer></div>;
}
