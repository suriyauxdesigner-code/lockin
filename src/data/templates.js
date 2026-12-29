// [exercise, sets, reps (or seconds), starting kg]. The starting weights are light on purpose.
const d = (n, items, mins) => ({ n, mins, items: items.map(([ex, sets, reps, kg]) => ({ ex, sets, reps, kg: kg || 0 })) });
const PUSH = (k) => d('Push', [['bench-press', 4, 8, 30], ['ohp', 3, 8, 20], ['incline-db-press', 3, 10, 10], ['lateral-raise', 3, 12, 5], ['tricep-pushdown', 3, 12, 15]], 60);
const PULL = () => d('Pull', [['lat-pulldown', 4, 10, 30], ['barbell-row', 3, 8, 30], ['seated-cable-row', 3, 10, 25], ['face-pull', 3, 15, 10], ['bicep-curl', 3, 12, 7]], 60);
const LEGS = () => d('Legs', [['squat', 4, 8, 30], ['romanian-deadlift', 3, 10, 30], ['leg-press', 3, 10, 60], ['leg-curl', 3, 12, 20], ['standing-calf-raise', 4, 12, 20]], 60);
export const TEMPLATES = [
  { id: 'full', n: 'Full body', ph: 'squat-peak', level: 'Beginner', place: 'Gym', weeks: 12, week: [2, 4, 6], about: 'Every main muscle, three times a week. The best place to start, because you practise each lift often.', days: [
    d('Day A', [['squat', 4, 8, 30], ['bench-press', 4, 8, 30], ['barbell-row', 3, 10, 25], ['lateral-raise', 3, 12, 5], ['plank', 3, 45]], 55),
    d('Day B', [['romanian-deadlift', 4, 8, 30], ['ohp', 3, 8, 20], ['lat-pulldown', 3, 10, 30], ['hammer-curl', 3, 12, 7], ['dead-bug', 3, 10]], 55),
    d('Day C', [['leg-press', 4, 10, 60], ['incline-db-press', 3, 10, 10], ['seated-cable-row', 3, 10, 25], ['leg-curl', 3, 12, 20], ['tricep-pushdown', 3, 12, 15]], 55)] },
  { id: 'upper', n: 'Upper, lower', ph: 'lat-pulldown-peak', level: 'Intermediate', place: 'Gym', weeks: 8, week: [1, 2, 4, 5], about: 'Four days, with each half of your body trained twice. A good next step after a few months of full body.', days: [
    d('Upper 1', [['bench-press', 4, 8, 30], ['barbell-row', 4, 8, 30], ['dumbbell-shoulder-press', 3, 10, 8], ['lat-pulldown', 3, 10, 30], ['bicep-curl', 3, 12, 7]], 60),
    d('Lower 1', [['squat', 4, 8, 30], ['romanian-deadlift', 3, 10, 30], ['leg-extension', 3, 12, 20], ['standing-calf-raise', 4, 12, 20], ['plank', 3, 45]], 60),
    d('Upper 2', [['incline-db-press', 4, 10, 10], ['seated-cable-row', 4, 10, 25], ['ohp', 3, 8, 20], ['face-pull', 3, 15, 10], ['tricep-pushdown', 3, 12, 15]], 60),
    d('Lower 2', [['deadlift', 3, 5, 40], ['leg-press', 4, 10, 60], ['leg-curl', 3, 12, 20], ['hip-thrust', 3, 10, 30], ['dead-bug', 3, 10]], 60)] },
  { id: 'ppl', n: 'Push, pull, legs', ph: 'ohp-peak', level: 'Intermediate', place: 'Gym', weeks: 8, week: [1, 2, 3, 4, 5, 6], about: 'Six shorter sessions that train each muscle twice a week. Best if you enjoy going to the gym often.', days: [PUSH(), PULL(), LEGS(), PUSH(), PULL(), LEGS()] },
  { id: 'home', n: 'Home, dumbbells only', ph: 'db-goblet-squat-peak', level: 'Beginner', place: 'Home', weeks: 8, week: [1, 3, 5], about: 'One pair of dumbbells is enough. Use the floor if you don’t have a bench.', days: [
    d('Day A', [['db-goblet-squat', 4, 10, 8], ['db-bench-press', 3, 10, 8], ['single-arm-db-row', 3, 10, 8], ['lateral-raise', 3, 12, 4], ['plank', 3, 30]], 40),
    d('Day B', [['dumbbell-romanian-deadlift', 4, 10, 8], ['dumbbell-shoulder-press', 3, 10, 6], ['db-lunge', 3, 10, 5], ['hammer-curl', 3, 12, 6], ['dead-bug', 3, 10]], 40),
    d('Day C', [['db-goblet-squat', 3, 12, 8], ['push-up', 3, 10], ['single-arm-db-row', 3, 12, 8], ['bicep-curl', 3, 12, 6], ['side-plank', 2, 30]], 40)] },
  { id: 'none', n: 'No equipment', ph: 'push-up-peak', level: 'Beginner', place: 'Home', weeks: 6, week: [1, 3, 5], about: 'Just you and some floor space. Good for travel, or for building the habit first.', days: [
    d('Day A', [['bodyweight-squat', 3, 15], ['push-up', 3, 10], ['glute-bridge', 3, 15], ['bird-dog', 3, 10], ['plank', 3, 30]], 30),
    d('Day B', [['reverse-lunge', 3, 10], ['push-up', 3, 10], ['superman', 3, 12], ['dead-bug', 3, 10], ['side-plank', 2, 30]], 30),
    d('Day C', [['bodyweight-squat', 4, 15], ['push-up', 4, 8], ['glute-bridge', 3, 20], ['reverse-lunge', 3, 10], ['plank', 3, 40]], 30)] },
];
export const template = (id) => TEMPLATES.find((t) => t.id === id);
