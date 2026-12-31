import { exercise, parts, isTimed } from './guides.js';
// Moving stretches before training, still ones after. Lists are in order of preference for each muscle.
const L = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.split(' ')]));
const WARM = L({ chest: 'wall-push-ups inchworm incline-push-ups', 'upper-back': 'cat-cow thread-the-needle-flow downward-dog-to-upward-dog', trapezius: 'thread-the-needle-flow bodyweight-lateral-raise', deltoids: 'bodyweight-lateral-raise downward-dog-to-upward-dog wall-push-ups', biceps: 'inchworm bodyweight-lateral-raise', triceps: 'wall-push-ups downward-dog-to-upward-dog', forearm: 'kneeling-wrist-stretch inchworm', abs: 'dead-bug cat-cow', obliques: 'torso-twists standing-side-bend-flow', 'lower-back': 'bird-dog cat-cow', quadriceps: 'bodyweight-squat leg-swing-front-to-back bodyweight-reverse-lunge', hamstring: 'bodyweight-good-morning leg-swing-front-to-back worlds-greatest-stretch', gluteal: 'glute-bridge lateral-leg-swing fire-hydrant', adductors: 'lateral-leg-swing side-lunge 90-90-switch', calves: 'bodyweight-calf-raise downward-dog-pedal', tibialis: 'downward-dog-pedal bodyweight-calf-raise' });
const COOL = L({ chest: 'doorway-chest-stretch cobra-stretch cross-body-shoulder-stretch', 'upper-back': 'childs-pose puppy-pose', trapezius: 'neck-side-stretch thread-the-needle', deltoids: 'cross-body-shoulder-stretch puppy-pose', biceps: 'doorway-chest-stretch kneeling-wrist-stretch', triceps: 'overhead-triceps-stretch', forearm: 'kneeling-wrist-stretch', abs: 'cobra-stretch sphinx-pose', obliques: 'standing-side-bend supine-spinal-twist', 'lower-back': 'childs-pose supine-spinal-twist', quadriceps: 'standing-quad-stretch kneeling-hip-flexor-stretch lying-quad-stretch', hamstring: 'seated-forward-fold standing-forward-fold wall-hamstring-stretch', gluteal: 'pigeon-stretch knee-to-chest-stretch', adductors: 'butterfly-stretch reclined-butterfly', calves: 'standing-calf-stretch', tibialis: 'hero-pose' });
const PULSE = { low: ['high-knees', 'jumping-jacks'], up: ['jumping-jacks', 'high-knees'] };
const EASY = ['jumping-jacks', 'high-knees', 'heel-flicks', 'walking', 'jump-rope', 'treadmill-running', 'stationary-bike', 'elliptical-trainer', 'rowing-machine'], LONG = EASY.slice(3).filter((x) => x !== 'jump-rope');
const SIDED = 'thread-the-needle-flow leg-swing-front-to-back lateral-leg-swing fire-hydrant side-lunge neck-side-stretch thread-the-needle cross-body-shoulder-stretch overhead-triceps-stretch standing-side-bend supine-spinal-twist standing-quad-stretch kneeling-hip-flexor-stretch lying-quad-stretch wall-hamstring-stretch pigeon-stretch knee-to-chest-stretch standing-calf-stretch'.split(' ');
// Standing moves come first, so you get up and down once.
const FLOOR = 'cat-cow bird-dog dead-bug glute-bridge fire-hydrant thread-the-needle-flow kneeling-wrist-stretch 90-90-switch kneeling-hip-flexor-stretch lying-quad-stretch puppy-pose childs-pose thread-the-needle hero-pose pigeon-stretch butterfly-stretch seated-forward-fold cobra-stretch sphinx-pose knee-to-chest-stretch supine-spinal-twist reclined-butterfly wall-hamstring-stretch'.split(' ');
export const LOWER = ['quadriceps', 'hamstring', 'gluteal', 'adductors', 'calves', 'tibialis'];
const count = (i) => (Array.isArray(i.sets) ? i.sets.length : i.sets);
// Muscles in this workout, the hardest worked first.
export const worked = (items) => { const o = {}; for (const i of items) for (const p of parts(exercise(i.ex).m)) o[p] = (o[p] || 0) + count(i); return Object.entries(o).sort((a, b) => b[1] - a[1]).map((x) => x[0]); };
export const move = (id, kind) => { const two = SIDED.includes(id); return { id, two, secs: kind === 'cool' ? 30 : EASY.includes(id) ? (LONG.includes(id) ? 180 : 60) : two ? 20 : 40 }; };
function choose(pool, ps, n, skip) {
  const out = []; for (let r = 0; r < 3 && out.length < n; r++) for (const p of ps) { const x = (pool[p] || [])[r]; if (out.length < n && x && !out.includes(x) && !skip.includes(x) && (r === 0 || out.length < Math.min(n, 4))) out.push(x); }
  return out.sort((a, b) => FLOOR.indexOf(a) - FLOOR.indexOf(b));
}
export function warmup(items) {
  const ps = worked(items), has = items.map((i) => i.ex), low = items.filter((i) => parts(exercise(i.ex).m).some((p) => LOWER.includes(p))).length, pulse = PULSE[low * 2 >= items.length ? 'low' : 'up'].find((x) => !has.includes(x)) || 'heel-flicks';
  return [pulse, ...choose(WARM, ps, 4, has)].map((x) => move(x, 'warm'));
}
export const cooldown = (items) => choose(COOL, worked(items), 6, []).map((x) => move(x, 'cool'));
export const others = (id, kind, items, used) => { const pool = kind === 'cool' ? COOL : WARM, l = EASY.includes(id) && kind === 'warm' ? EASY : [...new Set([...worked(items), ...Object.keys(pool)].filter((p) => (pool[p] || []).includes(id)).concat(worked(items)).flatMap((p) => pool[p] || []))]; return l.filter((x) => !used.includes(x)).slice(0, 8); };
// Two lighter sets before the first heavy lift of each half of the body.
export function ramps(items, kgOf) {
  const out = []; for (const low of [true, false]) {
    const i = items.find((x) => { const e = exercise(x.ex), p = parts(e.m); return p.length && p.some((q) => LOWER.includes(q)) === low && !isTimed(e) && kgOf(x) >= 10 && e.eq !== 'none'; }); if (!i) continue;
    const e = exercise(i.ex), kg = kgOf(i), step = e.eq === 'dumbbell' ? 1 : 2.5, min = e.eq === 'barbell' ? 20 : step, sets = [];
    for (const [k, reps] of kg < 20 ? [[0.6, 8]] : [[0.5, 8], [0.75, 4]]) { const w = Math.max(min, Math.round((kg * k) / step) * step); if (w < kg && !sets.some((s) => s.kg === w)) sets.push({ kg: w, reps }); }
    if (sets.length) out.push({ ex: i.ex, kg, sets, at: items.indexOf(i) });
  } return out.sort((a, b) => a.at - b.at);
}
export const READY = 6;
export const total = (l, r = []) => l.reduce((a, m) => a + (READY + m.secs) * (m.two ? 2 : 1), 0) + r.reduce((a, x) => a + x.sets.length * 45, 0);
