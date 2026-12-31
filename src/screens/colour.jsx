import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { setMe } from '../logic.js';
import { back, buzz, toast } from '../nav.jsx';
import { Btn, IB, Icon } from '../ui.jsx';
import { accent, isHex, tintSvg, tone, toneName, toneVars } from '../theme.js';
import { TodayTab } from './today.jsx';
import { HowTo, TrainTab } from './train.jsx';
import { FoodTab } from './food.jsx';
import { ProgressTab } from './progress.jsx';
import { Steps } from './steps.jsx';

const toHsv = (x) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16) / 255), m = Math.max(r, g, b), d = m - Math.min(r, g, b), h = !d ? 0 : m === r ? ((g - b) / d + 6) % 6 : m === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, m ? d / m : 0, m]; };
const toHex = (h, s, v) => '#' + [5, 3, 1].map((n) => { const k = (n + h / 60) % 6; return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255).toString(16).padStart(2, '0'); }).join('').toUpperCase();
const NAV = ['home', 'dumbbell', 'food', 'chart', 'people'], TXT = ['Today', 'Train', 'Food', 'Progress', 'Together'];
const Shell = ({ at, children }) => <div class="tabbed"><div class="view">{children}</div><div class="tabs" style={{ '--at': at }}><i />{NAV.map((i, k) => <button key={i} tabIndex={-1} class={k === at ? 'on' : ''}><span><Icon i={i} s={22} /></span>{TXT[k]}</button>)}</div></div>;
// The real screens with your own data, shrunk. Only colours change while you drag, so they are drawn once.
const screens = () => [[<Shell at={0}><TodayTab /></Shell>, 'Today'], [<Shell at={1}><TrainTab /></Shell>, 'Train'], [<Shell at={3}><ProgressTab /></Shell>, 'Progress'], [<HowTo id="bench-press" />, 'Exercise'], [<Shell at={2}><FoodTab /></Shell>, 'Food'], [<Steps />, 'Steps']];

export function Colour() {
  const was = accent(), [pick, setPick] = useState(was), [hsv, setHsv] = useState(was === 'mono' ? [212, 0.6, 0.95] : toHsv(was)), [text, setText] = useState(null), [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark'), [k, setK] = useState(0.4), area = useRef(), sv = useRef(), list = useMemo(screens, []), t = tone(pick), [h, s, v] = hsv;
  useEffect(() => { const f = () => area.current && setK((area.current.clientHeight - 20) / 780); f(); const o = new ResizeObserver(f); o.observe(area.current); return () => o.disconnect(); }, []);
  const move = (a, b, c) => { const n = [Math.min(359.9, Math.max(0, a)), Math.min(1, Math.max(0, b)), Math.min(1, Math.max(0, c))]; setHsv(n); setPick(toHex(...n)); setText(null); };
  const drag = (e) => { if (e.type === 'pointerdown') { sv.current.setPointerCapture(e.pointerId); buzz(5); } else if (!sv.current.hasPointerCapture(e.pointerId)) return; const r = sv.current.getBoundingClientRect(); move(h, (e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height); };
  const keys = (e) => { const d = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, 0.02], ArrowDown: [0, -0.02] }[e.key]; if (d) { e.preventDefault(); move(h, s + d[0], v + d[1]); } };
  const type = (x) => { setText(x); const q = '#' + x.replace(/[^0-9a-f]/gi, ''); if (isHex(q)) { setPick(q.toUpperCase()); setHsv(toHsv(q)); } };
  const save = () => { setMe({ accent: pick }); buzz([6, 30, 12]); toast(pick === 'mono' ? 'Back to black and white' : 'Your colour is set'); back(); };
  const near = dark ? t.nearD : t.nearL, vars = toneVars(t), side = dark ? t.D : t.L;
  return <div class="pg"><header class="top"><IB i="left" label="Back" onClick={back} /><h1>Colour</h1><IB i={dark ? 'sun' : 'moon'} label={dark ? 'Preview in light' : 'Preview in dark'} onClick={() => setDark(!dark)} /></header>
    <div dangerouslySetInnerHTML={{ __html: tintSvg('tintp', t.pic) }} />
    <div class="looks" ref={area} tabIndex={0} role="group" aria-label={'Preview of the app in ' + toneName(pick)}>{list.map(([x, n]) => <div class="look" key={n} style={{ width: 393 * k + 'px', height: 780 * k + 'px' }}><div inert aria-hidden="true" data-theme={dark ? 'dark' : 'light'} class={'tint' + (near ? ' near' : '')} style={{ ...vars, '--tint': 'url(#tintp)', transform: 'scale(' + k + ')' }}>{x}</div></div>)}</div>
    <div class="picker" style={{ '--h': h }}>
      <div class={'sv' + (pick === 'mono' ? ' idle' : '')} ref={sv} role="slider" tabIndex={0} aria-label="Strength and brightness" aria-valuetext={toneName(pick)} aria-valuenow={Math.round(s * 100)} onPointerDown={drag} onPointerMove={drag} onTouchStart={(e) => e.stopPropagation()} onKeyDown={keys}><i style={{ left: s * 100 + '%', top: (1 - v) * 100 + '%', background: toHex(h, s, v) }} /></div>
      <input class="hue" type="range" min="0" max="359" value={h} aria-label="Colour" onTouchStart={(e) => e.stopPropagation()} onInput={(e) => move(+e.currentTarget.value, s < 0.08 ? 0.6 : s, v < 0.12 ? 0.9 : v)} />
      <div class="hexrow"><label><i style={{ background: pick === 'mono' ? 'linear-gradient(135deg,#141413 50%,#fff 50%)' : pick }} /><input aria-label="Colour code" value={text ?? (pick === 'mono' ? '' : pick)} placeholder="Hex code" maxLength={7} autoComplete="off" autoCapitalize="characters" spellcheck={false} onInput={(e) => type(e.currentTarget.value)} onBlur={() => setText(null)} /></label><Btn k="line" z="m" disabled={pick === 'mono'} onClick={() => { setPick('mono'); setText(null); }}>Black and white</Btn></div>
      <button class="btn l wide" style={{ background: side.c, color: side.o, boxShadow: 'inset 0 0 0 1px #8883' }} onClick={save}>{pick === 'mono' ? 'Use black and white' : 'Use this colour'}</button>
      <small style="text-align:center;margin-top:-4px">{t.moved ? 'Adjusted slightly so it’s easy to see' : 'Swipe the screens to see more'}</small></div></div>;
}
