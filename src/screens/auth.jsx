import { useEffect, useRef, useState } from 'preact/hooks';
import { db, keep, kept } from '../store.js';
import { CODES } from '../config.js';
import { go, swap, home, toast, buzz } from '../nav.jsx';
import { Body, Btn, Icon, Field, Page, tap } from '../ui.jsx';

export const why = (e) => { const m = (e && e.message) || ''; if (/expired|invalid.*(otp|token)|(otp|token).*invalid/i.test(m)) return 'That code is wrong or too old. Check it, or ask for a new one.'; if (/signups? not allowed/i.test(m)) return 'No account uses that email. Check the spelling, or create an account.'; if (/for security purposes|only request this after/i.test(m)) return 'You just asked for a code. Wait a minute before asking again.'; if (/sending|not authorized/i.test(m)) return 'We couldn’t send the email. Try again later, or use your password.'; if (/different from the old/i.test(m)) return 'That is already your password. Choose a different one.'; if (/invalid login/i.test(m)) return 'That email and password don’t match. Check both and try again.'; if (/already registered|already exists/i.test(m)) return 'That email already has an account. Log in instead.'; if (/password/i.test(m) && /characters|weak|short/i.test(m)) return 'Use at least 8 characters for your password.'; if (/valid|format/i.test(m)) return 'Check the email address and try again.'; if (/rate|too many/i.test(m)) return 'Too many tries. Wait a few minutes and try again.'; if (/fetch|network|load failed/i.test(m)) return 'No connection. Check your internet and try again.'; return m || 'Something went wrong. Try again.'; };

export function Welcome() {
  return <div class="hello"><Body h={Math.max(560, innerHeight * 0.82)} /><div class="panel"><div class="col gap8"><small>Lockin</small><h1>Train, eat and see it add up.</h1><p class="dim">Workouts, food and body progress in one place, shared with the people you train with.</p></div><div class="col gap8"><Btn onClick={() => go('Account', { mode: 'up' })}>Create account</Btn><Btn k="ghost" onClick={() => go('Account', { mode: 'in' })}>I already have an account</Btn>{wait() && <button class="link" style="text-align:center" onClick={() => go('Code', wait())}>Enter the code sent to {wait().email}</button>}</div></div></div>;
}
export function Account({ mode, email: em = '' }) {
  const up = mode === 'up', [name, setName] = useState(''), [email, setEmail] = useState(em), [pw, setPw] = useState(''), [see, setSee] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const ok = /\S+@\S+\.\S+/.test(email) && pw.length >= (up ? 8 : 1) && (!up || name.trim());
  const send = async (e) => {
    e && e.preventDefault(); if (!ok || busy) return; setBusy(true); setErr('');
    try {
      if (up) {
        const { data, error } = await db.auth.signUp({ email: email.trim(), password: pw, options: { data: { name: name.trim() } } });
        if (error) throw error; if (!data.session) throw new Error('Check your email to confirm your account, then log in.');
      } else { const { error } = await db.auth.signInWithPassword({ email: email.trim(), password: pw }); if (error) throw error; }
      home();
    } catch (x) { setErr(why(x)); buzz([10, 40, 10]); setBusy(false); }
  };
  return <Page title={up ? 'Create account' : 'Log in'} foot={<Btn disabled={!ok || busy} onClick={send}>{busy ? 'One moment…' : up ? 'Create account' : 'Log in'}</Btn>}>
    <div class="col" style="padding:8px 0"><h1>{up ? 'Let’s set you up' : 'Welcome back'}</h1><p class="dim">{up ? 'Your logs are private until you choose to share them.' : 'Log in to pick up where you left off.'}</p></div>
    <form onSubmit={send} style="display:grid;gap:16px">
      {up && <Field label="Name" value={name} onValue={setName} autoComplete="name" maxLength={40} />}
      <Field label="Email" type="email" inputMode="email" autoCapitalize="none" autoComplete="email" value={email} onValue={setEmail} />
      <Field label="Password" type={see ? 'text' : 'password'} autoComplete={up ? 'new-password' : 'current-password'} value={pw} onValue={setPw} hint={up ? 'At least 8 characters' : ''} end={<button type="button" aria-label={see ? 'Hide password' : 'Show password'} style="padding:12px;margin-right:-12px" onClick={() => setSee(!see)}><Icon i={see ? 'hide' : 'view'} s={20} c="dim" /></button>} />
      <button type="submit" hidden />{err && <p class="err" role="alert" key={err}>{err}</p>}
    </form>
    {CODES && !up && <button class="link" onClick={tap(() => go('Code', { mode: 'reset', email: email.trim() }))}>Forgot password?</button>}
    {CODES && <><div class="or"><span>or</span></div><Btn k="line" i="mail" onClick={() => go('Code', { mode, email: email.trim(), name: name.trim() })}>{up ? 'Sign up with an email code' : 'Email me a code instead'}</Btn></>}</Page>;
}
// A code we sent less than an hour ago. It is remembered, because phones often close the app while people read their email.
const wait = () => { const w = CODES && kept('lk-code'); return w && Date.now() - w.at < 36e5 ? w : null; };
const HEAD = { in: ['Log in', 'Log in with a code', 'We’ll email you a 6-digit code. No password needed.'], up: ['Create account', 'Sign up with a code', 'We’ll email you a 6-digit code to check it’s you.'], reset: ['Reset password', 'Forgot your password?', 'We’ll email you a 6-digit code. Then you can choose a new password.'] };
export function Code({ mode, email: em = '', name: nm = '', at = 0 }) {
  const [email, setEmail] = useState(em), [name, setName] = useState(nm), [sent, setSent] = useState(at), [code, setCode] = useState(''), [pw, setPw] = useState(''), [see, setSee] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [, tick] = useState(0), box = useRef();
  const mail = email.trim().toLowerCase(), good = /^\S+@\S+\.\S+$/.test(mail) && (mode !== 'up' || !!name.trim()), left = Math.max(0, Math.ceil((sent + 6e4 - Date.now()) / 1000)), full = code.length === 6 && (mode !== 'reset' || pw.length >= 8);
  useEffect(() => { if (!sent) return; const t = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(t); }, [sent]);
  useEffect(() => { if (sent && box.current) box.current.focus(); }, [!!sent]);
  const fail = (x) => { setErr(why(x)); buzz([10, 40, 10]); setBusy(false); };
  const send = async (e) => {
    e && e.preventDefault(); if (!good || busy) return; setBusy(true); setErr('');
    try {
      const { error } = await db.auth.signInWithOtp({ email: mail, options: { shouldCreateUser: mode === 'up', data: mode === 'up' ? { name: name.trim() } : undefined } }); if (error) throw error;
      const now = Date.now(); keep('lk-code', { mode, email: mail, name: name.trim(), at: now }); if (sent) toast('New code sent'); setSent(now); setCode(''); setBusy(false);
    } catch (x) { fail(x); }
  };
  const check = async (c = code) => {
    if (busy || c.length !== 6 || (mode === 'reset' && pw.length < 8)) return; setBusy(true); setErr('');
    try {
      const { error } = await db.auth.verifyOtp({ email: mail, token: c, type: 'email' }); if (error) throw error;
      keep('lk-code', null); home();
      if (mode === 'reset') { const r = await db.auth.updateUser({ password: pw }).catch((x) => ({ error: x })); toast(r.error && !/different from the old/i.test(r.error.message) ? 'You’re in, but the password wasn’t saved. Set it in Profile.' : 'New password saved'); }
    } catch (x) { setCode(''); fail(x); if (box.current) box.current.focus(); }
  };
  const [title, h, s] = HEAD[mode];
  if (!sent) return <Page title={title} foot={<Btn disabled={!good || busy} onClick={send}>{busy ? 'Sending…' : 'Send code'}</Btn>}>
    <div class="col" style="padding:8px 0"><h1>{h}</h1><p class="dim">{s}</p></div>
    <form onSubmit={send} style="display:grid;gap:16px">{mode === 'up' && <Field label="Name" value={name} onValue={setName} autoComplete="name" maxLength={40} />}<Field label="Email" type="email" inputMode="email" autoCapitalize="none" autoComplete="email" value={email} onValue={(v) => { setEmail(v); setErr(''); }} /><button type="submit" hidden />{err && <p class="err" role="alert" key={err}>{err}</p>}</form>
    {/^No account/.test(err) && <button class="link" onClick={tap(() => swap('Code', { mode: 'up', email: mail }))}>Create an account with this email</button>}</Page>;
  return <Page title={title} foot={<Btn disabled={!full || busy} onClick={() => check()}>{busy ? 'One moment…' : mode === 'reset' ? 'Save password and log in' : mode === 'up' ? 'Create account' : 'Log in'}</Btn>}>
    <div class="col" style="padding:8px 0"><h1>Check your email</h1><p class="dim">We sent a 6-digit code to <b style="color:var(--t1);overflow-wrap:anywhere">{mail}</b>. It can take a minute. Look in spam too.</p></div>
    <label class="code"><input ref={box} aria-label="6-digit code" inputMode="numeric" autoComplete="one-time-code" value={code} onInput={(e) => { const v = e.currentTarget.value.replace(/\D/g, '').slice(0, 6); e.currentTarget.value = v; setCode(v); setErr(''); if (v.length === 6 && mode !== 'reset') check(v); }} /><div aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <b key={i} class={i === Math.min(5, code.length) ? 'at' : ''}>{code[i] || ''}</b>)}</div></label>
    {err && <p class="err" role="alert" key={err}>{err}</p>}
    {mode === 'reset' && <Field label="New password" type={see ? 'text' : 'password'} autoComplete="new-password" value={pw} onValue={setPw} hint="At least 8 characters" end={<button type="button" aria-label={see ? 'Hide password' : 'Show password'} style="padding:12px;margin-right:-12px" onClick={() => setSee(!see)}><Icon i={see ? 'hide' : 'view'} s={20} c="dim" /></button>} />}
    <div class="fx sb"><button class="link" disabled={left > 0 || busy} onClick={tap(() => send())}>{left ? 'New code in ' + left + ' s' : 'Send a new code'}</button><button class="link" onClick={tap(() => { keep('lk-code', null); setSent(0); setCode(''); setErr(''); })}>Change email</button></div></Page>;
}
export const Opt = ({ on, i, pic, t, s, onClick }) => <button class={'opt' + (on ? ' on' : '')} aria-pressed={!!on} onClick={tap(onClick)}>{pic || <span class="tile"><Icon i={i} /></span>}<span class="tx"><b>{t}</b><small>{s}</small></span><i><Icon i="check" s={16} /></i></button>;
export const GOALS = [['muscle', 'Build muscle', 'Add size and strength', 'muscle'], ['lose', 'Lose fat', 'Keep strength while weight drops', 'fire'], ['strong', 'Get stronger', 'Lift heavier over time', 'dumbbell'], ['active', 'Stay active', 'Build a habit you can keep', 'run']];
