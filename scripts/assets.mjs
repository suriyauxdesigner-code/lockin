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
const wb = XLSX.read(fs.readFileSync(path.join(indb, 'INDB.xlsx'))), rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
const r1 = (x) => Math.round((+x || 0) * 10) / 10;
const dishes = rows.filter((r) => r.unit_serving_energy_kcal > 0).map((r) => {
  const full = String(r.food_name).trim(), m = full.match(/^(.*?)\s*\((.+)\)\s*$/);
  return [r.food_code, m ? m[1] : full, m ? m[2] : '', String(r.servings_unit || 'serving').trim(), Math.round(r.unit_serving_energy_kcal), r1(r.unit_serving_protein_g), r1(r.unit_serving_carb_g), r1(r.unit_serving_fat_g), r1(r.unit_serving_fibre_g), r1(r.unit_serving_iron_mg), Math.round(r.unit_serving_calcium_mg || 0), r1(r.unit_serving_vitc_mg)];
});
fs.writeFileSync(gen + '/dishes.json', JSON.stringify(dishes));

const root = path.dirname(need.resolve('react-native-body-highlighter/package.json'));
const body = {};
for (const [k, f] of [['front', 'bodyFront'], ['back', 'bodyBack']]) body[k] = need(path.join(root, 'dist/assets', f + '.js'))[f].map((q) => [q.slug, Object.values(q.path).flat().join('')]);
fs.writeFileSync(gen + '/body.json', JSON.stringify(body));

fs.mkdirSync('public/icons', { recursive: true });
const icon = (pad, r) => Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="' + r + '" fill="#D6F25C"/><g transform="translate(256 256) scale(' + pad + ') translate(-256 -256)" fill="#141413"><rect x="70" y="196" width="44" height="120" rx="20"/><rect x="126" y="150" width="56" height="212" rx="24"/><path d="M182 232h34v-26a40 40 0 0 1 80 0v26h34v48H182z"/><path d="M216 232v-30a40 40 0 0 1 80 0v30h-26v-28a14 14 0 0 0-28 0v28z"/><rect x="330" y="150" width="56" height="212" rx="24"/><rect x="398" y="196" width="44" height="120" rx="20"/></g></svg>');
await sharp(icon(1, 116)).resize(192).png().toFile('public/icons/icon-192.png');
await sharp(icon(1, 116)).png().toFile('public/icons/icon-512.png');
await sharp(icon(0.78, 0)).png().toFile('public/icons/mask-512.png');
await sharp(icon(0.86, 0)).resize(180).png().toFile('public/icons/apple.png');
console.log(ex.length + ' exercises, ' + jobs.length + ' pictures made, ' + dishes.length + ' dishes');
