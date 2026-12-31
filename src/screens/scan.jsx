import { useEffect, useRef, useState } from 'preact/hooks';
import { all, newId, put } from '../store.js';
import { n1 } from '../logic.js';
import { back, buzz, go, swap, toast } from '../nav.jsx';
import { Btn, Field, IB, Icon, Note, Page, Row, Seg, num } from '../ui.jsx';
import { NUT, pic } from '../data/foods.js';
import { pals } from '../friends.js';
import { byCode } from '../products.js';
import { readLabel, warm } from '../reader.js';
import { toFood } from './food.jsx';

const mine = (c) => { const r = all('dish').find((q) => q.data.code === c); if (r) return toFood(r); for (const p of pals.value) { const d = p.dishes.find((q) => q.data.code === c); if (d) return toFood(d, p.name); } return null; };
// Cuts the part inside the frame, with a little room around it, out of what the camera sees
const snap = (v, fr) => { const a = v.getBoundingClientRect(), b = fr.getBoundingClientRect(), k = Math.max(a.width / v.videoWidth, a.height / v.videoHeight), ox = (a.width - v.videoWidth * k) / 2, oy = (a.height - v.videoHeight * k) / 2, m = 0.05, x = Math.max(0, (b.left - a.left - ox - b.width * m) / k), y = Math.max(0, (b.top - a.top - oy - b.height * m) / k), w = Math.min(v.videoWidth - x, (b.width * (1 + 2 * m)) / k), h = Math.min(v.videoHeight - y, (b.height * (1 + 2 * m)) / k), c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); c.getContext('2d').drawImage(v, x, y, w, h, 0, 0, c.width, c.height); return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.93)); };
const LIKE = { label: 'Fit the nutrition table inside the frame', code: 'Hold the barcode inside the frame' };

export function Scan({ meal, mode: m0 = 'label', code: c0 = '', n: n0_ = '', say = '', pick }) {
  const vid = useRef(), fr = useRef(), inp = useRef(), stop = useRef(() => {}), busy = useRef(false), modeAt = useRef(m0), known = useRef(c0), name = useRef(n0_), alive = useRef(true);
  const [mode, setMode_] = useState(m0), [msg, setMsg] = useState(say || LIKE[m0]), [torch, setTorch] = useState(null), [type, setType] = useState(false), [code, setCode] = useState(''), [shot, setShot] = useState(null), [at, setAt] = useState(0), [cam, setCam] = useState(true);
  const setMode = (m) => { modeAt.current = m; setMode_(m); setMsg(LIKE[m]); setType(false); busy.current = false; if (m === 'label') ready(); };
  const ready = () => warm(({ get }) => { if (alive.current && get < 1 && !busy.current && modeAt.current === 'label') setMsg('Getting the label reader, first time only. ' + Math.round(get * 100) + '%'); }).then(() => alive.current && !busy.current && modeAt.current === 'label' && setMsg((x) => (/^Getting/.test(x) ? LIKE.label : x))).catch(() => alive.current && modeAt.current === 'label' && setMsg('The label reader needs the internet the first time.'));
  const found = async (c) => {
    if (busy.current) return; busy.current = true; buzz([10, 40, 20]); if (pick) { pick(c); back(); return; } setMsg('Looking it up…');
    try { const own = mine(c), r = own ? { x: own } : await byCode(c); if (!alive.current) return; if (r.x) { swap('FoodDetail', { x: r.x, meal }); return; } known.current = c; name.current = r.n || ''; setMode('label'); setMsg(r.n ? 'Found ' + r.n + ', but not its numbers. Take a photo of the nutrition table.' : 'No free database has this one. Take a photo of the nutrition table instead.'); }
    catch { if (!alive.current) return; setMsg('No connection. Try again when you’re online.'); setTimeout(() => { busy.current = false; }, 2500); }
  };
  const read = async (blob) => {
    if (!blob || busy.current) return; busy.current = true; buzz(12); const u = URL.createObjectURL(blob); setShot(u); setAt(0); setMsg('Reading the label…');
    try { const r = await readLabel(blob, ({ get, at: a }) => { if (!alive.current) return; if (get != null && get < 1) setMsg('Getting the label reader, first time only. ' + Math.round(get * 100) + '%'); else setMsg('Reading the label…'); if (a) setAt(a); }); if (!alive.current) return; if (r.have) { buzz([10, 40, 20]); swap('Label', { meal, code: known.current, n: name.current || r.name, read: r, shot: u }); return; } setMsg('Couldn’t find the numbers. Go closer, keep the pack flat and avoid shine.'); }
    catch (e) { if (!alive.current) return; setMsg(/offline|fetch/i.test(e.message) ? 'The label reader needs the internet the first time.' : 'That photo didn’t work. Try another one.'); }
    busy.current = false; setShot(null); URL.revokeObjectURL(u);
  };
  useEffect(() => { alive.current = true; if (m0 === 'label') ready(); (async () => { try {
    const V = { facingMode: 'environment', width: { ideal: 2560 }, height: { ideal: 1440 } };
    if ('BarcodeDetector' in window) { const st = await navigator.mediaDevices.getUserMedia({ video: V }); if (!alive.current) { st.getTracks().forEach((t) => t.stop()); return; } vid.current.srcObject = st; await vid.current.play(); const tr = st.getVideoTracks()[0]; if (tr.getCapabilities && tr.getCapabilities().torch) setTorch({ tr, v: false }); const d = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }); const iv = setInterval(async () => { if (busy.current) return; try { const r = await d.detect(vid.current); if (r[0]) { if (modeAt.current === 'code') found(r[0].rawValue); else known.current = r[0].rawValue; } } catch { /* frame not ready */ } }, 220); stop.current = () => { clearInterval(iv); st.getTracks().forEach((t) => t.stop()); }; }
    else { const { BrowserMultiFormatOneDReader } = await import('@zxing/browser'); const c = await new BrowserMultiFormatOneDReader().decodeFromConstraints({ video: V }, vid.current, (r) => { if (!r || busy.current) return; if (modeAt.current === 'code') found(r.getText()); else known.current = r.getText(); }); stop.current = () => c.stop(); if (!alive.current) c.stop(); }
  } catch { if (alive.current) { setCam(false); setMsg('The camera isn’t available. Allow it in your settings' + (modeAt.current === 'label' ? ', or choose a photo.' : ', or type the number.')); if (modeAt.current === 'code') setType(true); } } })(); return () => { alive.current = false; stop.current(); }; }, []);
  return <div class="cam"><video ref={vid} playsInline muted /><input ref={inp} type="file" accept="image/*" hidden onChange={(e) => { const f = e.currentTarget.files[0]; e.currentTarget.value = ''; if (f) read(f); }} />
    <div class="ov"><div class="fx sb" style="width:100%"><IB i="close" k="hero" label="Close" onClick={back} />{pick ? <b>Scan barcode</b> : <div class="g" style="max-width:250px"><Seg list={[['label', 'Label'], ['code', 'Barcode']]} v={mode} set={(m) => !shot && setMode(m)} /></div>}{torch ? <IB i="torch" k={torch.v ? 'lime' : 'hero'} label="Torch" onClick={() => { const v = !torch.v; torch.tr.applyConstraints({ advanced: [{ torch: v }] }); setTorch({ ...torch, v }); }} /> : <span class="ib ghost" />}</div>
      <div class="cmid"><div ref={fr} class={'fr' + (mode === 'label' ? ' tall' : '')}>{shot && <img src={shot} alt="" />}</div><p role="status">{msg}</p>{shot && <div class="bar" style="width:200px"><i style={{ width: Math.max(4, at * 100) + '%' }} /></div>}</div>
      {mode === 'label' ? <div class="shut">{shot ? <Btn k="hero" z="m" onClick={back}>Cancel</Btn> : <><button class="sideb" onClick={() => inp.current.click()}><span class="ib hero"><Icon i="image" /></span>Photos</button><button class="shutter" aria-label="Take the photo" disabled={!cam} onClick={async () => { const v = vid.current; if (v && v.videoWidth) read(await snap(v, fr.current)); }}><i /></button><button class="sideb" onClick={() => swap('Label', { meal, code: known.current, n: name.current })}><span class="ib hero"><Icon i="edit" /></span>Type it</button></>}</div>
        : <div style="width:100%;display:grid;gap:12px;color:var(--t1)">{type ? <><Field inputMode="numeric" placeholder="Barcode number" aria-label="Barcode number" value={code} onValue={(v) => setCode(v.replace(/\D/g, ''))} /><Btn k="lime" disabled={code.length < 8} onClick={() => found(code)}>Look it up</Btn></> : <Btn k="lime" onClick={() => setType(true)}>Type the number instead</Btn>}</div>}</div></div>;
}

const KEYS = ['kcal', 'p', 'c', 'f'], r1 = (x) => (x == null ? '' : String(Math.round(x * 100) / 100));
export function Label({ meal, code: c0, n: n00, read: r, shot }) {
  const v = (r && r.v) || {}, [f, set] = useState({ n: n00 || '', kcal: r1(v.kcal), p: r1(v.p), c: r1(v.c), f: r1(v.f), g: r && r.serve ? r1(r.serve) : r ? '' : '30' }), [basis, setBasis] = useState((r && r.basis) || '100'), [low, setLow] = useState(r ? KEYS.filter((k) => v[k] == null || (r.low || []).includes(k)) : []), [big, setBig] = useState(false), [code, setCode] = useState(c0 || '');
  useEffect(() => () => { if (shot) URL.revokeObjectURL(shot); }, []);
  const ch = (k) => (x) => { set({ ...f, [k]: x }); setLow((l) => l.filter((q) => q !== k)); }, u = r && r.ml ? 'ml' : 'g', serve = num(f.g), k = basis === 'serve' ? 100 / (serve || 100) : 1, mid = r && r.box && r.size ? Math.max(0, Math.min(1, (r.box[1] + r.box[3] * 0.4) / r.size[1])) : 0.5, typed = KEYS.every((q) => f[q] !== ''), sum = 4 * num(f.p) + 4 * num(f.c) + 9 * num(f.f), fib = v.fib || 0, odd = typed && Math.min(...[0, -2, -4, 2].map((q) => Math.abs(sum + q * fib - num(f.kcal)))) > Math.max(25, num(f.kcal) * 0.15), over = (num(f.p) + num(f.c) + num(f.f)) * k > 105 || num(f.kcal) * k > 950;
  const ok = f.n.trim() && f.kcal !== '' && num(f.kcal) >= 0 && !over && (basis === '100' || serve > 0);
  const save = () => { const val = { ...Object.fromEntries(NUT.map((q) => [q, v[q] || 0])), ...Object.fromEntries(KEYS.map((q) => [q, num(f[q])])) }, per = Object.fromEntries(NUT.map((q) => [q, Math.round(val[q] * k * 100) / 100])), data = { n: f.n.trim(), ph: pic(f.n), per, units: serve ? [{ k: 'serving', g: serve }, { k: '100 ' + u, g: 100 }] : [{ k: '100 ' + u, g: 100 }], type: 'label', code: code || '', shared: true }, id = newId(); put('dish', id, data); toast('Saved. Next time, find it by name' + (code ? ' or barcode' : '')); swap('FoodDetail', { x: toFood({ id, data }), meal }); };
  const F = ({ k: q, l, un }) => <Field key={q} label={l} inputMode="decimal" unit={un} value={f[q]} onValue={ch(q)} data-check={low.includes(q) || undefined} />, more = [['fib', 'fibre', 'g'], ['ca', 'calcium', 'mg'], ['fe', 'iron', 'mg'], ['vc', 'vitamin C', 'mg']].filter(([q]) => v[q]).map(([q, l, un]) => l + ' ' + n1(v[q]) + ' ' + un);
  return <Page title={r ? 'Check the label' : 'From the label'} close action={<IB i="camera" label="Take a photo of the label" onClick={() => swap('Scan', { meal, code, n: r ? '' : f.n })} />} foot={<Btn disabled={!ok} onClick={save}>{!f.n.trim() && f.kcal !== '' ? 'Add a name to save' : 'Save food'}</Btn>}>
    {shot && <button class={'lshot' + (big ? ' big' : '')} aria-label={big ? 'Make the photo smaller' : 'Make the photo bigger'} onClick={() => setBig(!big)}><img src={shot} alt="Your photo of the label" style={{ objectPosition: '50% ' + Math.round(mid * 100) + '%' }} /></button>}
    {r ? <p class="dim">{low.length ? 'Some numbers were hard to read. Check the marked ones against your photo.' : 'Compare these with your photo, then save.'}</p> : code && <p class="dim">Copy the label once and Lockin will remember this barcode.</p>}
    <Field label="Name" value={f.n} onValue={ch('n')} maxLength={80} placeholder="What is it called?" />
    <Seg list={[['100', 'Per 100 ' + u], ['serve', 'Per serving']]} v={basis} set={setBasis} />
    {F({ k: 'kcal', l: 'Calories', un: 'kcal' })}<div class="three">{F({ k: 'p', l: 'Protein', un: 'g' })}{F({ k: 'c', l: 'Carbs', un: 'g' })}{F({ k: 'f', l: 'Fat', un: 'g' })}</div>
    {over ? <Note>That’s more than 100 {u} can hold. Are these numbers per serving?</Note> : odd && <Note>The calories don’t match the protein, carbs and fat. One of them may be misread.</Note>}
    <Field label={'One serving' + (basis === '100' ? ' (optional)' : '')} inputMode="decimal" unit={u} value={f.g} onValue={ch('g')} />
    {more.length > 0 && <small>Also read: {more.join(', ')}.</small>}
    <Row i="barcode" t={code ? 'Barcode saved with it' : 'Add its barcode'} s={code || 'So a scan finds it next time'} onClick={() => go('Scan', { mode: 'code', pick: setCode })} /></Page>;
}
