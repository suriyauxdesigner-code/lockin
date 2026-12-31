import { signal } from '@preact/signals';
import { db, iso, shift, uidOf, one, kept, keep, user } from './store.js';
// What friends chose to share with you, refreshed when you open Together.
export const pals = signal([]);
export const palsAt = signal(0);
export const cheers = signal({}); // workout id -> names
let last = 0;
export async function loadPals(force) {
  const me = uidOf(); if (!me || (!force && Date.now() - last < 30000)) return; last = Date.now();
  const { data: sh, error } = await db.from('shares').select('*'); if (error) throw error;
  const ids = sh.filter((s) => s.viewer === me).map((s) => s.owner); if (!ids.length) { pals.value = []; palsAt.value = Date.now(); keep('lk-pals:' + me, []); return; }
  const [p, r, x] = await Promise.all([db.from('profiles').select('id,name').in('id', ids), db.from('records').select('user_id,kind,id,date,data').in('user_id', ids).or('date.gte.' + shift(iso(), -70) + ',date.is.null').order('updated_at', { ascending: false }).limit(1000), db.from('reactions').select('from_id,to_id,workout_id')]);
  for (const q of [p, r, x]) if (q.error) throw q.error; if (uidOf() !== me) return;
  const nm = Object.fromEntries(p.data.map((q) => [q.id, q.name || 'Friend']));
  pals.value = ids.map((id) => { const mine = r.data.filter((q) => q.user_id === id), k = (n) => mine.filter((q) => q.kind === n); return { id, name: nm[id] || 'Friend', gives: sh.find((s) => s.owner === id), mine: sh.find((s) => s.owner === me && s.viewer === id), workouts: k('workout').sort((a, b) => b.data.start - a.data.start), goals: k('goal'), dishes: k('dish'), food: k('food'), steps: k('steps').sort((a, b) => (a.date > b.date ? -1 : 1)), weight: k('weight').sort((a, b) => (a.date > b.date ? 1 : -1)), liked: x.data.filter((q) => q.from_id === me && q.to_id === id).map((q) => q.workout_id) }; });
  const c = {}; for (const q of x.data) if (q.to_id === me) (c[q.workout_id] = c[q.workout_id] || []).push(nm[q.from_id] || 'A friend'); cheers.value = c; palsAt.value = Date.now(); keep('lk-pals:' + me, pals.value);
}
user.subscribe((u) => { last = 0; pals.value = u ? kept('lk-pals:' + u.id) || [] : []; palsAt.value = 0; cheers.value = {}; if (u) setTimeout(() => loadPals().catch(() => {}), 1500); });
export async function react(to, workout_id) { const { error } = await db.from('reactions').upsert({ from_id: uidOf(), to_id: to, workout_id }, { onConflict: 'from_id,to_id,workout_id', ignoreDuplicates: true }); if (error) return false; pals.value = pals.value.map((p) => (p.id === to ? { ...p, liked: [...p.liked, workout_id] } : p)); return true; }
export async function setShare(viewer, k, v) { const { error } = await db.from('shares').update({ [k]: v }).eq('owner', uidOf()).eq('viewer', viewer); if (error) throw error; pals.value = pals.value.map((p) => (p.id === viewer ? { ...p, mine: { ...p.mine, [k]: v } } : p)); }
