// Body numbers: BMI, targets and how long a goal takes.
import { iso, shift } from './store.js';
export const LB = 2.20462;
export const bmi = (kg, cm) => kg / (cm / 100) ** 2;
export const kgAt = (b, cm) => b * (cm / 100) ** 2;
// Cut-offs used for Indian adults, which are lower than the worldwide ones.
export const BANDS = [['Underweight', 0, 18.5, 'z1'], ['Healthy', 18.5, 23, 'z2'], ['Overweight', 23, 25, 'z3'], ['Obesity range', 25, 60, 'z4']];
export const band = (b) => BANDS.find((x) => b < x[2]) || BANDS[3];
export const BUILDS = [['slim', 'Slim', 'Light and lean', [20, 19.5]], ['fit', 'Fit', 'Healthy, with some muscle', [21.8, 21]], ['athletic', 'Athletic', 'Clearly muscular and lean', [23.5, 22]], ['big', 'Bodybuilder', 'As much muscle as you can add', [26, 23.5]]];
export const buildKg = (id, cm, sex) => Math.round(kgAt((BUILDS.find((b) => b[0] === id) || BUILDS[1])[3][sex === 'f' ? 1 : 0], cm) * 2) / 2;
export const lowest = (cm) => Math.ceil(kgAt(18.5, cm) * 2) / 2;
export const feet = (cm) => { const t = Math.round(cm / 2.54); return Math.floor(t / 12) + '′ ' + (t % 12) + '″'; };
const BASE = { sit: 1.3, feet: 1.42, hard: 1.58 };
// The fastest change that is still sensible, in kg a week.
export const limit = (kg, diff, goals = []) => (diff < 0 ? Math.min(0.8, kg * (goals.includes('muscle') ? 0.006 : 0.0075)) : Math.min(0.35, kg * 0.0035));
export const soonest = (kg, goal, goals) => Math.max(2, Math.ceil(Math.abs(goal - kg) / limit(kg, goal - kg, goals)));
// Mifflin-St Jeor resting energy, daily movement, training, then the goal.
export function targetsFor({ goals = ['active'], sex, age, height, weight, goalKg, weeks, activity = 'sit', days = 3 }) {
  const rest = 10 * weight + 6.25 * height - 5 * age + (sex === 'm' ? 5 : -161), use = rest * ((BASE[activity] || 1.3) + days * 0.025), teen = age < 18;
  const diff = teen || !goalKg ? 0 : goalKg - weight, far = Math.abs(diff) >= 0.5, cap = limit(weight, diff, goals), want = far ? Math.min(cap, Math.abs(diff) / Math.max(1, weeks || 12)) * Math.sign(diff) : 0;
  let k = use + (want * 7700) / 7; if (!far && !teen) k += goals.includes('lose') && goals.includes('muscle') ? -150 : goals.includes('muscle') ? 150 : 0;
  k = Math.round(Math.max(k, teen ? use : 0, rest, sex === 'm' ? 1500 : 1200) / 10) * 10;
  const rate = far ? ((k - use) * 7) / 7700 : 0, need = far && Math.abs(rate) > 0.02 ? Math.ceil(Math.abs(diff / rate)) : 0;
  const per = goals.includes('muscle') && goals.includes('lose') ? 2 : goals.includes('muscle') || goals.includes('lose') ? 1.8 : goals.includes('strong') ? 1.7 : 1.4, ref = Math.min(weight, kgAt(27, height));
  const p = Math.round((ref * per) / 5) * 5, f = Math.round((k * 0.27) / 9 / 5) * 5;
  return { kcal: k, p, f, c: Math.max(50, Math.round((k - p * 4 - f * 9) / 4 / 5) * 5), water: Math.min(4000, Math.max(2000, Math.round((weight * 35) / 250) * 250)), use: Math.round(use / 10) * 10, rate, weeks: need, date: need ? shift(iso(), need * 7) : null };
}
