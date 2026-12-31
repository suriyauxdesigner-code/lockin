import { me } from './logic.js';
import { bars, native } from './native.js';
import { keep, kept } from './store.js';
// The colour people pick. c fills buttons and cards and always carries dark text; a is a touch stronger, for charts.
export const ACCENTS = [['orange', 'Orange', '#FF8F45', '#FF7F2E'], ['green', 'Green', '#7ED6A2', '#5CC988'], ['blue', 'Blue', '#86BEFF', '#5FA8FB'], ['teal', 'Teal', '#6FD3CC', '#48C2BA'], ['purple', 'Purple', '#BBA6FF', '#A48BFA'], ['pink', 'Pink', '#FF9CBF', '#FB7FAA'], ['yellow', 'Yellow', '#FFD45C', '#F9C430'], ['sand', 'Sand', '#DCC9A8', '#CDB488'], ['lime', 'Lime', '#D6F25C', '#C9EC34']];
export const accent = () => { let k = me().accent; if (!k) { const s = kept('lk-accent'); k = s && s.k; } return ACCENTS.find((x) => x[0] === k) || ACCENTS[0]; };
// The exercise pictures are drawn with a lime vest. This maps lime to the chosen colour and leaves every grey alone.
function tint(hex) {
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), g = [1, 1, 0.992], l = [214 / 255, 242 / 255, 92 / 255], n = [g[1] * l[2] - g[2] * l[1], g[2] * l[0] - g[0] * l[2], g[0] * l[1] - g[1] * l[0]];
  const A = [g, l, n], d = A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]), I = [0, 1, 2].map((r) => [0, 1, 2].map((c) => { const a = (c + 1) % 3, b = (c + 2) % 3, p = (r + 1) % 3, q = (r + 2) % 3; return (A[a][p] * A[b][q] - A[a][q] * A[b][p]) / d; })), B = [g, v, n];
  return [0, 1, 2].map((r) => [0, 1, 2].map((c) => [0, 1, 2].reduce((s, k) => s + B[k][r] * I[c][k], 0).toFixed(4)).join(' ') + ' 0 0').join(' ') + ' 0 0 0 1 0';
}
export function applyAccent() {
  const [k, , c, a] = accent(), e = document.documentElement, was = kept('lk-accent'); if (!was || was.k !== k || was.c !== c) keep('lk-accent', { k, c, a });
  e.style.setProperty('--lime', c); if (e.dataset.theme === 'dark') e.style.setProperty('--acc', c); else e.style.setProperty('--acc', a);
  let s = document.getElementById('tints'); if (!s) { s = document.createElement('div'); s.id = 'tints'; s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; document.body.appendChild(s); }
  s.innerHTML = '<svg width="0" height="0"><filter id="tint" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="' + tint(c) + '"/></filter></svg>'; e.classList.toggle('tint', k !== 'lime');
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
