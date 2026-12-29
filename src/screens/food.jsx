import { signal } from '@preact/signals';
import { useEffect, useRef, useState } from 'preact/hooks';
import { all, one, put, del, iso, at, newId } from '../store.js';
import { sel, me, targets, totals, eaten, eat, remark, recent, loggedDays, MEALS, mealNow, n0, n1, short, metGoal } from '../logic.js';
import { go, sheet, swap, back, toast, buzz, tab } from '../nav.jsx';
import { Btn, IB, Icon, Ring, Bar, Num, Row, SheetHead, Chips, Seg, Stepper, Field, Page, Food as Pic, Note, Empty, Head, Badge, Switch, num, tap, Stat, Wheel } from '../ui.jsx';
import { FOODS, INGREDIENTS, DAYS, search, food, find, portion, add, scale, pic, NUT } from '../data/foods.js';
import CREDITS from '../data/credits.json';
import { Week, DayTitle } from './today.jsx';
import { pals } from '../friends.js';

const MI = { Breakfast: 'coffee', Lunch: 'rice', Snack: 'apple', Dinner: 'dish' };
export const toFood = (r, by) => ({ id: 'my:' + r.id, rid: r.id, n: r.data.n, ph: r.data.ph, per: r.data.per, units: r.data.units, by });
const myDishes = () => [...all('dish').map((r) => toFood(r)), ...pals.value.flatMap((p) => p.dishes.map((r) => toFood(r, p.name)))];
const first = (x) => (x.per ? { q: 1, u: x.units[0].k } : { q: 1, u: x.unit });
const unitText = (q, u, g) => (u === 'g' ? n0(q) + ' g' : n1(q) + ' ' + u + (g && u !== 'g' ? ' · ' + n0(g) + ' g' : ''));
const log = (x, q, u, meal, s) => { const p = portion(x, q, u); return eat({ meal, n: x.n, ph: x.ph || '', qty: q, unit: p.unit, g: Math.round(p.g), v: p.v, fid: x.id, est: !x.per }, s); };
const logged = (id, n, meal, v) => { buzz([6, 30, 10]); toast(n + ' added to ' + meal.toLowerCase() + ', ' + n0(v) + ' kcal', 'Undo', () => { const r = one('food', id); del('food', id); if (r) remark(r.date); }); };

export function FoodTab() {
  const s = sel.value, t = targets(), v = totals(s), list = eaten(s), left = t.kcal - v.kcal;
  return <div class="pg"><header class="top main"><DayTitle t="Food" /><IB i="chart" label="Nutrition" onClick={() => go('Nutrition')} /><IB i="barcode" label="Scan a barcode" onClick={() => go('Scan', { meal: mealNow() })} /><IB i="add" k="lime" label="Add food" onClick={() => go('AddFood', { meal: mealNow() })} /></header>
    <div class="scroll"><div class="stack"><Week />
      <div class="card hero" style="gap:14px"><div class="fx sb end"><div><p class="big"><Num v={Math.abs(left)} /></p><small>{left < 0 ? 'kcal over your goal' : 'kcal left' + (s === iso() ? ' today' : '')}</small></div><div style="text-align:right"><b style="font-size:14px;display:block">{n0(v.kcal)} eaten</b><small>{n0(t.kcal)} goal</small></div></div><Bar v={v.kcal / t.kcal} k="tall" /></div>
      <div class="three">{[['Protein', 'p'], ['Carbs', 'c'], ['Fat', 'f']].map(([l, k]) => <div class="stat" key={k}><small>{l}</small><p style="font-size:20px;line-height:26px;margin:4px 0 8px"><Num v={v[k]} /><em>/ {t[k]} g</em></p><Bar v={v[k] / t[k]} k={k} /></div>)}</div>
      {MEALS.map((m) => { const l = list.filter((x) => x.data.meal === m); return <div class="card tight" key={m}><div class="mealh"><span class="tile" style="width:40px;height:40px"><Icon i={MI[m]} s={20} /></span><h3>{m}</h3>{l.length > 0 && <small>{n0(l.reduce((a, x) => a + x.data.v.kcal, 0))} kcal</small>}<IB i="add" k="sunk" label={'Add to ' + m.toLowerCase()} onClick={() => go('AddFood', { meal: m })} /></div>{l.map((x) => <Row key={x.id} pic={<Pic slug={x.data.ph} s={44} />} t={x.data.n} s={unitText(x.data.qty, x.data.unit, x.data.g)} v={n0(x.data.v.kcal)} end={null} onClick={() => go('FoodDetail', { edit: x.id })} />)}</div>; })}
    </div></div></div>;
}

export function AddFood({ meal: m0 }) {
  const [meal, setMeal] = useState(m0 || mealNow()), [q, setQ] = useState(''), [t, setT] = useState('recent'), [got, setGot] = useState({});
  const mine = myDishes(), hits = q.trim() ? [...search(q, mine, 6), ...search(q)] : null, rec = recent();
  const start = ['b:Idli', 'b:Chapati', 'b:Rice, cooked', 'b:Egg, boiled', 'b:Curd', 'd:Sambar', 'd:Paneer curry', 'd:Chicken curry', 'b:Banana', 'b:Milk, toned'].map(find).filter(Boolean);
  const line = (x, k) => { const f = first(x), p = portion(x, f.q, f.u); return <FoodRow key={k || x.id} x={x} s={unitText(f.q, p.unit, p.g) + (x.by ? ' · from ' + x.by : '')} kcal={p.v.kcal} on={got[x.id]} add={() => { const id = log(x, f.q, f.u, meal); setGot({ ...got, [x.id]: 1 }); logged(id, x.n, meal, p.v.kcal); }} open={() => go('FoodDetail', { x, meal })} />; };
  return <Page title={'Add to ' + meal.toLowerCase()} close action={<IB i="barcode" label="Scan a barcode" onClick={() => go('Scan', { meal })} />}>
    <Field icon="search" placeholder="Search foods and dishes" aria-label="Search foods and dishes" value={q} onValue={setQ} enterKeyHint="search" autoComplete="off" end={q && <button aria-label="Clear" style="padding:12px;margin-right:-12px" onClick={() => setQ('')}><Icon i="close" s={18} c="dim" /></button>} />
    <Chips fit list={MEALS} v={meal} set={setMeal} />
    {hits ? (hits.length ? hits.map((x) => line(x)) : <Empty i="search" t="No match" s="Try a simpler word, or add it yourself from its label or ingredients."><Btn z="m" onClick={() => go('Label', { meal, n: q })}>Add from the label</Btn></Empty>)
      : <><Seg list={[['recent', 'Recent'], ['mine', 'My dishes'], ['days', 'Ready days']]} v={t} set={setT} />
        {t !== 'days' && <button class="card" style="background:var(--okS);border-radius:20px;padding:16px" onClick={tap(() => go('DishEdit', { meal }))}><div class="fx"><span class="tile lime"><Icon i="dish" s={22} /></span><div class="g"><b>Cooked at home?</b><small style="display:block">Add the ingredients for a closer count</small></div><Icon i="right" s={20} /></div></button>}
        {t === 'recent' && <><Head t={rec.length ? 'You ate these lately' : 'Common picks'} />{rec.length ? rec.map((d, k) => <FoodRow key={k} x={d} s={unitText(d.qty, d.unit, d.g)} kcal={d.v.kcal} on={got['r' + k]} add={() => { const id = eat({ ...d, t: Date.now(), meal }); setGot({ ...got, ['r' + k]: 1 }); logged(id, d.n, meal, d.v.kcal); }} open={() => go('FoodDetail', { again: d, meal })} />) : start.map((x) => line(x))}</>}
        {t === 'mine' && (mine.length ? mine.map((x) => line(x)) : <Empty i="dish" t="No saved dishes yet" s="Enter a dish once, then log it in one tap from here." />)}
        {t === 'days' && DAYS.map((d) => { const it = Object.values(d.meals).flat().map(([id, n, u]) => { const x = find(id); return x && portion(x, n, u || first(x).u).v; }).filter(Boolean), v = add(it); return <button key={d.id} class="row pics" onClick={tap(() => go('ReadyDay', { d }))}><Pic slug={d.ph} s={64} /><span class="tx"><b>{d.n}</b><small>{n0(v.kcal)} kcal · {n0(v.p)} g protein</small></span><Icon i="right" s={20} c="dim" /></button>; })}</>}
  </Page>;
}
const FoodRow = ({ x, s, kcal, on, add: a, open }) => <div class="row pics" onClick={open}><Pic slug={x.ph} /><button class="tx" onClick={(e) => { e.stopPropagation(); buzz(6); open(); }}><b>{x.n}</b><small>{s}</small></button><span class="val">{n0(kcal)}<small style="display:block;font-size:12px;line-height:14px;font-weight:400">kcal</small></span><IB i={on ? 'check' : 'add'} k={on ? 'lime' : 'sunk'} label={'Add ' + x.n} onClick={(e) => { e.stopPropagation(); a(); }} /></div>;

export function ReadyDay({ d }) {
  const s = sel.value, rows = Object.entries(d.meals).map(([m, l]) => [m, l.map(([id, n, u]) => { const x = find(id); const uu = u || first(x).u; return { x, n, u: uu, p: portion(x, n, uu) }; })]), v = add(rows.flatMap(([, l]) => l.map((r) => r.p.v))), t = targets();
  const use = () => { for (const [m, l] of rows) for (const r of l) log(r.x, r.n, r.u, m, s); buzz([6, 30, 12]); toast(d.n + ' added'); back(); setTimeout(back, 60); };
  return <Page title="Ready day" foot={<Btn onClick={use}>Add all of it to {s === iso() ? 'today' : short(s)}</Btn>}><Pic slug={d.ph} k="hero" s={353} /><div class="col"><h1>{d.n}</h1><p class="dim">Your goal is {n0(t.kcal)} kcal and {t.p} g protein. You can edit or remove anything after adding.</p></div><div class="three"><Stat l="Calories" v={v.kcal} u="kcal" /><Stat l="Protein" v={v.p} u="g" /><Stat l="Carbs" v={v.c} u="g" /></div>{rows.map(([m, l]) => <div class="card tight" key={m}><div class="mealh"><h3>{m}</h3><small>{n0(add(l.map((r) => r.p.v)).kcal)} kcal</small></div>{l.map((r, i) => <Row key={i} pic={<Pic slug={r.x.ph} s={44} />} t={r.x.n} s={unitText(r.n, r.p.unit, r.p.g)} v={n0(r.p.v.kcal)} />)}</div>)}</Page>;
}

export function FoodDetail({ x: x0, meal: m0, edit, again }) {
  const rec = edit ? one('food', edit) : null, src = rec ? rec.data : again, [gone, setGone] = useState(false);
  const x = x0 || (src && ((src.fid && (food(src.fid) || myDishes().find((d) => d.id === src.fid))) || { n: src.n, ph: src.ph, unit: src.unit, one: scale(src.v, 1 / (src.qty || 1)) }));
  const f = x ? first(x) : { q: 1, u: '' }, [q, setQ] = useState(src ? src.qty : f.q), [u, setU] = useState(src ? src.unit : f.u), [meal, setMeal] = useState(src && rec ? src.meal : m0 || mealNow());
  if (!x || (edit && !rec && !gone)) return <Page title="Food"><Empty i="dish" t="This entry was removed" s="Go back to your day." /></Page>;
  const p = portion(x, q, u), s = rec ? rec.date : sel.value, left = targets().kcal - totals(s).kcal + (rec ? rec.data.v.kcal : 0) - p.v.kcal, e = p.v.p * 4 + p.v.c * 4 + p.v.f * 9 || 1, cr = CREDITS[x.ph];
  const units = x.per ? [...x.units.map((k) => [k.k, k.k]), ['g', 'grams']] : [[x.unit, x.unit]];
  const pickU = (k) => { if (k === u) return; const g = p.g, g2 = k === 'g' ? 1 : x.units.find((z) => z.k === k).g; setU(k); setQ(k === 'g' ? Math.round(g) : Math.max(0.5, Math.round((g / g2) * 2) / 2)); };
  const save = () => { if (rec) { put('food', rec.id, { ...rec.data, meal, qty: q, unit: p.unit, g: Math.round(p.g), v: p.v }, rec.date); remark(rec.date); toast('Updated'); buzz(8); back(); } else { const id = src ? eat({ ...src, t: Date.now(), meal, qty: q, unit: p.unit, g: Math.round(p.g), v: p.v }) : log(x, q, u, meal); logged(id, x.n, meal, p.v.kcal); back(); } };
  const rm = () => { setGone(true); const undo = del('food', rec.id); remark(rec.date); toast(x.n + ' removed', 'Undo', () => { undo(); remark(rec.date); }); back(); };
  return <Page title={rec ? 'Edit food' : 'Add food'} action={rec ? <IB i="trash" label="Remove" onClick={rm} /> : x.rid && !x.by ? <IB i="edit" label="Edit dish" onClick={() => go('DishEdit', { id: x.rid })} /> : undefined} foot={<Btn disabled={!q} onClick={save}>{rec ? 'Save changes' : 'Add ' + n0(p.v.kcal) + ' kcal to ' + meal.toLowerCase()}</Btn>}>
    <Pic slug={x.ph} k="hero" s={353} /><h1 style="padding-top:4px">{x.n}</h1>
    <div class="card"><div class="fx" style="gap:20px"><Ring s={128} w={12} v={[[(p.v.p * 4) / e, 'p'], [(p.v.c * 4) / e, ''], [(p.v.f * 9) / e, 'f']]}><b><Num v={p.v.kcal} /></b><small>kcal</small></Ring><div class="g col gap12">{[['Protein', 'p', 'var(--t1)'], ['Carbs', 'c', 'var(--acc)'], ['Fat', 'f', 'var(--fat)']].map(([l, k, c]) => <div class="fx sb" key={k}><span class="dim fx" style="gap:8px"><i style={{ width: '10px', height: '10px', borderRadius: '50%', background: c }} />{l}</span><b>{n1(p.v[k])} g</b></div>)}</div></div></div>
    <Head t="How much?" /><Stepper v={q} set={setQ} step={u === 'g' ? 10 : 0.5} min={0} max={u === 'g' ? 3000 : 50} unit={u === 'g' ? 'g' : u + (p.g ? ' · ' + n0(p.g) + ' g' : '')} />{units.length > 1 && <Chips list={units} v={u} set={pickU} />}
    <Chips fit list={MEALS} v={meal} set={setMeal} />
    <div class="card" style="gap:0;padding:8px 20px">{[[left < 0 ? 'Over goal after this' : 'Left after this', n0(Math.abs(left)) + ' kcal'], ['Fibre', n1(p.v.fib) + ' g'], ['Iron', n1(p.v.fe) + ' mg'], ['Calcium', n0(p.v.ca) + ' mg']].map(([a, b]) => <div class="leader" key={a}><span>{a}</span><i /><b>{b}</b></div>)}</div>
    {(src ? src.est : !x.per) && <Note>A standard recipe, so treat this as an estimate. For your own cooking, add the ingredients instead.</Note>}
    {cr && <a class="note" href={cr.url} target="_blank" rel="noreferrer" style="color:inherit"><small>Photo: {cr.by}, {cr.lic}</small></a>}
  </Page>;
}

// Dishes from ingredients
const draft = signal(null);
const sum = (d) => add(d.ings.map((i) => scale(food(i.id).per, i.g / 100)));
export function DishEdit({ id, meal }) {
  const [ok, setOk] = useState(false);
  useEffect(() => { const r = id && one('dish', id); draft.value = r && r.data.ings ? { ...structuredClone(r.data), id } : { n: '', ings: [], cooked: 0, bowls: 4, by: 'g', shared: true }; setOk(true); }, []);
  const d = draft.value, [eatG, setEat] = useState(200); if (!ok || !d) return <Page title="Dish" close><span /></Page>;
  const set = (o) => { draft.value = { ...draft.value, ...o }; }, v = sum(d), raw = d.ings.reduce((a, i) => a + i.g, 0), cooked = d.cooked || Math.round(raw * 1.6), bowlG = cooked / (d.bowls || 1), good = d.n.trim() && d.ings.length, part = d.by === 'g' ? eatG / cooked : 1 / d.bowls;
  const save = (addIt) => { const per = scale(v, 100 / cooked), key = id || newId(), units = d.by === 'g' ? [{ k: 'bowl', g: 200 }, { k: 'katori', g: 150 }] : [{ k: 'bowl', g: Math.round(bowlG) }]; const { id: _, ...o } = d, data = { ...o, n: d.n.trim(), cooked, per, units, ph: pic(d.n) || food(d.ings[0].id).ph, type: 'home' }; put('dish', key, data);
    if (addIt) { const x = toFood({ id: key, data }), k = d.by === 'g' ? log(x, eatG, 'g', meal || mealNow()) : log(x, 1, 'bowl', meal || mealNow()); logged(k, data.n, meal || mealNow(), v.kcal * part); } else toast(data.n + ' saved'); back(); };
  return <Page title={id ? 'Edit dish' : 'New dish'} close action={id ? <IB i="trash" label="Delete dish" onClick={() => { const u = del('dish', id); toast('Dish deleted', 'Undo', u); back(); }} /> : undefined} foot={<><Btn k="line" disabled={!good} onClick={() => save(false)}>Save</Btn>{!id && <Btn disabled={!good} onClick={() => save(true)}>Save and add</Btn>}</>}>
    <Field label="Dish name" value={d.n} onValue={(n) => set({ n })} maxLength={60} placeholder="My dal" />
    <div class="card hero" style="padding:16px"><div class="three"><Stat l="Whole pot" v={v.kcal} u="kcal" /><Stat l="Protein" v={v.p} u="g" /><Stat l="Ingredients" v={d.ings.length} /></div></div>
    {d.ings.length > 0 && <div class="card tight">{d.ings.map((i, k) => { const x = food(i.id), w = scale(x.per, i.g / 100); return <Row key={i.key} pic={<Pic slug={x.ph} s={44} />} t={x.n} s={i.u === 'g' ? n0(i.g) + ' g' : n1(i.q) + ' ' + i.u + ' · ' + n0(i.g) + ' g'} v={<>{n0(w.kcal)} kcal<small style="display:block;font-weight:400">{n1(w.p)} g protein</small></>} end={null} onClick={() => sheet('IngSheet', { x, at: k })} />; })}</div>}
    <Btn k="line" i="add" onClick={() => go('IngPick')}>Add ingredient</Btn>
    <Note>Enter raw weights. Oil, ghee, nuts and coconut change the count most, so measure those.</Note>
    {d.ings.length > 0 && <><Head t="How much did it make?" /><Seg list={[['g', 'Cooked weight'], ['b', 'Bowls']]} v={d.by} set={(by) => set({ by })} />{d.by === 'g' ? <Stepper v={cooked} set={(c) => set({ cooked: c })} step={25} min={10} max={20000} unit="g" /> : <Stepper v={d.bowls} set={(bowls) => set({ bowls })} step={1} min={1} max={60} unit={d.bowls === 1 ? 'bowl' : 'bowls'} />}{d.by === 'g' && !d.cooked && <Note>We guessed the cooked weight. Weigh the pot’s contents for a better count.</Note>}
      {!id && d.by === 'g' && <><Head t="How much did you eat?" /><Stepper v={eatG} set={setEat} step={25} min={5} max={cooked} unit="g" /></>}
      <div class="card lime" style="gap:14px"><div class="fx sb end"><div><p class="big"><Num v={v.kcal * part} /></p><small>kcal in {d.by === 'g' ? eatG + ' g' : 'one bowl'}</small></div><b style="font-size:14px">{Math.round(part * 100)}% of the pot</b></div><div style="height:12px;border-radius:99px;background:#14141326;overflow:hidden"><i style={{ display: 'block', height: '100%', borderRadius: '99px', background: '#141413', width: Math.min(100, part * 100) + '%', transition: 'width .5s var(--ios)' }} /></div><div class="fx sb" style="font-size:14px;font-weight:500"><span>{n1(v.p * part)} g protein</span><span>{n1(v.c * part)} g carbs</span><span>{n1(v.f * part)} g fat</span></div></div>
      <Row i="people" t="Share this dish" s="Friends can log it too" end={<Switch on={d.shared} set={(shared) => set({ shared })} label="Share this dish" />} /></>}
  </Page>;
}
export function IngPick() {
  const [q, setQ] = useState(''), used = all('dish').flatMap((r) => (r.data.ings || []).map((i) => i.id)), top = [...new Set([...used, 'b:Cooking oil', 'b:Onion', 'b:Tomato', 'b:Toor dal, raw', 'b:Rice, raw', 'b:Wheat flour (atta)', 'b:Chicken breast, raw', 'b:Paneer', 'b:Potato', 'b:Ghee', 'b:Coconut, fresh grated', 'b:Egg, whole raw'])].slice(0, 16).map(food).filter(Boolean), l = q.trim() ? search(q, INGREDIENTS) : top;
  return <Page title="Add ingredient" close><Field icon="search" placeholder="Search ingredients" aria-label="Search ingredients" value={q} onValue={setQ} autoComplete="off" />{!q.trim() && <Head t="Used most" />}{l.length ? l.map((x) => <Row key={x.id} pic={<Pic slug={x.ph} />} t={x.n} s={n0(x.per.kcal) + ' kcal, ' + n1(x.per.p) + ' g protein per 100 g'} onClick={() => sheet('IngSheet', { x })} />) : <Empty i="search" t="No match" s="Try the raw ingredient’s common name." />}</Page>;
}
export function IngSheet({ x, at: k }) {
  const old = k != null && draft.value ? draft.value.ings[k] : null, [u, setU] = useState(old ? old.u : 'g'), [q, setQ] = useState(old ? (old.u === 'g' ? old.g : old.q) : 100), g = u === 'g' ? q : q * (x.units.find((z) => z.k === u) || { g: 1 }).g, v = scale(x.per, g / 100);
  const ch = (n) => { const g2 = n === 'g' ? 1 : x.units.find((z) => z.k === n).g; setU(n); setQ(n === 'g' ? Math.max(5, Math.round(g / 5) * 5) : Math.max(0.5, Math.round((g / g2) * 2) / 2)); };
  const save = () => { const i = { key: old ? old.key : newId(), id: x.id, q, u, g: Math.round(g * 10) / 10 }, l = draft.value.ings.slice(); if (old) l[k] = i; else l.push(i); draft.value = { ...draft.value, ings: l }; buzz(8); back(); if (!old) setTimeout(back, 60); };
  return <><SheetHead t={x.n} s={n0(x.per.kcal) + ' kcal per 100 g'} /><div class="sbody"><Pic slug={x.ph} k="hero" s={353} /><div class="fx sb"><p class="big"><Num v={v.kcal} /><small> kcal</small></p><p class="dim">{n1(v.p)} g protein</p></div><Stepper v={q} set={setQ} step={u === 'g' ? 5 : 0.5} min={0} max={u === 'g' ? 10000 : 100} unit={u === 'g' ? 'g' : u + ' · ' + n0(g) + ' g'} /><Chips fit list={[['g', 'Grams'], ...x.units.map((z) => [z.k, z.k])]} v={u} set={ch} /><Btn disabled={!q} onClick={save}>{old ? 'Save ingredient' : 'Add ingredient'}</Btn>{old && <Btn k="ghost" z="m" onClick={() => { draft.value = { ...draft.value, ings: draft.value.ings.filter((_, i) => i !== k) }; back(); }}>Remove</Btn>}</div></>;
}

// Packaged food
const lookup = async (code) => { const r = await fetch('https://world.openfoodfacts.org/api/v2/product/' + encodeURIComponent(code) + '.json?fields=product_name,brands,nutriments,serving_quantity'); if (r.status === 404) return null; if (!r.ok) throw new Error('offline'); const p = (await r.json()).product, n = (p && p.nutriments) || {}; if (!p || !p.product_name || n['energy-kcal_100g'] == null) return null; const g = (k) => +n[k + '_100g'] || 0, s = +p.serving_quantity; return { id: 'o:' + code, n: (p.product_name + (p.brands ? ', ' + p.brands.split(',')[0] : '')).slice(0, 80), ph: '', per: { kcal: g('energy-kcal'), p: g('proteins'), c: g('carbohydrates'), f: g('fat'), fib: g('fiber'), fe: g('iron') * 1000, ca: g('calcium') * 1000, vc: g('vitamin-c') * 1000 }, units: s > 0 ? [{ k: 'serving', g: s }] : [{ k: '100 g', g: 100 }] }; };
export function Scan({ meal }) {
  const vid = useRef(), stop = useRef(() => {}), busy = useRef(false), [msg, setMsg] = useState('Hold the barcode inside the frame'), [torch, setTorch] = useState(null), [type, setType] = useState(false), [code, setCode] = useState('');
  const found = async (c) => { if (busy.current) return; busy.current = true; buzz([10, 40, 20]); setMsg('Looking it up…'); try { const mine = all('dish').find((r) => r.data.code === c), x = mine ? toFood(mine) : await lookup(c); if (x) swap('FoodDetail', { x, meal }); else swap('Label', { meal, code: c }); } catch { setMsg('No connection. Try again when you’re online.'); setTimeout(() => { busy.current = false; }, 2500); } };
  useEffect(() => { let on = true; (async () => { try {
    if ('BarcodeDetector' in window) { const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); if (!on) { st.getTracks().forEach((t) => t.stop()); return; } vid.current.srcObject = st; await vid.current.play(); const tr = st.getVideoTracks()[0]; if (tr.getCapabilities && tr.getCapabilities().torch) setTorch({ tr, v: false }); const d = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }); const iv = setInterval(async () => { try { const r = await d.detect(vid.current); if (r[0]) found(r[0].rawValue); } catch { /* frame not ready */ } }, 220); stop.current = () => { clearInterval(iv); st.getTracks().forEach((t) => t.stop()); }; }
    else { const { BrowserMultiFormatOneDReader } = await import('@zxing/browser'); const c = await new BrowserMultiFormatOneDReader().decodeFromConstraints({ video: { facingMode: 'environment' } }, vid.current, (r) => r && found(r.getText())); stop.current = () => c.stop(); if (!on) c.stop(); }
  } catch { if (on) { setMsg('The camera isn’t available. Allow it in your browser settings, or type the number.'); setType(true); } } })(); return () => { on = false; stop.current(); }; }, []);
  return <div class="cam"><video ref={vid} playsInline muted /><div class="ov"><div class="fx sb" style="width:100%"><IB i="close" k="hero" label="Close" onClick={back} /><b>Scan barcode</b>{torch ? <IB i="torch" k={torch.v ? 'lime' : 'hero'} label="Torch" onClick={() => { const v = !torch.v; torch.tr.applyConstraints({ advanced: [{ torch: v }] }); setTorch({ ...torch, v }); }} /> : <span class="ib ghost" />}</div><div style="display:grid;justify-items:center;gap:24px;width:100%"><div class="fr" /><p role="status">{msg}</p></div>
    <div style="width:100%;display:grid;gap:12px;color:var(--t1)">{type ? <><Field inputMode="numeric" placeholder="Barcode number" aria-label="Barcode number" value={code} onValue={(v) => setCode(v.replace(/\D/g, ''))} /><Btn k="lime" disabled={code.length < 8} onClick={() => found(code)}>Look it up</Btn></> : <Btn k="lime" onClick={() => setType(true)}>Type the number instead</Btn>}</div></div></div>;
}
export function Label({ meal, code, n: n00 }) {
  const [f, set] = useState({ n: n00 || '', kcal: '', p: '', c: '', f: '', g: '30' }), ch = (k) => (v) => set({ ...f, [k]: v }), ok = f.n.trim() && num(f.kcal) > 0;
  const save = () => { const per = Object.fromEntries(NUT.map((k) => [k, num(f[k])])), data = { n: f.n.trim(), ph: pic(f.n), per, units: [{ k: 'serving', g: num(f.g) || 100 }], type: 'label', code: code || '', shared: true }, id = newId(); put('dish', id, data); swap('FoodDetail', { x: toFood({ id, data }), meal }); };
  return <Page title="From the label" close foot={<Btn disabled={!ok} onClick={save}>Save food</Btn>}>{code && <p class="dim">That barcode isn’t in the free database yet. Copy the label once and Lockin will remember it.</p>}<Field label="Name" value={f.n} onValue={ch('n')} maxLength={80} /><Head t="Per 100 g" /><Field label="Calories" inputMode="decimal" unit="kcal" value={f.kcal} onValue={ch('kcal')} /><div class="three"><Field label="Protein" inputMode="decimal" unit="g" value={f.p} onValue={ch('p')} /><Field label="Carbs" inputMode="decimal" unit="g" value={f.c} onValue={ch('c')} /><Field label="Fat" inputMode="decimal" unit="g" value={f.f} onValue={ch('f')} /></div><Field label="One serving" inputMode="decimal" unit="g" value={f.g} onValue={ch('g')} /></Page>;
}

export function Nutrition() {
  const [r, setR] = useState(7), t = targets(), days = loggedDays(r), got = days.filter((d) => d.v), av = got.length ? scale(add(got.map((d) => d.v)), 1 / got.length) : null, low = got.filter((d) => d.v.p < t.p * 0.95).length, mx = Math.max(t.p * 1.1, ...got.map((d) => d.v.p));
  const show = r === 7 ? days : Array.from({ length: 6 }, (_, i) => { const n = r / 6, l = days.slice(i * n, (i + 1) * n), g = l.filter((d) => d.v); return { s: l[0].s, v: g.length ? scale(add(g.map((d) => d.v)), 1 / g.length) : null }; });
  return <Page title="Nutrition"><Seg list={[[7, 'Week'], [30, 'Month'], [90, '3 months']]} v={r} set={setR} />
    {!av ? <Empty i="chart" t="Nothing to show yet" s="Log food for a day and your averages will appear here tomorrow." /> : <><div class="card" style="gap:14px"><div class="col"><h3 style="font-size:20px;line-height:26px">{low === 0 ? 'You hit your protein goal every day you logged' : 'Protein was low on ' + low + ' of ' + got.length + ' logged days'}</h3><small>{n0(av.p)} g a day on average, goal {t.p} g</small></div><div class="bars" key={r}>{show.map((d, i) => <div key={d.s} class={!d.v ? 'no' : d.v.p >= t.p * 0.95 ? 'met' : ''}><span>{d.v ? n0(d.v.p) : '–'}</span><i style={{ height: d.v ? Math.max(6, (d.v.p / mx) * 100) + 'px' : '6px', '--k': i }} /><span style="white-space:nowrap">{r === 7 ? 'SMTWTFS'[at(d.s).getDay()] : short(d.s)}</span></div>)}</div><div class="key"><span><i class="a" />Goal met</span><span><i />Under goal</span></div></div>
      <div class="three"><Stat l="Calories" v={av.kcal} /><Stat l="Carbs" v={av.c} u="g" /><Stat l="Fat" v={av.f} u="g" /></div>
      <div class="card" style="gap:14px"><div class="fx sb"><h3>Vitamins and minerals</h3><small>Daily average</small></div>{[['Fibre', 'fib', 30, 'g'], ['Iron', 'fe', me().sex === 'f' ? 29 : 19, 'mg'], ['Calcium', 'ca', 1000, 'mg'], ['Vitamin C', 'vc', 80, 'mg']].map(([l, k, g, u]) => <div key={k}><div class="fx sb" style="margin-bottom:6px"><span>{l}</span><small>{n1(av[k])} / {n0(g)} {u}</small></div><Bar v={av[k] / g} /></div>)}</div><Note>Daily amounts are general adult guides and your needs may differ. Some foods don’t list these, so real intake may be higher.</Note></>}</Page>;
}
