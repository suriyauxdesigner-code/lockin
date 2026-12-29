import { me } from './logic.js';
import { kept } from './store.js';
const dark = matchMedia('(prefers-color-scheme: dark)');
export function applyTheme() {
  let t = me().theme; if (!t) { try { t = localStorage.getItem('lk-theme') || 'light'; } catch { t = 'light'; } }
  try { localStorage.setItem('lk-theme', t); } catch { /* blocked */ }
  const v = t === 'auto' ? (dark.matches ? 'dark' : 'light') : t;
  document.documentElement.dataset.theme = v; document.querySelector('meta[name=theme-color]').content = v === 'dark' ? '#0B0B0A' : '#F5F5F3';
}
dark.addEventListener('change', applyTheme);
export let prompt = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); prompt = e; });
export const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const ios = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const hidden = (k) => !!kept('lk-hide-' + k);
