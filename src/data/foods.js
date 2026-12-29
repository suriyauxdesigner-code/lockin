import dishes from '../gen/dishes.json';
// Typical values per 100 g: kcal, protein, carbs, fat, fibre, iron mg, calcium mg, vitamin C mg.
// name | photo | values | units (name:grams) | other names
const RAW = [
// Cooked and everyday
'Idli|idli|146,4.6,29,0.6,1.6,0.9,16,0|idli:40|idly',
'Dosa, plain|dosa|168,3.9,29,3.7,1.4,1,15,0|dosa:85|',
'Chapati|chapati|264,8.7,49,3.7,5.5,2.4,25,0|chapati:40|roti phulka',
'Rice, cooked|rice|130,2.7,28,0.3,0.4,0.2,10,0|katori:150,plate:250|white rice chawal sadam',
'Brown rice, cooked|rice|123,2.7,25.6,1,1.6,0.5,3,0|katori:150|',
'Egg, boiled|boiledegg|155,12.6,1.1,10.6,0,1.2,50,0|egg:50|anda',
'Egg white, boiled|boiledegg|52,10.9,0.7,0.2,0,0.1,7,0|egg white:33|',
'Chicken breast, cooked|grilledchicken|165,31,0,3.6,0,1,15,0|piece:120,katori:100|grilled chicken',
'Curd|yogurt|61,3.5,4.7,3.3,0,0.1,121,0.5|katori:150,tbsp:15|dahi yogurt yoghurt',
'Milk, toned|milk|58,3.1,4.8,3,0,0,120,1|glass:240,tbsp:15|',
'Milk, full cream|milk|65,3.2,4.8,3.6,0,0,113,1|glass:240,tbsp:15|cow milk',
'Greek yogurt|yogurt|73,10,3.9,1.9,0,0,115,0|katori:150|',
'Paneer|paneer|296,18.9,3.5,23,0,0.2,480,0|cube:15,katori:100|cottage cheese',
'Tofu, firm|tofu|125,13.5,2.8,7.5,1.5,2.3,280,0|cube:20,katori:100|',
'Bread, white|bread|265,9,49,3.2,2.7,3.6,150,0|slice:28|',
'Bread, brown|brownbread|250,11,43,3.8,6,2.6,110,0|slice:30|whole wheat',
'Oats, dry|oats|379,13.2,67.7,6.5,10.1,4.3,52,0|tbsp:8,cup:80|oatmeal porridge',
'Whey protein powder|milk|390,78,8,6,0,1,450,0|scoop:30|',
'Peanut butter|peanut|588,25,20,50,6,1.9,43,0|tbsp:16|',
'Soy milk|soymilk|43,2.6,4.9,1.5,0.2,0.4,123,0|glass:240|',
// Pulses and grains, raw
'Toor dal, raw|lentil|343,21.7,62.8,1.5,15,5.2,130,0|tbsp:12,cup:200|arhar pigeon pea',
'Moong dal, raw|moongdal|347,24,62.6,1.2,16.3,6.7,132,0|tbsp:12,cup:200|yellow',
'Green moong, raw|mung|347,23.9,62.6,1.2,16.3,6.7,132,4.8|tbsp:12,cup:200|green gram',
'Masoor dal, raw|lentil|352,24.6,63.4,1.1,10.7,6.5,35,4.5|tbsp:12,cup:190|red lentil',
'Urad dal, raw|urad|341,25.2,59,1.6,18.3,7.6,138,0|tbsp:12,cup:200|black gram',
'Chana dal, raw|chickpea|360,20.5,60,5.3,12,4.8,56,0|tbsp:12,cup:190|bengal gram',
'Chickpeas, raw|chickpea|378,20.5,63,6,12.2,4.3,57,4|tbsp:12,cup:180|chole kabuli',
'Rajma, raw|kidneybean|333,23.6,60,0.8,24.9,8.2,143,4.5|tbsp:12,cup:180|kidney beans',
'Soya chunks, dry|soya|345,52,33,0.5,13,20,350,0|cup:50,tbsp:5|meal maker',
'Rice, raw|rice|365,7.1,80,0.7,1.3,0.8,28,0|cup:185,tbsp:12|',
'Wheat flour (atta)|flour|340,13.2,72,2.5,10.7,3.6,34,0|cup:120,tbsp:8|',
'Maida|flour|364,10.3,76,1,2.7,1.2,15,0|cup:125,tbsp:8|white flour',
'Besan|flour|387,22.4,57.8,6.7,10.8,4.9,45,0|cup:92,tbsp:6|gram flour',
'Semolina (rava)|semolina|360,12.7,72.8,1.1,3.9,1.2,17,0|cup:167,tbsp:10|suji sooji',
'Poha, dry|flakes|350,6.6,77,1.2,2.5,4,20,0|cup:80,tbsp:5|flattened rice aval',
'Ragi flour|ragi|336,7.3,72,1.3,11.5,3.9,344,0|cup:120,tbsp:8|finger millet',
'Jowar flour|jowar|329,10.6,72,3.5,6.7,3.4,13,0|cup:120,tbsp:8|sorghum',
'Bajra flour|millet|361,11.6,67.5,5,11.3,8,42,0|cup:120,tbsp:8|pearl millet',
'Foxtail millet, raw|millet|351,12.3,60.9,4.3,6.7,2.8,31,0|cup:180,tbsp:12|thinai',
'Vermicelli, dry|noodles|352,10.5,74,1,3,1.3,21,0|cup:80|semiya',
// Meat, fish, egg
'Chicken breast, raw|chicken|120,22.5,0,2.6,0,0.4,5,0|piece:150|',
'Chicken with bone, raw|chicken|177,19.7,0,10.4,0,0.7,9,0|piece:90|curry cut thigh leg',
'Mutton, raw|mutton|194,18.5,0,13.3,0,2,12,0|piece:40|goat lamb',
'Fish, raw|fish|96,20.1,0,1.7,0,0.6,10,0|piece:100|rohu tilapia',
'Salmon, raw|fish|208,20.4,0,13.4,0,0.3,9,0|piece:120|',
'Prawns, raw|prawn|85,20.1,0,0.5,0,0.5,64,0|prawn:12|shrimp',
'Egg, whole raw|egg|143,12.6,0.7,9.5,0,1.8,56,0|egg:50|',
// Fats, sugar, nuts
'Cooking oil|oil|884,0,0,100,0,0,0,0|tsp:4.5,tbsp:13.6|sunflower groundnut refined',
'Coconut oil|coconut|862,0,0,100,0,0,1,0|tsp:4.5,tbsp:13.6|',
'Ghee|butter|876,0.3,0,99.5,0,0,4,0|tsp:4.5,tbsp:13|',
'Butter|butter|717,0.9,0.1,81,0,0,24,0|tsp:5,tbsp:14|',
'Cheese|cheese|402,23,3.1,33,0,0.1,710,0|slice:20,cube:25|cheddar',
'Cream|milk|340,2.1,2.8,36,0,0,65,1|tbsp:15|malai',
'Sugar|sugar|387,0,100,0,0,0,1,0|tsp:4,tbsp:12.5|',
'Jaggery|jaggery|383,0.4,97,0.1,0,5,80,0|tsp:5,tbsp:20|vellam gur',
'Honey|honey|304,0.3,82.4,0,0.2,0.4,6,0.5|tsp:7,tbsp:21|',
'Coconut, fresh grated|coconut|354,3.3,15.2,33.5,9,2.4,14,3.3|tbsp:6,cup:80|',
'Peanuts|peanut|567,25.8,16.1,49.2,8.5,4.6,92,0|tbsp:9,handful:30|groundnut',
'Almonds|almond|579,21.2,21.6,49.9,12.5,3.7,269,0|almond:1.2,handful:28|badam',
'Cashews|cashew|553,18.2,30.2,43.9,3.3,6.7,37,0.5|cashew:1.6,handful:28|kaju',
'Walnuts|walnut|654,15.2,13.7,65.2,6.7,2.9,98,1.3|half:2,handful:28|akhrot',
'Raisins|raisin|299,3.1,79.2,0.5,3.7,1.9,50,2.3|tbsp:9|kishmish',
'Dates|dates|282,2.5,75,0.4,8,1,39,0.4|date:8|khajoor',
'Makhana, roasted|makhana|347,9.7,76.9,0.1,14.5,1.4,60,0|cup:15|fox nuts',
// Vegetables
'Onion|onion|40,1.1,9.3,0.1,1.7,0.2,23,7.4|small:70,medium:110|',
'Tomato|tomato|18,0.9,3.9,0.2,1.2,0.3,10,13.7|medium:100|',
'Potato|potato|77,2,17.5,0.1,2.1,0.8,12,19.7|medium:150|aloo',
'Sweet potato|sweetpotato|86,1.6,20.1,0.1,3,0.6,30,2.4|medium:130|',
'Carrot|carrot|41,0.9,9.6,0.2,2.8,0.3,33,5.9|medium:61|',
'Spinach|spinach|23,2.9,3.6,0.4,2.2,2.7,99,28|cup:30|palak keerai',
'Cauliflower|cauliflower|25,1.9,5,0.3,2,0.4,22,48|cup:107|gobi',
'Cabbage|cabbage|25,1.3,5.8,0.1,2.5,0.5,40,36.6|cup:89|',
'Brinjal|brinjal|25,1,5.9,0.2,3,0.2,9,2.2|cup:82|eggplant baingan',
'Okra|okra|33,1.9,7.5,0.2,3.2,0.6,82,23|cup:100|bhindi ladies finger',
'Green beans|beans|31,1.8,7,0.2,2.7,1,37,12.2|cup:100|',
'Green peas|peas|81,5.4,14.5,0.4,5.7,1.5,25,40|cup:145,tbsp:9|matar',
'Capsicum|capsicum|26,1,6,0.3,2.1,0.4,7,128|medium:119|bell pepper',
'Cucumber|cucumber|15,0.7,3.6,0.1,0.5,0.3,16,2.8|medium:200,cup:104|',
'Beetroot|beetroot|43,1.6,9.6,0.2,2.8,0.8,16,4.9|medium:82|',
'Pumpkin|pumpkin|26,1,6.5,0.1,0.5,0.8,21,9|cup:116|',
'Bottle gourd|gourd|14,0.6,3.4,0,0.5,0.2,26,10|cup:116|lauki sorakkai',
'Drumstick|drumstick|37,2.1,8.5,0.2,3.2,0.4,30,141|piece:15|murungakkai',
'Mushroom|mushroom|22,3.1,3.3,0.3,1,0.5,3,2.1|cup:70|',
'Broccoli|broccoli|34,2.8,6.6,0.4,2.6,0.7,47,89|cup:91|',
'Sweet corn|corn|86,3.3,18.7,1.4,2,0.5,2,6.8|cob:90,cup:145|',
'Moong sprouts|sprouts|30,3,5.9,0.2,1.8,0.9,13,13.2|cup:104|',
'Garlic|garlic|149,6.4,33,0.5,2.1,1.7,181,31|clove:3|',
'Ginger|ginger|80,1.8,17.8,0.8,2,0.6,16,5|tsp:2|',
'Green chilli|chilli|40,2,9.5,0.2,1.5,1.2,18,242|chilli:5|',
'Coriander leaves|coriander|23,2.1,3.7,0.5,2.8,1.8,67,27|tbsp:1|',
// Fruit
'Banana|banana|89,1.1,22.8,0.3,2.6,0.3,5,8.7|small:80,medium:118|',
'Apple|apple|52,0.3,13.8,0.2,2.4,0.1,6,4.6|medium:180|',
'Mango|mango|60,0.8,15,0.4,1.6,0.2,11,36.4|cup:165,medium:200|',
'Orange|orange|47,0.9,11.8,0.1,2.4,0.1,40,53.2|medium:130|',
'Papaya|papaya|43,0.5,10.8,0.3,1.7,0.3,20,60.9|cup:145|',
'Guava|guava|68,2.6,14.3,1,5.4,0.3,18,228|medium:100|',
'Grapes|grapes|69,0.7,18.1,0.2,0.9,0.4,10,3.2|cup:150|',
'Watermelon|watermelon|30,0.6,7.6,0.2,0.4,0.2,7,8.1|cup:152|',
'Pomegranate|pomegranate|83,1.7,18.7,1.2,4,0.3,10,10.2|cup:174|',
];
const KEY = ['kcal', 'p', 'c', 'f', 'fib', 'fe', 'ca', 'vc'];
const basics = RAW.map((l) => {
  const [n, ph, v, u, a] = l.split('|'), per = {}; v.split(',').forEach((x, i) => { per[KEY[i]] = +x; });
  return { id: 'b:' + n, n, a, ph, per, units: u.split(',').map((x) => { const [k, g] = x.split(':'); return { k, g: +g }; }) };
});
// First match wins, so the more specific names come first.
import { MORE } from './pictures.js';
const PIC = [['masala dosa', 'masaladosa'], ['semolina idli|instant idli|^idli', 'idli'], ['uttapam', 'uttapam'], ['pesarattu', 'pesarattu'], ['dosa', 'dosa'], ['sambar(?! powder)', 'sambar'], ['upma', 'upma'], ['pongal', 'pongal'], ['vada pav', 'vadapav'], ['urad dal vada|medu vada', 'vada'], ['appam', 'appam'], ['puttu', 'puttu'], ['bhatura', 'bhatura'], ['naan', 'naan'], ['thepla', 'thepla'], ['parantha|paratha', 'paratha'], ['poori', 'poori'], ['chapati|roti', 'chapati'], ['biryani', 'biryani'], ['curd rice', 'curdrice'], ['lemon rice', 'lemonrice'], ['pulao|fried rice', 'pulao'], ['khichri|khichdi', 'khichdi'], ['boiled rice', 'rice'], ['dal makhani|whole urad|maa cha', 'dalmakhani'], ['kidney bean|rajmah', 'rajma'], ['chickpea.*curry|chole', 'chana'], ['rasam', 'rasam'], ['spinach paneer|palak paneer', 'palakpaneer'], ['pea paneer|matar paneer', 'matarpaneer'], ['paneer.*tikka', 'paneertikka'], ['shahi paneer|paneer.*(curry|korma|lababdar|butter|kadhai)|kadhai paneer|methi malai paneer', 'shahipaneer'], ['paneer bhurji', 'paneerbhurji'], ['kheer', 'kheer'], ['halwa', 'halwa'], ['gulab jamun', 'gulabjamun'], ['butter chicken|creamy chicken', 'butterchicken'], ['tandoori chicken', 'tandoori'], ['chicken.*(tikka|kebab)', 'chickentikka'], ['chicken korma', 'korma'], ['chicken curry|chicken masala|handi chicken|tomato chicken|chicken stew', 'chickencurry'], ['roast chicken|lemon chicken|cajun chicken', 'grilledchicken'], ['mutton.*(curry|korma|piaza)|rogan', 'muttoncurry'], ['egg curry', 'eggcurry'], ['omelet', 'omelette'], ['scrambled egg|egg bhujia', 'eggbhurji'], ['boiled egg', 'boiledegg'], ['fish curry|tomato fish|fish in coconut', 'fishcurry'], ['fried fish|tandoori fish|fish tikka', 'fishfry'], ['potato.*cauliflower|aloo gobi', 'aloogobi'], ['bharta', 'baingan'], ['okra|bhindi', 'bhindi'], ['kadhi', 'kadhi'], ['raita', 'raita'], ['lassi', 'lassi'], ['buttermilk', 'buttermilk'], ['garam chai|^hot tea', 'chai'], ['coffee(?! biscuit)', 'coffee'], ['dhokla', 'dhokla'], ['samosa', 'samosa'], ['pakora', 'pakora'], ['pav bhaji', 'pavbhaji'], ['sabudana kh', 'sabudana'], ['avial', 'avial'], ['dal(?!.*(burfi|halwa|premix|mixture|sweet))|lentil', 'dal'], ['fruit salad', 'fruitsalad'], ['sprout.*(salad|chat)', 'sprouts'], ['sandwich', 'sandwich'], ['pizza', 'pizza'], ['spaghetti|macaroni|pasta|lasagne', 'pasta'], ['noodle|chowmein', 'noodles'], ['chutney', 'chutney'], ['salad', 'salad']].map(([r, s]) => [new RegExp(r, 'i'), s]);
export const pic = (n) => { const h = [...PIC, ...MORE].find(([r]) => r.test(n)); return h ? h[1] : ''; };
const indian = dishes.map(([id, n, a, unit, kcal, p, c, f, fib, fe, ca, vc]) => ({ id: 'd:' + id, n, a, ph: pic(n), unit, one: { kcal, p, c, f, fib, fe, ca, vc } }));
export const FOODS = [...basics, ...indian];
export const INGREDIENTS = basics;
const byId = new Map(FOODS.map((x) => [x.id, x]));
export const food = (id) => byId.get(id);
export function search(q, list = FOODS, max = 40) {
  const w = q.toLowerCase().trim().split(/\s+/).filter(Boolean); if (!w.length) return [];
  const out = [];
  for (const x of list) {
    const n = x.n.toLowerCase(), all = n + ' ' + (x.a || '').toLowerCase();
    if (!w.every((t) => all.includes(t))) continue;
    out.push([(n === w.join(' ') ? 0 : n.startsWith(w[0]) ? 1 : new RegExp('\\b' + w[0].replace(/[^a-z0-9]/g, '')).test(all) ? 2 : 3) + (x.per ? 0 : 0.4) + (x.ph ? 0 : 0.3) + n.length / 500, x]);
  }
  return out.sort((a, b) => a[0] - b[0]).slice(0, max).map((x) => x[1]);
}
export const NUT = KEY;
export const scale = (v, k) => Object.fromEntries(KEY.map((n) => [n, (v[n] || 0) * k]));
export const add = (list) => list.reduce((s, x) => { for (const k of KEY) s[k] += x[k] || 0; return s; }, Object.fromEntries(KEY.map((k) => [k, 0])));
// Ready-made days. Amounts are in the food's first unit unless a unit is named.
export const DAYS = [
  { id: 'south', n: 'South Indian day', ph: 'idli', tag: 'Eggs', meals: { Breakfast: [['b:Idli', 3], ['b:Egg, boiled', 2]], Lunch: [['b:Rice, cooked', 2], ['d:Sambar', 1], ['b:Curd', 1]], Snack: [['b:Banana', 1, 'medium'], ['b:Peanuts', 1, 'handful']], Dinner: [['b:Dosa, plain', 2], ['d:Egg curry', 1]] } },
  { id: 'veg', n: 'Vegetarian protein day', ph: 'palakpaneer', tag: 'Vegetarian', meals: { Breakfast: [['b:Oats, dry', 0.75, 'cup'], ['b:Milk, toned', 1], ['b:Almonds', 10]], Lunch: [['b:Chapati', 3], ['d:Kidney bean curry', 1], ['b:Curd', 1]], Snack: [['b:Greek yogurt', 1], ['b:Apple', 1]], Dinner: [['b:Rice, cooked', 1], ['d:Spinach paneer', 1], ['b:Paneer', 0.5, 'katori']] } },
  { id: 'chicken', n: 'Egg and chicken day', ph: 'grilledchicken', tag: 'Meat', meals: { Breakfast: [['b:Bread, brown', 3], ['b:Egg, boiled', 3], ['b:Milk, toned', 1]], Lunch: [['b:Rice, cooked', 2], ['b:Chicken breast, cooked', 1], ['b:Curd', 1]], Snack: [['b:Banana', 1, 'medium'], ['b:Peanut butter', 1]], Dinner: [['b:Chapati', 3], ['d:Chicken curry', 1]] } },
  { id: 'quick', n: 'Quick, little cooking', ph: 'oats', tag: 'Vegetarian', meals: { Breakfast: [['b:Oats, dry', 0.75, 'cup'], ['b:Milk, toned', 1], ['b:Banana', 1, 'medium']], Lunch: [['b:Bread, brown', 4], ['b:Paneer', 1, 'katori'], ['b:Cucumber', 1]], Snack: [['b:Curd', 1], ['b:Peanuts', 1, 'handful']], Dinner: [['b:Rice, cooked', 2], ['b:Curd', 1], ['b:Tofu, firm', 1, 'katori']] } },
];
// 'd:Name' in a plan points at a dish by name.
export const find = (id) => byId.get(id) || indian.find((x) => 'd:' + x.n === id);
export const portion = (x, qty, unit) => { if (x.per) { const u = unit === 'g' ? { k: 'g', g: 1 } : x.units.find((k) => k.k === unit) || x.units[0]; return { unit: u.k, g: qty * u.g, v: scale(x.per, (qty * u.g) / 100) }; } return { unit: x.unit, g: 0, v: scale(x.one, qty) }; };
