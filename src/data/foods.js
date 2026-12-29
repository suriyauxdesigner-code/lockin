import { TABLE } from './ingredients.js';
import { INDIAN } from './indian.js';
import dishes from '../gen/dishes.json';
import { FIRST, MORE } from './pictures.js';
const KEY = ['kcal', 'p', 'c', 'f', 'fib', 'fe', 'ca', 'vc'];
export const NUT = KEY;
export const scale = (v, k) => Object.fromEntries(KEY.map((n) => [n, (v[n] || 0) * k]));
export const add = (list) => list.reduce((s, x) => { for (const k of KEY) s[k] += x[k] || 0; return s; }, Object.fromEntries(KEY.map((k) => [k, 0])));
const LIQUID = new Set('milk wholemilk skimmilk soymilk almondmilk buttermilk coconutmilk coconutwater juice sugarcane sodasoft beer lemon vinegar'.split(' '));
// Household sizes for each kind of food, in grams (millilitres for liquids).
const SIZES = { d: [['glass', 250], ['cup', 200], ['small cup', 120], ['tbsp', 15], ['ml', 1]], s: [['bowl', 200], ['katori', 150], ['cup', 240], ['ladle', 60], ['tbsp', 15], ['ml', 1]], g: [['bowl', 200], ['katori', 150], ['cup', 240], ['ladle', 60], ['tbsp', 16], ['ml', 1]], r: [['plate', 280], ['bowl', 200], ['katori', 120], ['cup', 165], ['tbsp', 12]], v: [['katori', 100], ['cup', 160], ['bowl', 150], ['plate', 200], ['tbsp', 14]], b: [['bowl', 150], ['katori', 90], ['cup', 140], ['plate', 220], ['handful', 30]], h: [['katori', 150], ['bowl', 200], ['cup', 240], ['tbsp', 20]], c: [['tbsp', 18], ['tsp', 6], ['katori', 140], ['cup', 240]] };
const uniq = (l) => { const o = new Map(); for (const u of l) if (u.g > 0 && !o.has(u.k)) o.set(u.k, u); return [...o.values()]; };
const COUNT = /^(small|medium|large|half|slice|cube|tbsp|tsp|cup|glass|scoop|handful|katori|plate|ladle|ml|sprig|pack|can|base|medium)$/;
const some = (k, g) => [{ k, g }, { k: 'small ' + k, g: Math.round(g * 0.75) }, { k: 'large ' + k, g: Math.round(g * 1.3) }, { k: 'half ' + k, g: Math.round(g * 5) / 10 }];
const basics = TABLE.map((l) => {
  const [key, , n, ph, v, u, a] = l.split('|'), per = {}; v.split(',').forEach((x, i) => { per[KEY[i]] = +x; });
  const own = u.split(',').map((x) => { const [k, g] = x.split(':'); return { k, g: +g }; }), has = (k) => (own.find((x) => x.k === k) || {}).g, more = [];
  if (LIQUID.has(key)) { more.push({ k: 'glass', g: 240 }, { k: 'cup', g: 200 }, { k: 'tbsp', g: 15 }, { k: 'ml', g: 1 }); }
  else { const c = has('cup'), t = has('tbsp'), m = has('medium'), one = own[0]; if (m) more.push({ k: 'small', g: Math.round(m * 0.7) }, { k: 'large', g: Math.round(m * 1.35) }); if (m || (c && per.kcal < 110)) more.push({ k: 'cup', g: c || 135 }, { k: 'katori', g: Math.round((c || 135) * 0.62) }); if (c) more.push({ k: 'katori', g: Math.round(c * 0.62) }, { k: 'tbsp', g: Math.round((c / 16) * 10) / 10 }); if (t) more.push({ k: 'tsp', g: Math.round((t / 3) * 10) / 10 }, { k: 'cup', g: Math.round(t * 16) }); if (!COUNT.test(one.k)) more.push(...some(one.k, one.g).slice(1)); if (one.k === 'slice') more.push({ k: 'half slice', g: one.g / 2 }, { k: 'large slice', g: Math.round(one.g * 1.35) }); if (one.k === 'katori' || one.k === 'piece') more.push({ k: 'cup', g: 150 }, { k: 'bowl', g: 200 }); }
  return { id: 'b:' + n, key, n, a, ph, per, units: uniq([...own, ...more]), ml: LIQUID.has(key) };
});
const byKey = Object.fromEntries(basics.map((x) => [x.key, x]));
// First match wins, so the more specific names come first.
const PIC = [['masala dosa', 'masaladosa'], ['semolina idli|instant idli|^idli', 'idli'], ['uttapam', 'uttapam'], ['pesarattu', 'pesarattu'], ['dosa', 'dosa'], ['sambar(?! powder)', 'sambar'], ['upma', 'upma'], ['pongal', 'pongal'], ['vada pav', 'vadapav'], ['urad dal vada|medu vada', 'vada'], ['appam', 'appam'], ['puttu', 'puttu'], ['bhatura', 'bhatura'], ['naan', 'naan'], ['thepla', 'thepla'], ['parantha|paratha', 'paratha'], ['poori', 'poori'], ['chapati|roti', 'chapati'], ['biryani', 'biryani'], ['curd rice', 'curdrice'], ['lemon rice', 'lemonrice'], ['pulao|fried rice', 'pulao'], ['khichri|khichdi', 'khichdi'], ['boiled rice', 'rice'], ['dal makhani|whole urad|maa cha', 'dalmakhani'], ['kidney bean|rajmah', 'rajma'], ['chickpea.*curry|chole', 'chana'], ['rasam', 'rasam'], ['spinach paneer|palak paneer', 'palakpaneer'], ['pea paneer|matar paneer', 'matarpaneer'], ['paneer.*tikka', 'paneertikka'], ['shahi paneer|paneer.*(curry|korma|lababdar|butter|kadhai)|kadhai paneer|methi malai paneer', 'shahipaneer'], ['paneer bhurji', 'paneerbhurji'], ['kheer', 'kheer'], ['halwa', 'halwa'], ['gulab jamun', 'gulabjamun'], ['butter chicken|creamy chicken', 'butterchicken'], ['tandoori chicken', 'tandoori'], ['chicken.*(tikka|kebab)', 'chickentikka'], ['chicken korma', 'korma'], ['chicken curry|chicken masala|handi chicken|tomato chicken|chicken stew', 'chickencurry'], ['roast chicken|lemon chicken|cajun chicken', 'grilledchicken'], ['mutton.*(curry|korma|piaza)|rogan', 'muttoncurry'], ['egg curry', 'eggcurry'], ['omelet', 'omelette'], ['scrambled egg|egg bhujia', 'eggbhurji'], ['boiled egg', 'boiledegg'], ['fish curry|tomato fish|fish in coconut', 'fishcurry'], ['fried fish|tandoori fish|fish tikka', 'fishfry'], ['potato.*cauliflower|aloo gobi', 'aloogobi'], ['bharta', 'baingan'], ['okra|bhindi', 'bhindi'], ['kadhi', 'kadhi'], ['raita', 'raita'], ['lassi', 'lassi'], ['buttermilk', 'buttermilk'], ['garam chai|^hot tea', 'chai'], ['coffee(?! biscuit)', 'coffee'], ['dhokla', 'dhokla'], ['samosa', 'samosa'], ['pakora', 'pakora'], ['pav bhaji', 'pavbhaji'], ['sabudana kh', 'sabudana'], ['avial', 'avial'], ['dal(?!.*(burfi|halwa|premix|mixture|sweet))|lentil', 'dal'], ['fruit salad', 'fruitsalad'], ['sprout.*(salad|chat)', 'sprouts'], ['sandwich', 'sandwich'], ['pizza', 'pizza'], ['spaghetti|macaroni|pasta|lasagne', 'pasta'], ['noodle|chowmein', 'noodles'], ['chutney', 'chutney'], ['salad', 'salad']].map(([r, s]) => [new RegExp(r, 'i'), s]);
export const pic = (n) => { const h = [...FIRST, ...PIC, ...MORE].find(([r]) => r.test(n)); return h ? h[1] : ''; };
const SWELL = new Set('rice idli wholewheat millet quinoa semiya rava couscous poha pastadry noodledry maggi toor moongdal greenmoong masoor urad uradwhole chanadal chickpea rajma blackchana cowpea moth horsegram soybean soyachunks drypeas oats sago'.split(' '));
// Nutrition of a dish from its ingredients: total, then per 100 g of cooked food.
const total = (ings) => add(ings.map((i) => scale(food(i.id).per, i.g / 100)));
const per100 = (ings, W, form) => { const v = scale(total(ings), 100 / W); if (!/[bcd]/.test(form)) v.vc *= 0.6; return v; };
const sizes = (form, unit, g) => uniq([...(form === 'p' ? some(unit, g) : [{ k: unit, g }]), ...(SIZES[form] || []).map(([k, x]) => ({ k, g: x })), ...(form === 'p' && g > 170 ? [{ k: 'bowl', g: 200 }] : [])]);
const make = (id, n, a, form, unit, g, W, list) => { const ings = list.map(([k, q]) => ({ id: byKey[k].id, g: q })), x = { id, n, a, ph: pic(n), form, std: 1, ml: form === 'd' || form === 's', units: sizes(form, unit, g), recipe: { ings, W, form } }; let c; Object.defineProperty(x, 'per', { enumerable: true, get: () => c || (c = per100(ings, W, form)) }); return x; };
// The same dish with changed ingredients: weight and every portion follow.
export function remix(x, ings) { const r = x.recipe, was = Object.fromEntries(r.ings.map((i) => [i.id, i.g])); let W = r.W; const now = {}; for (const i of ings) now[i.id] = (now[i.id] || 0) + i.g; for (const id of new Set([...Object.keys(was), ...Object.keys(now)])) { const d = (now[id] || 0) - (was[id] || 0); W += d * (SWELL.has(food(id).key) ? 2.6 : r.form === 'd' || r.form === 'b' ? 1 : 0.88); } W = Math.max(W, 5); const k = W / r.W; return { ...x, id: x.id, per: ings.length ? per100(ings, W, r.form) : scale({}, 0), units: x.units.map((u) => (/^(ml|tbsp|tsp|cup|small cup|glass|ladle)$/.test(u.k) ? u : { ...u, g: Math.round(u.g * k * 10) / 10 })), recipe: { ...r, ings, W } }; }
export const extra = (units) => uniq([...units, ...SIZES.g.filter(([k]) => k !== 'ml').map(([k, g]) => ({ k, g }))]);
const mine = INDIAN.map(([n, a, form, u, W, l]) => { const [k, g] = u.split(':'); return () => make('i:' + n, n, a, form, k, +g, +W, l.split(' ').map((x) => { const [q, y] = x.split(':'); return [q, +y]; })); });
const byId = new Map(basics.map((x) => [x.id, x]));
export const food = (id) => byId.get(id);
const indian = [...mine.map((f) => f()), ...dishes.map(([id, n, a, form, unit, g, W, l]) => make('d:' + id, n, a, form, unit, g, W, l))];
export const FOODS = [...basics, ...indian];
export const INGREDIENTS = basics;
for (const x of indian) byId.set(x.id, x);
const VEG = new Set(basics.slice(basics.findIndex((x) => x.key === 'onion'), basics.findIndex((x) => x.key === 'coriander') + 1).map((x) => x.key).filter((k) => !/cucumber|corn|carrot|sprouts/.test(k)));
export function search(q, list = FOODS, max = 40) {
  const w = q.toLowerCase().replace(/lad(y|ies)[’']?s?\s*fingers?|bhendi|vendak+ai/g, 'okra').replace(/egg ?plant|kathirik+ai/g, 'brinjal').replace(/capsicum fry/g, 'capsicum').replace(/chappathi|chapathi/g, 'chapati').replace(/briyani|biriyani/g, 'biryani').replace(/porotta|barotta/g, 'parotta').trim().split(/\s+/).filter(Boolean); if (!w.length) return [];
  const out = [];
  for (const x of list) {
    const n = x.n.toLowerCase(), all = n + ' ' + (x.a || '').toLowerCase();
    if (!w.every((t) => all.includes(t))) continue;
    out.push([(n === w.join(' ') ? 0 : n.startsWith(w[0]) ? 1 : new RegExp('\\b' + w[0].replace(/[^a-z0-9]/g, '')).test(all) ? 2 : 3) + (x.id[0] === 'i' ? 0 : x.id[0] === 'd' ? 0.4 : / raw| dry|flour|seeds|powder|stem|flower|leaves/i.test(x.n) ? 0.8 : /cooked|boiled/.test(x.n) ? -0.2 : VEG.has(x.key) ? 1.9 : 0) + (x.ph ? 0 : 0.3) + n.length / 500, x]);
  }
  return out.sort((a, b) => a[0] - b[0]).slice(0, max).map((x) => x[1]);
}
// Ready-made days. Amounts are in the food's first unit unless a unit is named.
export const DAYS = [
  { id: 'south', n: 'South Indian day', ph: 'idli', tag: 'Eggs', meals: { Breakfast: [['b:Idli', 3], ['b:Egg, boiled', 2]], Lunch: [['b:Rice, cooked', 2], ['d:Sambar', 1], ['b:Curd', 1]], Snack: [['b:Banana', 1, 'medium'], ['b:Peanuts', 1, 'handful']], Dinner: [['b:Dosa, plain', 2], ['d:Egg curry', 1]] } },
  { id: 'veg', n: 'Vegetarian protein day', ph: 'palakpaneer', tag: 'Vegetarian', meals: { Breakfast: [['b:Oats, dry', 0.75, 'cup'], ['b:Milk, toned', 1], ['b:Almonds', 10]], Lunch: [['b:Chapati', 3], ['d:Kidney bean curry', 1], ['b:Curd', 1]], Snack: [['b:Greek yogurt', 1], ['b:Apple', 1]], Dinner: [['b:Rice, cooked', 1], ['d:Spinach paneer', 1], ['b:Paneer', 0.5, 'katori']] } },
  { id: 'chicken', n: 'Egg and chicken day', ph: 'grilledchicken', tag: 'Meat', meals: { Breakfast: [['b:Bread, brown', 3], ['b:Egg, boiled', 3], ['b:Milk, toned', 1]], Lunch: [['b:Rice, cooked', 2], ['b:Chicken breast, cooked', 1], ['b:Curd', 1]], Snack: [['b:Banana', 1, 'medium'], ['b:Peanut butter', 1]], Dinner: [['b:Chapati', 3], ['d:Chicken curry', 1]] } },
  { id: 'quick', n: 'Quick, little cooking', ph: 'oats', tag: 'Vegetarian', meals: { Breakfast: [['b:Oats, dry', 0.75, 'cup'], ['b:Milk, toned', 1], ['b:Banana', 1, 'medium']], Lunch: [['b:Bread, brown', 4], ['b:Paneer', 1, 'katori'], ['b:Cucumber', 1]], Snack: [['b:Curd', 1], ['b:Peanuts', 1, 'handful']], Dinner: [['b:Rice, cooked', 2], ['b:Curd', 1], ['b:Tofu, firm', 1, 'katori']] } },
];
// 'd:Name' in a plan points at a dish by name.
export const find = (id) => byId.get(id) || indian.find((x) => 'd:' + x.n === id || 'i:' + x.n === id);
export const portion = (x, qty, unit) => { if (x.per) { const u = unit === 'g' || unit === 'ml' ? { k: unit, g: 1 } : x.units.find((k) => k.k === unit) || x.units[0]; return { unit: u.k, g: qty * u.g, v: scale(x.per, (qty * u.g) / 100) }; } return { unit: x.unit, g: 0, v: scale(x.one, qty) }; };
