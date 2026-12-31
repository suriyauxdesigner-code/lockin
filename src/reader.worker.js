// Finds text in a photo, on the phone itself: nothing is uploaded and nothing costs money.
// PaddleOCR's small models (Apache 2.0) run through ONNX Runtime (MIT). First "where is text", then "what does it say".
import * as ort from 'onnxruntime-web/wasm';
import { parse, region, settle, split } from './label.js';
const say = (o) => self.postMessage(o); let ready = null, det, rec, chars, ok;

// Downloads once, keeps it, and tells how far along it is
async function grab(list) {
  const store = await caches.open('lockin-reader-1').catch(() => null), all = list.reduce((a, x) => a + x[1], 0); let had = 0;
  return Promise.all(list.map(async ([u]) => {
    const hit = store && (await store.match(u)); if (hit) { const b = await hit.arrayBuffer(); had += b.byteLength; return b; }
    const r = await fetch(u); if (!r.ok || /text\/html/.test(r.headers.get('content-type') || '')) throw new Error('offline'); const rd = r.body.getReader(), parts = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; had += value.length; say({ get: Math.min(0.99, had / all) }); }
    const b = new Uint8Array(n); let o = 0; for (const p of parts) { b.set(p, o); o += p.length; } if (store) await store.put(u, new Response(b, { headers: { 'content-type': 'application/octet-stream' } })).catch(() => {}); return b.buffer;
  }));
}
const start = () => (ready ||= (async () => {
  const [wasm, a, b, keys] = await grab([['/ocr/ort.wasm', 14.8e6], ['/ocr/find.onnx', 4.75e6], ['/ocr/read.onnx', 10.8e6], ['/ocr/keys.txt', 26e3]]); say({ get: 1 });
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = wasm; ort.env.logLevel = 'error'; const o = { executionProviders: ['wasm'], graphOptimizationLevel: 'all' };
  det = await ort.InferenceSession.create(new Uint8Array(a), o); rec = await ort.InferenceSession.create(new Uint8Array(b), o);
  chars = ['', ...new TextDecoder().decode(keys).replace(/\r/g, '').replace(/\n$/, '').split('\n'), ' ']; ok = chars.map((c, i) => (i === 0 || /^[\x20-\x7e·（）％．，：µ–]$/.test(c) ? i : -1)).filter((i) => i >= 0); // only letters and figures a label can hold
})().catch((e) => { ready = null; throw e; }));

const paper = (w, h) => { const c = new OffscreenCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return [c, x]; };
function hull(p) { p.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const f = (l) => { const o = []; for (const q of l) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (q[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (q[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(q); } o.pop(); return o; }; return [...f(p), ...f(p.slice().reverse())]; }
function tight(p) { let best = null; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / n, uy = (b[1] - a[1]) / n; let l = 1e9, r = -1e9, t = 1e9, d = -1e9; for (const [x, y] of p) { const u = x * ux + y * uy, v = -x * uy + y * ux; if (u < l) l = u; if (u > r) r = u; if (v < t) t = v; if (v > d) d = v; } const A = (r - l) * (d - t); if (!best || A < best.A) best = { A, ux, uy, l, r, t, d }; } return best; }

async function find(src, w, h) { // boxes around pieces of text
  const W = Math.max(32, Math.round(w / 32) * 32), H = Math.max(32, Math.round(h / 32) * 32), [, x] = paper(W, H); x.drawImage(src, 0, 0, W, H); const p = x.getImageData(0, 0, W, H).data, n = W * H, f = new Float32Array(n * 3), m = [0.485, 0.456, 0.406], s = [0.229, 0.224, 0.225];
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) f[c * n + i] = (p[i * 4 + 2 - c] / 255 - m[c]) / s[c];
  const map = Object.values(await det.run({ [det.inputNames[0]]: new ort.Tensor('float32', f, [1, 3, H, W]) }))[0].data, on = new Uint8Array(n), out = [], sx = w / W, sy = h / H;
  for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) if (map[y * W + i] > 0.3) { const k = y * W + i; on[k] = 1; if (i + 1 < W) on[k + 1] = 1; if (y + 1 < H) { on[k + W] = 1; if (i + 1 < W) on[k + W + 1] = 1; } }
  const st = new Int32Array(n); for (let k0 = 0; k0 < n; k0++) { if (on[k0] !== 1) continue; let q = 0, e = 0; st[e++] = k0; on[k0] = 2; const L = {}; let sum = 0; while (q < e) { const k = st[q++], y = (k / W) | 0, i = k - y * W; sum += map[k]; const l = L[y] || (L[y] = [i, i]); if (i < l[0]) l[0] = i; if (i > l[1]) l[1] = i; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const c = i + a, d = y + b, z = d * W + c; if (c >= 0 && c < W && d >= 0 && d < H && on[z] === 1) { on[z] = 2; st[e++] = z; } } }
    if (e < 12 || sum / e < 0.45) continue; const pts = []; for (const y in L) pts.push([L[y][0], +y], [L[y][1], +y]); const hl = hull(pts); if (hl.length < 3) continue; const b = tight(hl), bw = b.r - b.l, bh = b.d - b.t; if (Math.min(bw, bh) < 3) continue;
    const g = (bw * bh * 1.6) / (2 * (bw + bh)), P = (u, v) => [(u * b.ux - v * b.uy) * sx, (u * b.uy + v * b.ux) * sy]; let c = [P(b.l - g, b.t - g), P(b.r + g, b.t - g), P(b.r + g, b.d + g), P(b.l - g, b.d + g)]; c.sort((a, z) => a[0] - z[0]); const [l1, l2] = c.slice(0, 2).sort((a, z) => a[1] - z[1]), [r1, r2] = c.slice(2).sort((a, z) => a[1] - z[1]); out.push([l1, r1, r2, l2]); }
  return out;
}
async function read(src, q) { // what one box says
  let [a, b, , d] = q, w = Math.hypot(b[0] - a[0], b[1] - a[1]), h = Math.hypot(d[0] - a[0], d[1] - a[1]); if (h > w * 1.5) { [a, b, d] = [b, q[2], a]; [w, h] = [h, w]; } if (w < 4 || h < 4) return null;
  const T = Math.max(48, Math.min(960, Math.ceil((48 * w) / h))), W = Math.ceil(T / 16) * 16, [, x] = paper(W, 48); x.fillStyle = '#808080'; x.fillRect(0, 0, W, 48); const ux = (b[0] - a[0]) / w, uy = (b[1] - a[1]) / w, vx = (d[0] - a[0]) / h, vy = (d[1] - a[1]) / h, k = ux * vy - uy * vx || 1, X = T / w, Y = 48 / h;
  x.beginPath(); x.rect(0, 0, T, 48); x.clip(); x.setTransform((vy / k) * X, (-uy / k) * Y, (-vx / k) * X, (ux / k) * Y, 0, 0); x.translate(-a[0], -a[1]); x.drawImage(src, 0, 0);
  const p = x.getImageData(0, 0, W, 48).data, n = W * 48, f = new Float32Array(n * 3); for (let i = 0; i < n; i++) if (i % W < T) for (let c = 0; c < 3; c++) f[c * n + i] = p[i * 4 + 2 - c] / 127.5 - 1;
  const o = Object.values(await rec.run({ [rec.inputNames[0]]: new ort.Tensor('float32', f, [1, 3, 48, W]) }))[0], [, S, K] = o.dims, z = o.data; let t = '', last = 0, sc = 0, m = 0;
  for (let i = 0; i < S; i++) { let best = 0, v = -1; for (const j of ok) { const y = z[i * K + j]; if (y > v) { v = y; best = j; } } if (best && best !== last) { t += chars[best]; sc += v; m++; } last = best; } t = t.trim(); return t && sc / m > 0.45 ? [t, sc / m] : null;
}
const solid = (l) => l.ok && l.off < 0.06 && Object.keys(l.sure).length > 2;
async function glance(im, r, side, part) {
  const [x0, y0, w0, h0] = r, k = Math.min(side / Math.max(w0, h0), 2.5), w = Math.round(w0 * k), h = Math.round(h0 * k), [c, x] = paper(w, h); x.drawImage(im, x0, y0, w0, h0, 0, 0, w, h);
  const t1 = Date.now(), B = await find(c, w, h), out = [], t2 = Date.now(); const long = (q) => Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) > 13 * Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]), go = async (l, a, n) => { for (let i = 0; i < l.length; i++) { const t = await read(c, l[i]); if (t) out.push([l[i], ...t]); if (i % 5 === 0) say({ at: part + a + (i / l.length) * n }); } };
  // tables are short pieces; long sentences are read only when needed
  const hs = B.map((q) => Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1])).sort((p, q) => p - q), H = hs[hs.length >> 1] || 0, title = (q) => long(q) && q[0][1] < h * 0.15 && Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]) > H * 0.8;
  await go(B.filter((q) => !long(q) || title(q)), 0, 0.3); if (!solid(parse(split(out)))) await go(B.filter((q) => long(q) && !title(q)), 0.3, 0.15);
  return { b: out, k, w, h, t: [t2 - t1, Date.now() - t2, B.length] };
}
const turn = (im) => { const [c, x] = paper(im.height, im.width); x.translate(im.height, 0); x.rotate(Math.PI / 2); x.drawImage(im, 0, 0); return c; };
self.onmessage = async ({ data }) => {
  try {
    await start(); if (data.warm) { say({ warm: true }); return; } const t0 = Date.now(); let im = await createImageBitmap(data.photo); say({ at: 0.05 });
    let a = await glance(im, [0, 0, im.width, im.height], 1280, 0.1), g = region(a.b, a.w, a.h), box = null; const looks = [parse(split(a.b))];
    if (g.turned && looks[0].have < 3) { im = turn(im); a = await glance(im, [0, 0, im.width, im.height], 1280, 0.3); g = region(a.b, a.w, a.h); looks.push(parse(split(a.b))); if (looks[1].have < 2) { im = turn(turn(im)); a = await glance(im, [0, 0, im.width, im.height], 1280, 0.4); g = region(a.b, a.w, a.h); looks.push(parse(split(a.b))); } }
    if (g.box) { box = g.box.map((v) => Math.round(v / a.k)); if (!looks.some(solid)) { const c = await glance(im, box, 1280, 0.55); looks.push(parse(split(c.b))); } }
    say({ done: { ...settle(looks), box, size: [im.width, im.height], ms: Date.now() - t0, ...(data.debug ? { looks, t: a.t } : {}) } });
  } catch (e) { say({ error: String((e && e.message) || e) }); }
};
