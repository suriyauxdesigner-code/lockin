// Everything you log is saved on the phone first, then copied to your account.
import { signal } from '@preact/signals';
import { createClient } from '@supabase/supabase-js';
import { URL_, KEY } from './config.js';

export const db = createClient(URL_, KEY, { auth: { storageKey: 'lk-auth', detectSessionInUrl: false } });
export const user = signal(undefined); // undefined while checking, null when signed out
export const synced = signal('ok'); // ok, busy, offline
export const ready = signal(false); // true once this account's data is loaded
export const rev = signal(0);
let R = {}, cursor = '', uid = '', timer = 0, saver = 0, running = null, again = false;

const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
export const keep = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ } };
export const kept = read;
const persist = () => { clearTimeout(saver); saver = 0; if (uid) keep('lk:' + uid, { R, cursor }); };
const later = () => { if (!saver) saver = setTimeout(persist, 150); };
export const pad = (n) => String(n).padStart(2, '0');
export const iso = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const at = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const shift = (s, n) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d); };
export const uidOf = () => uid;
export const newId = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

export const all = (kind) => { rev.value; return Object.values(R[kind] || {}).filter((x) => !x.gone); };
export const one = (kind, id) => { rev.value; const x = (R[kind] || {})[id]; return x && !x.gone ? x : null; };
export function put(kind, id, data, date) {
  R[kind] = R[kind] || {}; R[kind][id] = { id, date: date || null, data, dirty: Date.now() + Math.random() };
  rev.value++; later(); soon(); return id;
}
export function del(kind, id) {
  const x = (R[kind] || {})[id]; if (!x) return () => {};
  const was = { ...x }; R[kind][id] = { ...x, gone: true, dirty: Date.now() + Math.random() }; rev.value++; later(); soon();
  return () => put(kind, id, was.data, was.date);
}
const soon = (ms = 700) => { clearTimeout(timer); timer = setTimeout(sync, ms); };

export async function sync() {
  if (!uid) return; if (running) { again = true; return running; }
  const me = uid;
  running = (async () => {
    synced.value = 'busy';
    const out = [];
    for (const k in R) for (const x of Object.values(R[k])) if (x.dirty) out.push([k, x, x.dirty]);
    for (let i = 0; i < out.length; i += 200) {
      const part = out.slice(i, i + 200);
      const { error } = await db.from('records').upsert(part.map(([kind, x]) => ({ user_id: me, kind, id: x.id, date: x.date, data: x.gone ? {} : x.data, deleted: !!x.gone })), { onConflict: 'user_id,kind,id' });
      if (error) throw error; if (uid !== me) return;
      for (const [k, x, mark] of part) { const now = R[k][x.id]; if (now && now.dirty === mark) { if (now.gone) delete R[k][x.id]; else delete now.dirty; } }
    }
    for (;;) {
      let q = db.from('records').select('kind,id,date,data,deleted,updated_at').eq('user_id', me).order('updated_at').order('kind').order('id').limit(1000);
      if (cursor) q = q.gt('updated_at', cursor);
      const { data, error } = await q; if (error) throw error; if (uid !== me) return;
      for (const r of data) { R[r.kind] = R[r.kind] || {}; const mine = R[r.kind][r.id]; if (mine && mine.dirty) continue; if (r.deleted) delete R[r.kind][r.id]; else R[r.kind][r.id] = { id: r.id, date: r.date, data: r.data }; }
      if (data.length) { cursor = data[data.length - 1].updated_at; rev.value++; later(); }
      if (data.length < 1000) break;
    }
    synced.value = 'ok'; if (uid === me) ready.value = true;
  })().catch((e) => { console.warn('Sync will retry', e.message || e); synced.value = 'offline'; if (Object.keys(R).length) ready.value = true; soon(15000); }).finally(() => { running = null; if (again) { again = false; soon(50); } });
  return running;
}
function open(u) {
  if (u && u.id === uid) { user.value = u; return; }
  persist(); uid = u ? u.id : ''; const c = uid ? read('lk:' + uid) || {} : {};
  R = c.R || {}; cursor = c.cursor || ''; ready.value = !!(R.me && Object.keys(R.me).length); rev.value++; user.value = u || null;
  if (uid) sync();
}
export function start() {
  db.auth.onAuthStateChange((_, s) => { setTimeout(() => open(s ? s.user : null), 0); });
  addEventListener('online', () => sync());
  addEventListener('pagehide', persist);
  document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); else if (uid) sync(); });
}
export async function signOut() {
  await sync(); const left = Object.values(R).some((k) => Object.values(k).some((x) => x.dirty));
  if (left) throw new Error('Some entries haven’t been saved online yet. Connect to the internet, then log out.');
  const k = 'lk:' + uid; await db.auth.signOut({ scope: 'local' }); uid = ''; keep(k, null); keep('lk-live', null); R = {}; cursor = ''; ready.value = false; user.value = null;
}
export const dump = () => { const o = {}; for (const k in R) o[k] = Object.values(R[k]).filter((x) => !x.gone).map(({ id, date, data }) => ({ id, date, ...data })); return o; };
export const clearLocal = () => { const k = 'lk:' + uid; uid = ''; keep(k, null); keep('lk-live', null); R = {}; cursor = ''; };
