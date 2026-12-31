// Ready workouts: [exercise, sets, reps (or seconds), starting kg]. Starting weights are light on purpose.
// Each plan has enough different days for up to six sessions a week, and no exercise appears twice in a week.
const L = (s) => s.split(' ').map((x) => { const [ex, reps, kg] = x.split(':'); return { ex, reps: +reps, kg: +kg || 0 }; });
// Full body: one exercise from every row, a different one each day.
const FULL = {
  gym: ['squat:8:30 romanian-deadlift:8:30 leg-press:10:60 front-squat:8:20 hip-thrust:10:30 deadlift:6:40', 'bench-press:8:30 ohp:8:20 incline-db-press:10:10 chest-press-machine:10:20 dumbbell-shoulder-press:10:8 incline-bench-press:8:20', 'barbell-row:10:25 lat-pulldown:10:30 seated-cable-row:10:25 single-arm-db-row:10:10 t-bar-row:10:20 close-grip-lat-pulldown:10:30', 'leg-curl:12:20 leg-extension:12:20 standing-calf-raise:12:20 seated-leg-curl:12:20 bulgarian-split-squat:10:5 hip-abduction:15:20', 'lateral-raise:12:5 hammer-curl:12:7 tricep-pushdown:12:15 face-pull:15:10 bicep-curl:12:7 overhead-tricep-extension:12:8', 'plank:45 dead-bug:10 cable-crunch:12:15 side-plank:30 hanging-knee-raise:10 russian-twist:20'].map(L),
  home: ['db-goblet-squat:10:8 dumbbell-romanian-deadlift:10:8 db-lunge:10:5 db-sumo-squat:12:10 dumbbell-split-squat:10:5 db-squat:12:8', 'db-bench-press:10:8 dumbbell-shoulder-press:10:6 push-up:10 arnold-press:10:6 dumbbell-floor-press:10:8 seated-db-press:10:6', 'single-arm-db-row:10:8 bent-over-db-row:10:8 db-pullover:12:8 dumbbell-reverse-fly:12:4 renegade-row:8:5 db-shrug:12:10', 'glute-bridge:15 dumbbell-calf-raise:15:10 dumbbell-hip-thrust:12:12 single-leg-romanian-deadlift:10:5 reverse-lunge:10:5 db-step-up-to-balance:10:4', 'lateral-raise:12:4 hammer-curl:12:6 overhead-tricep-extension:12:6 bicep-curl:12:6 tricep-kickback:12:4 concentration-curl:12:5', 'plank:30 dead-bug:10 side-plank:30 bird-dog:10 russian-twist:20 dumbbell-side-bend:12:8'].map(L),
  none: ['bodyweight-squat:15 bodyweight-reverse-lunge:10 split-squat:10 side-lunge:10 walking-lunge:12 squat-pulse:15', 'push-up:10 incline-push-ups:12 wide-grip-push-ups:8 pike-push-ups:8 knee-push-ups:12 diamond-push-ups:6', 'superman:12 bodyweight-good-morning:15 bird-dog:10 back-extension:12 inchworm:8 locust-pose:20', 'glute-bridge:15 bodyweight-calf-raise:20 single-leg-glute-bridge:10 glute-kickback:12 fire-hydrant:12 step-ups:10', 'bench-dips:10 mountain-climbers:20 wall-sit:30 crab-dips:10 bear-crawl:10 downward-dog-to-upward-dog:8', 'plank:30 dead-bug:10 side-plank:30 bicycle-crunch:20 reverse-crunches:12 hollow-body-hold:20'].map(L),
};
const DAY = Object.fromEntries(`Upper 1=bench-press:8:30 barbell-row:8:30 dumbbell-shoulder-press:10:8 lat-pulldown:10:30 bicep-curl:12:7 tricep-pushdown:12:15
Lower 1=squat:8:30 romanian-deadlift:10:30 leg-extension:12:20 standing-calf-raise:12:20 plank:45
Upper 2=incline-db-press:10:10 seated-cable-row:10:25 ohp:8:20 face-pull:15:10 hammer-curl:12:7 overhead-tricep-extension:12:8
Lower 2=deadlift:5:40 leg-press:10:60 leg-curl:12:20 hip-thrust:10:30 dead-bug:10
Upper 3=chest-press-machine:10:20 single-arm-db-row:10:10 lateral-raise:12:5 cable-fly:12:8 cable-curl:12:10 skull-crusher:10:10
Lower 3=front-squat:8:20 bulgarian-split-squat:10:5 seated-leg-curl:12:20 seated-calf-raise:15:15 hanging-knee-raise:10
Push 1=bench-press:8:30 ohp:8:20 incline-db-press:10:10 lateral-raise:12:5 tricep-pushdown:12:15
Pull 1=lat-pulldown:10:30 barbell-row:8:30 face-pull:15:10 bicep-curl:12:7 shrug:12:30
Legs 1=squat:8:30 romanian-deadlift:10:30 leg-extension:12:20 standing-calf-raise:12:20 plank:45
Push 2=incline-bench-press:8:20 dumbbell-shoulder-press:10:8 cable-fly:12:8 cable-lateral-raise:12:5 overhead-tricep-extension:12:8
Pull 2=seated-cable-row:10:25 single-arm-db-row:10:10 straight-arm-pulldown:12:15 cable-reverse-fly:15:5 hammer-curl:12:7
Legs 2=leg-press:10:60 hip-thrust:10:30 leg-curl:12:20 seated-calf-raise:15:15 hanging-knee-raise:10
Chest=bench-press:8:30 incline-db-press:10:10 chest-press-machine:10:20 cable-fly:12:8 machine-chest-fly:12:20
Back=lat-pulldown:10:30 barbell-row:8:30 seated-cable-row:10:25 straight-arm-pulldown:12:15 shrug:12:30
Legs=squat:8:30 leg-press:10:60 romanian-deadlift:10:30 leg-extension:12:20 leg-curl:12:20 standing-calf-raise:12:20
Shoulders=ohp:8:20 dumbbell-shoulder-press:10:8 lateral-raise:12:5 cable-reverse-fly:15:5 face-pull:15:10
Arms=close-grip-bench-press:8:20 barbell-curl:10:15 tricep-pushdown:12:15 hammer-curl:12:7 overhead-tricep-extension:12:8 preacher-curl:12:10
Core and calves=plank:45 cable-crunch:12:15 hanging-knee-raise:10 russian-twist:20 seated-calf-raise:15:15`.split('\n').map((l) => { const [n, x] = l.split('='); return [n, L(x)]; }));

export const PLANS = [
  { id: 'full', n: 'Full body', ph: 'squat-peak', level: 'Beginner', place: 'gym', weeks: 12, days: 3, min: 2, max: 6, about: 'Every main muscle in every session. The best place to start, because you practise the big lifts often.' },
  { id: 'upper', n: 'Upper, lower', ph: 'lat-pulldown-peak', level: 'Intermediate', place: 'gym', weeks: 8, days: 4, min: 2, max: 6, list: ['Upper 1', 'Lower 1', 'Upper 2', 'Lower 2', 'Upper 3', 'Lower 3'], about: 'Top half one day, bottom half the next. A good next step after a few months of full body.' },
  { id: 'ppl', n: 'Push, pull, legs', ph: 'ohp-peak', level: 'Intermediate', place: 'gym', weeks: 8, days: 6, min: 3, max: 6, list: ['Push 1', 'Pull 1', 'Legs 1', 'Push 2', 'Pull 2', 'Legs 2'], about: 'Shorter sessions, each with one job. Works best with three or six days.' },
  { id: 'part', n: 'One muscle a day', ph: 'bench-press-peak', level: 'Experienced', place: 'gym', weeks: 8, days: 5, min: 5, max: 6, list: ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core and calves'], about: 'Lots of work for one muscle, then a week to recover. Best if you already train often.' },
  { id: 'home', n: 'Full body, dumbbells', ph: 'db-goblet-squat-peak', level: 'Beginner', place: 'home', weeks: 8, days: 3, min: 2, max: 6, about: 'One pair of dumbbells is enough. Use the floor if you don’t have a bench.' },
  { id: 'none', n: 'Full body, no equipment', ph: 'push-up-peak', level: 'Beginner', place: 'none', weeks: 6, days: 3, min: 2, max: 6, about: 'Just you and some floor space. Good for travel, or for building the habit first.' },
];
export const planOf = (id) => PLANS.find((p) => p.id === id);
export const WEEKS = { 1: [1], 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6], 7: [0, 1, 2, 3, 4, 5, 6] };
// How many different workouts take turns when you train every other day.
export const TURNS = { full: 4, upper: 4, ppl: 6, part: 6, home: 4, none: 4 };
export const minutes = (items) => Math.round((items.reduce((a, x) => a + x.sets, 0) * 2.9 + 6) / 5) * 5;
// Sets and reps follow the goals, experience and how often you train.
function tune(items, { goals = ['muscle'], level = 'new', days = 3 }, full) {
  const strong = goals.includes('strong'), muscle = goals.includes('muscle'), lose = goals.includes('lose');
  return items.map((x, i) => {
    const main = i < (full ? 3 : 2), timed = x.reps >= 20 && !x.kg && /plank|hold|sit|pose/.test(x.ex); let sets = main ? (strong || muscle ? 4 : 3) : 3, reps = x.reps;
    if (level === 'new') sets -= main ? 1 : 0; if (level === 'pro' && main && days < 5) sets += 1; if (full && days >= 5) sets = Math.min(sets, main ? 3 : 2); if (full && days >= 4 && i > 2) sets = Math.min(sets, 2);
    if (!timed && x.kg) { if (strong && main && !lose) reps = Math.min(reps, 5); else if (lose && !muscle && !strong) reps = Math.max(reps, 12); }
    return { ex: x.ex, sets, reps, kg: x.kg };
  });
}
const fullDay = (place, i, o) => tune(FULL[place].map((row) => row[i % row.length]), o, true);
const day = (n, items) => ({ n, items, mins: minutes(items) });
export function build(id, n, o = {}) {
  const p = planOf(id), k = Math.max(p.min, Math.min(p.max, n)), opt = { ...o, days: k };
  return Array.from({ length: k }, (_, i) => (p.list ? day(p.list[i], tune(DAY[p.list[i]], opt)) : day('Workout ' + 'ABCDEF'[i], fullDay(p.place, i, opt))));
}
export const suit = (days, place, level) => (place !== 'gym' ? place : days >= 6 && level !== 'new' ? 'ppl' : days >= 4 && level !== 'new' ? 'upper' : 'full');
// Everything a single day can be filled with.
export const ready = (o) => [['Full body, gym', 'gym'], ['Full body, dumbbells', 'home'], ['Full body, no equipment', 'none']].map(([t, k]) => ({ t, k, l: 'ABCDEF'.split('').map((c, i) => day('Workout ' + c, fullDay(k, i, o))) })).concat([{ t: 'By body part', k: 'part', l: Object.keys(DAY).map((n) => day(n, tune(DAY[n], o))) }]);
