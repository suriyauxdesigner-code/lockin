// Downloads the food photos named in data/photos.json from Wikimedia Commons,
// makes small copies in public/food and records who took each one.
import fs from 'node:fs';
import sharp from 'sharp';
const list = JSON.parse(fs.readFileSync('data/photos.json', 'utf8')), out = 'public/food', cred = 'src/data/credits.json';
const H = { 'User-Agent': 'LockinPhotoBuild/1.0 (https://github.com/suriyauxdesigner-code/lockin)' };
fs.mkdirSync(out, { recursive: true }); fs.mkdirSync('src/data', { recursive: true });
const credits = fs.existsSync(cred) ? JSON.parse(fs.readFileSync(cred, 'utf8')) : {};
const wait = (s) => new Promise((r) => setTimeout(r, s));
const get = async (u) => { for (let n = 1; n < 7; n++) { const r = await fetch(u, { headers: H }); if (r.ok) return r; await wait((+r.headers.get('retry-after') || n * 4) * 1000); } throw new Error('failed ' + u); };
const plain = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim().slice(0, 80);
const bad = [];
for (const [slug, file] of Object.entries(list)) {
  const to = out + '/' + slug + '.webp';
  if (fs.existsSync(to) && credits[slug] && credits[slug].file === file) continue;
  try {
    const q = await (await get('https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960&titles=' + encodeURIComponent('File:' + file))).json();
    const i = Object.values(q.query.pages)[0].imageinfo[0], m = i.extmetadata || {};
    const lic = plain(m.LicenseShortName && m.LicenseShortName.value);
    if (!/^(cc|public domain|pd|attribution|copyrighted free use|gfdl|no restrictions)/i.test(lic)) throw new Error('licence ' + lic);
    const img = Buffer.from(await (await get(i.thumburl || i.url)).arrayBuffer());
    await sharp(img).rotate().resize(480, 480, { fit: 'cover', position: 'attention' }).webp({ quality: 80 }).toFile(to);
    credits[slug] = { file, by: plain(m.Artist && m.Artist.value) || 'Unknown', lic, url: i.descriptionurl };
    await wait(700);
  } catch (e) { bad.push(slug + ': ' + e.message); }
}
fs.writeFileSync(cred, JSON.stringify(credits, null, 1));
console.log(Object.keys(credits).length + ' photos', bad.join('\n'));
fs.writeFileSync('data/photo-problems.txt', bad.join('\n'));
