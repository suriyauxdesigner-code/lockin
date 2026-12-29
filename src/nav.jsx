import { signal } from '@preact/signals';
import { useEffect, useRef } from 'preact/hooks';
export const layers = signal([]);
export const tab = signal('today');
export const toastMsg = signal(null);
const views = {}; let n = 0, tt = 0;
export const register = (o) => Object.assign(views, o);
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const buzz = (p = 8) => { try { navigator.vibrate && navigator.vibrate(p); } catch { /* not supported */ } };
const live = () => layers.value.filter((l) => !l.out);
const depth = () => (history.state && history.state.d) || 0;
const drop = (ids) => { layers.value = layers.value.map((l) => (ids.includes(l.id) ? { ...l, out: true } : l)); setTimeout(() => { layers.value = layers.value.filter((l) => !ids.includes(l.id)); }, calm() ? 0 : 380); };
const open = (sheet, name, props) => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); layers.value = [...layers.value, { id: ++n, name, props: props || {}, sheet }]; };
export const go = (name, props) => { open(false, name, props); history.pushState({ d: depth() + 1 }, ''); };
export const sheet = (name, props) => { buzz(6); toastMsg.value = null; open(true, name, props); history.pushState({ d: depth() + 1 }, ''); };
export const back = () => { if (live().length) history.back(); };
// Replaces the top layer, so "back" skips it.
export const swap = (name, props, asSheet) => { const top = live().pop(); open(!!asSheet, name, props); if (top) drop([top.id]); else history.pushState({ d: depth() + 1 }, ''); };
export const home = (t) => { if (t) tab.value = t; const k = live().length; if (k) history.go(-k); };
addEventListener('popstate', () => { const l = live(), extra = l.slice(depth()); if (extra.length) drop(extra.map((x) => x.id)); });
history.replaceState({ d: 0 }, '');
export const toast = (text, act, fn) => { clearTimeout(tt); toastMsg.value = { text, act, fn, id: ++n }; tt = setTimeout(() => { toastMsg.value = null; }, act ? 5000 : 2800); };

function Layer({ l, under, sunk, sunkAll }) {
  const el = useRef(), V = views[l.name];
  useEffect(() => { // swipe from the left edge to go back
    if (l.sheet) return; const e = el.current; let x0 = null, dx = 0, y0 = 0;
    const s = (v) => { const t = v.touches[0]; x0 = t.clientX < 26 ? t.clientX : null; y0 = t.clientY; dx = 0; };
    const m = (v) => { if (x0 == null) return; const t = v.touches[0]; dx = Math.max(0, t.clientX - x0); if (dx < 8 && Math.abs(t.clientY - y0) > 12) { x0 = null; return; } if (dx > 8) { e.style.transition = 'none'; e.style.animation = 'none'; e.style.transform = 'translateX(' + dx + 'px)'; } };
    const u = () => { if (x0 == null) return; x0 = null; if (dx < 8) return; e.style.transition = ''; if (dx > innerWidth * 0.3) { e.style.transform = 'translateX(100%)'; back(); } else e.style.transform = ''; };
    e.addEventListener('touchstart', s, { passive: true }); e.addEventListener('touchmove', m, { passive: true }); e.addEventListener('touchend', u);
    return () => { e.removeEventListener('touchstart', s); e.removeEventListener('touchmove', m); e.removeEventListener('touchend', u); };
  }, []);
  if (!V) return null;
  if (l.sheet) return <Sheet l={l}><V {...l.props} /></Sheet>;
  return <section ref={el} class={'page' + (l.out ? ' out' : '') + (under ? ' under' : '') + (under && sunkAll ? ' gone' : '') + (sunk ? ' dip' : '')} inert={under || sunk || l.out}><V {...l.props} /></section>;
}
function Sheet({ l, children }) {
  const el = useRef(), bg = useRef();
  useEffect(() => {
    const e = el.current; let y0 = null, dy = 0, t0 = 0;
    const can = (t) => { const sc = t.closest('.scroll'); return !t.closest('.wheel') && !(sc && sc.scrollTop > 0); };
    const s = (v) => { y0 = can(v.target) ? v.touches[0].clientY : null; dy = 0; t0 = Date.now(); };
    const m = (v) => { if (y0 == null) return; dy = v.touches[0].clientY - y0; if (dy < 0) dy = 0; if (dy > 4) { e.style.animation = 'none'; e.style.transition = 'none'; e.style.transform = 'translateY(' + dy + 'px)'; bg.current.style.opacity = 1 - dy / 600; } };
    const u = () => { if (y0 == null) return; y0 = null; e.style.transition = ''; if (dy > 110 || (dy > 30 && dy / (Date.now() - t0) > 0.6)) { e.style.transform = 'translateY(105%)'; back(); } else { e.style.transform = ''; bg.current.style.opacity = ''; } };
    e.addEventListener('touchstart', s, { passive: true }); e.addEventListener('touchmove', m, { passive: true }); e.addEventListener('touchend', u);
    const k = (v) => v.key === 'Escape' && back(); addEventListener('keydown', k);
    const f = e.querySelector('button,input'); if (f && matchMedia('(pointer:fine)').matches) e.focus();
    return () => removeEventListener('keydown', k);
  }, []);
  return <div class={'sheetwrap' + (l.out ? ' out' : '')} inert={l.out}><div class="scrim" ref={bg} onClick={back} /><div class="sheet" ref={el} role="dialog" aria-modal="true" tabIndex={-1}><i class="grab" />{children}</div></div>;
}
export function Stage({ children }) {
  const ls = layers.value, on = ls.filter((l) => !l.out), pages = on.filter((l) => !l.sheet), sheetUp = on.length && on[on.length - 1].sheet, topPage = pages[pages.length - 1];
  return <><div class={'root' + (pages.length ? ' under' : '') + (pages.length && sheetUp ? ' gone' : '') + (sheetUp && !pages.length ? ' dip' : '')} inert={on.length > 0}>{children}</div>
    {ls.map((l) => <Layer key={l.id} l={l} under={!l.sheet && !l.out && topPage && topPage.id !== l.id} sunkAll={!!sheetUp} sunk={!l.sheet && sheetUp && topPage && topPage.id === l.id} />)}
    <Toast /></>;
}
function Toast() {
  const t = toastMsg.value; if (!t) return null;
  return <div class="toast" key={t.id} role="status"><span>{t.text}</span>{t.act && <button onClick={() => { t.fn(); toastMsg.value = null; buzz(); }}>{t.act}</button>}</div>;
}
