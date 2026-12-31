// Builds everything the app shows but does not store in this repository:
// exercise pictures and text (RepDB free tier), Indian dishes (Indian Nutrient
// Databank), the muscle map and the app icons.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import sharp from 'sharp';
import * as tar from 'tar';
import XLSX from 'xlsx';
import { TABLE } from '../src/data/ingredients.js';

const need = createRequire(import.meta.url);
const REP = '15c0273dafab3c84e13dd879d48668c3ad950c68', INDB = 'fbdb62bec519c6e2468582a799fb47e194b42558';
const cache = '.cache', gen = 'src/gen';
fs.mkdirSync(gen, { recursive: true });

async function repo(name, sha, dir) {
  const out = path.join(cache, dir);
  if (fs.existsSync(path.join(out, '.ok'))) return out;
  fs.mkdirSync(out, { recursive: true });
  for (let n = 1; ; n++) {
    try {
      const r = await fetch('https://codeload.github.com/' + name + '/tar.gz/' + sha);
      if (!r.ok) throw new Error(name + ' ' + r.status);
      await pipeline(Readable.fromWeb(r.body), tar.x({ cwd: out, strip: 1 }));
      break;
    } catch (e) { if (n === 4) throw e; await new Promise((s) => setTimeout(s, n * 2000)); }
  }
  fs.writeFileSync(path.join(out, '.ok'), '');
  return out;
}

// Grey figure, lime vest, soft grey background.
async function recolour(from, to) {
  const { data, info } = await sharp(from).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const cl = (x) => Math.max(0, Math.min(1, x));
  for (let i = 0; i < data.length; i += 3) {
    const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const v = b > r + 0.08 ? cl(((mx - mn) / (mx || 1) - 0.5) / 0.15) * cl((mx - 0.5) / 0.15) : 0;
    const k = cl((0.3 * r + 0.59 * g + 0.11 * b) / 0.925) ** 1.05, m = cl(mx / 0.9);
    data[i] = k * 245 * (1 - v) + m * 214 * v; data[i + 1] = k * 245 * (1 - v) + m * 242 * v; data[i + 2] = k * 243 * (1 - v) + m * 92 * v;
  }
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 3 } }).resize(480).webp({ quality: 82 }).toFile(to);
}

const rep = await repo('sergei-argutin/exercise-dataset', REP, 'rep');
let list = JSON.parse(fs.readFileSync(path.join(rep, 'exercises.json'), 'utf8')); if (!Array.isArray(list)) list = list.exercises;
fs.mkdirSync('public/ex', { recursive: true });
const jobs = [], ex = [];
for (const e of list) {
  const im = (e.images || {}).flat || {};
  for (const p of Object.keys(im)) { const to = 'public/ex/' + e.id + '-' + p + '.webp'; if (!fs.existsSync(to)) jobs.push([path.join(rep, im[p]), to]); }
  ex.push({ id: e.id, n: e.name_en, eq: e.equipment || 'none', m: e.primary_muscles || [], s: e.secondary_muscles || [], c: e.category, l: e.difficulty, u: e.is_unilateral ? 1 : 0, i: (e.instructions_en || []).filter((x) => !/^repeat/i.test(x)), t: e.tips_en || [], p: im.main ? 1 : 2, d: e.description_en });
}
let at = 0; await Promise.all(Array.from({ length: 8 }, async () => { while (at < jobs.length) { const [a, b] = jobs[at++]; await recolour(a, b); } }));
fs.writeFileSync(gen + '/exercises.json', JSON.stringify(ex));

const indb = await repo('lindsayjaacks/Indian-Nutrient-Databank-INDB-', INDB, 'indb');
const sheet = (f) => { const w = XLSX.read(fs.readFileSync(path.join(indb, f))); return XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]]); };
const byCode = {}, cupG = {}; for (const l of TABLE) { const [k, codes, , , , units] = l.split('|'); for (const c of codes.split(',')) if (c) byCode[c] = k; cupG[k] = +(units.match(/cup:([\d.]+)/) || [])[1] || 0; }
const r1 = (x) => Math.round((+x || 0) * 10) / 10, WATER = 'K505', fats = ['oil', 'ghee', 'butter', 'mustardoil', 'oliveoil', 'coconutoil', 'sesameoil', 'margarine'];
// Household measures to grams, following the databank's own rules but with real cup weights.
const TSP = { A: 2.5, M: 5, V: 2, T: 4.5, X: 6, W: 6, I: 4, L: 5, K: 5, E: 5, C: 0.5 }, TBSP = { D: 7, G: 7, H: 7, B: 12, U: 7, F: 40, A: 8, T: 13.5, X: 18, W: 18, I: 12, Z: 15, L: 15, C: 5, K: 15, E: 15, V: 8 };
const grams = (r, key) => { const q = +r.amount || 0, c = String(r.food_code || '')[0]; switch (r.unit) { case 'g': case 'ml': return q; case 'tsp': return q * (TSP[c] || 2); case 'tbsp': return q * (TBSP[c] || 10); case 'C': return q * (r.food_code === WATER ? 240 : cupG[key] || 200); case 'sprig': return q * 2; case 'nos': return q * 30; case 'drops': return q * 0.05; case 'pinch': return q * 0.3; default: return q; } };
const GRAIN = ['rice', 'wholewheat', 'millet', 'quinoa', 'semiya', 'rava', 'couscous', 'poha'], PULSE = ['toor', 'moongdal', 'greenmoong', 'masoor', 'urad', 'uradwhole', 'chanadal', 'chickpea', 'rajma', 'blackchana', 'cowpea', 'moth', 'horsegram', 'soybean', 'soyachunks', 'drypeas'];
const PIECE = /^(triangle|toasted triangle|egg|omelette|pancake|chapati|parantha|poori|naan|bhatura|idli|dosa|uttapam|kaathi roll|roti|capsicum|brinjal|tomato|kofta|gushtaba|chop|kabab|piece|chicken|large piece|fillet|vada|gunjia|kulfi|large slice|burfi|ladoo|slice|gulab jamun|malqura|tukra|bonda|samosa|kachori|cutlet|toast|burger|spring roll|tart|puff|éclair|patty|swiss roll|pastry|finger|cookie|cookies|biscuit|muthia|tikki|cheela|appam|chops|kebab|joint|fish|roll|potato|nest|stuffed tomato|meringue|pakora|dhokla|sandwich|ribbon|square|hot dog bun|gingerman|small|shell|straw|bun|swan|aigrette|horn|candy|chicken breast|cauliflower steak|khakhra|pesarattu|thepla|puttu|mulik\/fritter|bread roll)$/;
const FRIED = /poori|bhatura|pakora|pakoda|samosa|vada|kachori|mathri|namak para|papdi|\bsev\b|murukku|bonda|cutlet|chips|fritter|kofta|gulab|gunjia|ghujia|mal ?pua|spring roll|crispy|fried (fish|chicken)|fish finger|tali|cheese ball|manchurian|65|jackfruit fritters|shahi tukre|scotch egg|nest|aigrette|tikki|chilli paneer|chilli chicken|orly|dahi bhalla/i;
const DRINK = /^(tea cup|tall glass|glass|juice glass|tall stemmed glass|half-pints)$/, SOUPS = /soup|rasam|stock|consomme|shoraba/i, RAW = /salad|raita|sandwich|chutney|dip|dressing|premix|salaad|pickle|achaar|coleslaw/i, SWEET = /kheer|halwa|custard|pudding|souffle|mousse|ice cream|phirni|payasam|shrikhand|rabri|cream|porridge|kesari|whip|trifle|daliya/i;
const recipes = {}; for (const r of sheet('recipes.xlsx')) (recipes[r.recipe_code] = recipes[r.recipe_code] || []).push(r);
const unknown = new Set(), size = Object.fromEntries(sheet('recipes_servingsize.xlsx').map((r) => [r.recipe_code, r]));
const dishes = sheet('INDB.xlsx').map((d) => {
  const full = String(d.food_name).trim(), m = full.match(/^(.*?)\s*\((.+)\)\s*$/), sz = size[d.food_code] || {}, unit = String(sz.servings_unit || 'serving').trim().replace(/^undefined$/, 'serving'), n = (+sz.no_of_servings || 1) * (+sz.size_of_servings || 1);
  const sum = {}; let water = 0; for (const r of recipes[d.food_code] || []) { const code = String(r.food_code || '').trim(), k = byCode[code], g = grams(r, k); if (code === WATER) { water += g; continue; } if (!k) { if (code && g > 5) unknown.add(code + ' ' + r.food_name); continue; } if (k === 'starch' || g < 0.05) continue; sum[k] = (sum[k] || 0) + g; }
  const fat = fats.reduce((a, k) => a + (sum[k] || 0), 0), rest = Object.entries(sum).reduce((a, [k, g]) => a + (fats.includes(k) ? 0 : g), 0);
  // Deep frying: the databank lists the whole pan of oil. Food takes up roughly an eighth of its weight.
  const pan = fats.find((k) => (sum[k] || 0) >= 90 && (FRIED.test(full) || sum[k] > rest * 0.7) && !/mayonnaise|dressing|icing|pastry|cake|biscuit|cookie/i.test(full)); if (pan) sum[pan] = Math.min(sum[pan], (fat - sum[pan] > rest * 0.12 ? 0.08 : 0.125) * rest);
  // A home cook's upper limit elsewhere, so oil left in the pan is not counted as eaten.
  const cap = /halwa|burfi|ladoo|pastry|cake|biscuit|cookie|icing|mayonnaise|dressing|pie|tart|puff|chikki|butter|cream|bun|souffle|sauce|baghar|shortbread|straws|horns|melting|pickle|chutney/i.test(full) ? 0.6 : 0.16 * (1 + (0.3 * water) / (rest || 1)), now = fats.reduce((a, k) => a + (sum[k] || 0), 0); if (now > rest * cap && rest) for (const k of fats) if (sum[k]) sum[k] *= (rest * cap) / now;
  const solids = Object.values(sum).reduce((a, g) => a + g, 0), grain = GRAIN.reduce((a, k) => a + (sum[k] || 0), 0), pulse = PULSE.reduce((a, k) => a + (sum[k] || 0), 0), pasta = (sum.pastadry || 0) + (sum.noodledry || 0);
  let form, W; if (DRINK.test(unit) || /squash|sharbat|kanji/i.test(full)) { form = 'd'; W = solids + water; } else if (SOUPS.test(full)) { form = 's'; W = (solids + water) * 0.88; } else if (PIECE.test(unit)) { form = 'p'; W = solids * 0.9 + water * 0.35; if (grain + pulse > solids * 0.4) W = Math.max(W, solids + (grain + pulse) * 0.7); }
  else if (/chutney|pickle|achaar|sauce|dip|jam|jelly|murabba|marmalade|preserve|masala$|powder|baghar|icing|dressing|mayonnaise|frosting|ketchup|puree|blend/i.test(full) && !/fish|chicken|mutton|in tomato|noodle|cake|fried|curry/i.test(full)) { form = 'c'; W = solids * (/pickle|jam|jelly|sauce/i.test(full) ? 0.85 : 1) + water * 0.6; }
  else if (RAW.test(full)) { form = 'b'; W = solids + water * 0.5; } else if (SWEET.test(full)) { form = 'h'; W = Math.max(solids * 0.85 + water * 0.7, solids + grain * 1.5 - (sum.wholemilk || 0) * 0.35); }
  else if (grain > solids * 0.22 || pasta > solids * 0.15) { form = 'r'; W = Math.min(Math.max((solids + water) * 0.92, solids + grain * 1.7 + pasta * 1.3), solids + grain * 4 + pulse * 2 + pasta * 1.6); } else if (pulse > solids * 0.2) { form = 'g'; W = Math.min(Math.max(solids + water * 0.75, solids + pulse * 1.5), solids + pulse * 5); }
  else if (water > solids * 0.2 || /curry|gravy|korma|kofta|stew|yakhni/i.test(full)) { form = 'g'; W = Math.max(solids * 0.88 + water * 0.6, solids * 0.95); } else { form = 'v'; W = solids * 0.82 + water * 0.3; }
  if (!solids) return null; let g = W / n; if (unit === 'serving' && form === 'c') return [d.food_code, m ? m[1] : full, m ? m[2] : '', form, 'tbsp', 15, Math.round(W), Object.entries(sum).map(([k, x]) => [k, r1(x)])];
  if (/squash/i.test(full)) return [d.food_code, m ? m[1] : full, (m ? m[2] : '') + ' concentrate', 'd', 'tbsp', 15, Math.round(W), Object.entries(sum).map(([k, x]) => [k, r1(x)])];
  if (unit === 'serving' && g > 450) g = form === 'd' || form === 's' ? 240 : 200;
  return [d.food_code, (m ? m[1] : full).trim(), m ? m[2] : '', form, unit, Math.max(1, Math.round(g)), Math.round(W), Object.entries(sum).sort((a, b) => b[1] - a[1]).map(([k, x]) => [k, r1(x)])];
}).filter(Boolean).filter((d) => !/^(Glace icing|Royal icing|American frosting|Gum icing|Garam masala|Chat masala|White sauce|Brown sauce|Short crust|Choux pastry|Flaky pastry|Sponge cake|Cumin seeds baghar|Mustard seeds baghar|Onion tomato baghar|Lemon curd filling|Jam filling|Butter icing|Chocolate glace|Chocolate butter icing|Gravy for|Vegetable mix|Cereal|Pulse mix|Shishu|Sajina|Pearl millet infant|Tartare|Bread sauce|Low calorie|Channa murmura premix|Cracked wheat and green gram dal premix|Kashmiri masala|Rasam powder|Sambar powder|Bengal 5)/.test(d[1]));
if (unknown.size) console.log('no nutrition for: ' + [...unknown].join('; '));
fs.writeFileSync(gen + '/dishes.json', JSON.stringify(dishes));

const root = path.dirname(need.resolve('react-native-body-highlighter/package.json'));
const body = {};
for (const [k, f] of [['front', 'bodyFront'], ['back', 'bodyBack']]) body[k] = need(path.join(root, 'dist/assets', f + '.js'))[f].map((q) => [q.slug, Object.values(q.path).flat().join('')]);
fs.writeFileSync(gen + '/body.json', JSON.stringify(body));

// The label reader: small text-reading models that run on the phone (see src/reader.worker.js)
fs.mkdirSync('public/ocr', { recursive: true }); const ocr = 'node_modules/@gutenye/ocr-models/assets/';
for (const [a, b] of [[ocr + 'ch_PP-OCRv4_det_infer.onnx', 'find.onnx'], [ocr + 'ch_PP-OCRv4_rec_infer.onnx', 'read.onnx'], [ocr + 'ppocr_keys_v1.txt', 'keys.txt'], ['node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm', 'ort.wasm']]) fs.copyFileSync(a, 'public/ocr/' + b);

fs.mkdirSync('public/icons', { recursive: true });
const icon = (pad, r) => Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="' + r + '" fill="#141413"/><g transform="translate(256 256) scale(' + pad + ') translate(-256 -256)" fill="#FFFFFF"><rect x="70" y="196" width="44" height="120" rx="20"/><rect x="126" y="150" width="56" height="212" rx="24"/><path d="M182 232h34v-26a40 40 0 0 1 80 0v26h34v48H182z"/><path d="M216 232v-30a40 40 0 0 1 80 0v30h-26v-28a14 14 0 0 0-28 0v28z"/><rect x="330" y="150" width="56" height="212" rx="24"/><rect x="398" y="196" width="44" height="120" rx="20"/></g></svg>');
await sharp(icon(1, 116)).resize(192).png().toFile('public/icons/icon-192.png');
await sharp(icon(1, 116)).png().toFile('public/icons/icon-512.png');
await sharp(icon(0.78, 0)).png().toFile('public/icons/mask-512.png');
await sharp(icon(0.86, 0)).resize(180).png().toFile('public/icons/apple.png');
console.log(ex.length + ' exercises, ' + jobs.length + ' pictures made, ' + dishes.length + ' dishes');
