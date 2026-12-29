import { useState } from 'preact/hooks';
import { db } from '../store.js';
import { go, buzz } from '../nav.jsx';
import { Body, Btn, Icon, Field, Page, tap } from '../ui.jsx';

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
export const GOALS = [['muscle', 'Build muscle', 'Add size and strength', 'muscle'], ['lose', 'Lose fat', 'Keep strength while weight drops', 'fire'], ['strong', 'Get stronger', 'Lift heavier over time', 'dumbbell'], ['active', 'Stay active', 'Build a habit you can keep', 'run']];
