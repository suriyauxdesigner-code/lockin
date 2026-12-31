import { useEffect, useRef } from 'preact/hooks';
import { unpack } from '../run.js';
import { accent } from '../theme.js';
// Street map from OpenStreetMap. The map code loads only when a map is opened.
let L; const load = async () => { if (!L) { const [m] = await Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')]); L = m.default || m; } return L; };
const dot = (k) => L.divIcon({ className: 'pin ' + k, iconSize: k === 'me' ? [22, 22] : [16, 16] });
export function RouteMap({ lines, pl, here, follow, fixed, k = '' }) {
  const box = useRef(), st = useRef({}), p = useRef({}); p.current = { lines, pl, here, follow };
  const draw = () => {
    const s = st.current, q = p.current; if (!s.map) return; const ls = q.pl ? s.pl || (s.pl = q.pl.map(unpack)) : (q.lines || []).map((l) => l.map((x) => [x[0], x[1]])), full = ls.filter((l) => l.length > 1);
    if (!s.back) { s.back = L.polyline([], { color: '#141413', weight: 9, opacity: 0.9 }).addTo(s.map); s.line = L.polyline([], { color: accent()[2], weight: 5 }).addTo(s.map); } s.back.setLatLngs(full); s.line.setLatLngs(full);
    if (q.pl && full.length && !s.fit) { s.fit = true; s.map.fitBounds(s.line.getBounds(), { padding: [32, 32], maxZoom: 17, animate: false }); L.marker(full[0][0], { icon: dot('a'), keyboard: false }).addTo(s.map); const e = full[full.length - 1]; L.marker(e[e.length - 1], { icon: dot('b'), keyboard: false }).addTo(s.map); }
    if (q.here) { if (!s.me) { s.me = L.marker(q.here, { icon: dot('me'), keyboard: false }).addTo(s.map); s.map.setView(q.here, 16, { animate: false }); } else { s.me.setLatLng(q.here); if (q.follow && !s.held) s.map.panTo(q.here, { animate: true, duration: 0.6 }); } }
  };
  useEffect(() => {
    let off = false, ro; load().then(() => { if (off) return; const m = L.map(box.current, { zoomControl: false, attributionControl: true, dragging: !fixed, touchZoom: !fixed, doubleClickZoom: !fixed, scrollWheelZoom: false, boxZoom: false, keyboard: false, zoomSnap: 0.25 }).setView(p.current.here || [20.6, 78.9], p.current.here ? 16 : 4); m.attributionControl.setPrefix(''); L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(m); st.current.map = m; m.on('dragstart', () => { st.current.held = true; clearTimeout(st.current.t); st.current.t = setTimeout(() => { st.current.held = false; }, 8000); }); ro = new ResizeObserver(() => { m.invalidateSize({ animate: false }); }); ro.observe(box.current); draw(); }).catch(() => {});
    return () => { off = true; if (ro) ro.disconnect(); clearTimeout(st.current.t); if (st.current.map) st.current.map.remove(); st.current = {}; };
  }, []);
  useEffect(draw, [lines, here, pl]);
  return <div class={'map ' + k} onTouchStart={(e) => !fixed && e.stopPropagation()}><div ref={box} /></div>;
}
