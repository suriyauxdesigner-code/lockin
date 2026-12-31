import { me } from './logic.js';
import { bars, native } from './native.js';
import { keep, kept } from './store.js';
// The colour people pick: 'mono' (black and white, the default) or any hex. Early versions stored a name.
const NAMES = { orange: '#FF8F45', green: '#7ED6A2', blue: '#86BEFF', teal: '#6FD3CC', purple: '#BBA6FF', pink: '#FF9CBF', yellow: '#FFD45C', sand: '#DCC9A8', lime: '#D6F25C' };
export const isHex = (x) => /^#[0-9a-f]{6}$/i.test(x || '');
export const accent = () => { const s = me().accent || (kept('lk-tone') || {}).k; return NAMES[s] || (isHex(s) ? s.toUpperCase() : 'mono'); };
const INK = '#141413', rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (a) => '#' + a.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('').toUpperCase();
const lum = (h) => rgb(h).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
const vs = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// Moves a colour towards black or white only as far as it needs to be seen on that background.
const seen = (c, on, min, to) => { let o = c; for (let k = 0; k <= 1 && vs(o, on) < min; k += 0.04) o = hex(rgb(c).map((x, i) => x + (rgb(to)[i] - x) * k)); return o; };
const apart = (a, b) => Math.hypot(...rgb(a).map((x, i) => x - rgb(b)[i]));
// One colour becomes two: L for light backgrounds, D for dark ones. c fills, o is text on it, a is for charts.
export function tone(k = accent()) {
  const mk = (c, a) => { const w = vs(c, '#FFFFFF') >= vs(c, INK); return { c, a, o: w ? '#FFFFFF' : INK, n: w ? INK : '#FFFFFF' }; };
  const L = k === 'mono' ? mk(INK, INK) : mk(seen(k, '#FFFFFF', 1.25, '#000000'), seen(k, '#FFFFFF', 1.7, '#000000')), D = k === 'mono' ? mk('#FFFFFF', '#FFFFFF') : mk(seen(k, '#272725', 2.6, '#FFFFFF'), seen(k, '#272725', 2.6, '#FFFFFF'));
  return { L, D, nearL: apart(L.a, INK) < 95, nearD: apart(D.a, '#F5F5F3') < 60, pic: k === 'mono' ? '#3A3A37' : L.c, moved: k !== 'mono' && (L.c !== k || D.c !== k) };
}
export const toneVars = (t) => Object.fromEntries(['L', 'D'].flatMap((s) => ['c', 'o', 'n', 'a'].map((x) => ['--' + x + s, t[s][x]])));
export const toneName = (k) => (k === 'mono' ? 'Black and white' : k);
// The exercise pictures are drawn with a lime vest. This maps lime to the chosen colour and leaves every grey alone.
export function tint(hex) {
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), g = [1, 1, 0.992], l = [214 / 255, 242 / 255, 92 / 255], n = [g[1] * l[2] - g[2] * l[1], g[2] * l[0] - g[0] * l[2], g[0] * l[1] - g[1] * l[0]];
  const A = [g, l, n], d = A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]), I = [0, 1, 2].map((r) => [0, 1, 2].map((c) => { const a = (c + 1) % 3, b = (c + 2) % 3, p = (r + 1) % 3, q = (r + 2) % 3; return (A[a][p] * A[b][q] - A[a][q] * A[b][p]) / d; })), B = [g, v, n];
  return [0, 1, 2].map((r) => [0, 1, 2].map((c) => [0, 1, 2].reduce((s, k) => s + B[k][r] * I[c][k], 0).toFixed(4)).join(' ') + ' 0 0').join(' ') + ' 0 0 0 1 0';
}
const FILTER = (id, c) => '<filter id="' + id + '" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="' + tint(c) + '"/></filter>';
export const tintSvg = (id, c) => '<svg width="0" height="0" style="position:absolute">' + FILTER(id, c) + '</svg>';
export function applyAccent() {
  const k = accent(), t = tone(k), v = toneVars(t), e = document.documentElement, near = t[e.dataset.theme === 'dark' ? 'nearD' : 'nearL'];
  for (const x in v) e.style.setProperty(x, v[x]); e.classList.toggle('near', near); keep('lk-tone', { k, v, near });
  let s = document.getElementById('tints'); if (!s) { s = document.createElement('div'); s.id = 'tints'; s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; document.body.appendChild(s); }
  s.innerHTML = tintSvg('tint', t.pic); e.classList.add('tint');
}
const dark = matchMedia('(prefers-color-scheme: dark)');
export function applyTheme() {
  let t = me().theme; if (!t) { try { t = localStorage.getItem('lk-theme') || 'light'; } catch { t = 'light'; } }
  try { localStorage.setItem('lk-theme', t); } catch { /* blocked */ }
  const v = t === 'auto' ? (dark.matches ? 'dark' : 'light') : t;
  document.documentElement.dataset.theme = v; document.querySelector('meta[name=theme-color]').content = v === 'dark' ? '#0B0B0A' : '#F5F5F3'; applyAccent(); bars(v === 'dark');
}
dark.addEventListener('change', applyTheme);
export let prompt = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); prompt = e; });
export const installed = () => native || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const ios = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const hidden = (k) => !!kept('lk-hide-' + k);
