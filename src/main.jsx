import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import '@fontsource-variable/geist';
import './app.css';
import { native, call } from './native.js';
import { start, user, ready, rev } from './store.js';
import { me, live, nextUp } from './logic.js';
import { register, Stage, tab, go, sheet, home, buzz } from './nav.jsx';
import { Icon, tap } from './ui.jsx';
import * as Auth from './screens/auth.jsx';
import * as SetupS from './screens/setup.jsx';
import * as Today from './screens/today.jsx';
import * as GlanceS from './screens/glance.jsx';
import * as ScanS from './screens/scan.jsx';
import * as Food from './screens/food.jsx';
import * as Train from './screens/train.jsx';
import * as PlanS from './screens/plan.jsx';
import * as RunS from './screens/run.jsx';
import * as RoutineS from './screens/routine.jsx';
import * as MuscleS from './screens/muscle.jsx';
import * as StepsS from './screens/steps.jsx';
import * as Player from './screens/player.jsx';
import * as Progress from './screens/progress.jsx';
import * as Friends from './screens/together.jsx';
import * as ColourS from './screens/colour.jsx';
import * as RemindS from './screens/remind.jsx';
import * as Profile from './screens/profile.jsx';
import { applyTheme } from './theme.js';

register({ ...Auth, ...SetupS, ...Today, ...GlanceS, ...ScanS, ...Food, ...Train, ...PlanS, ...MuscleS, ...RoutineS, ...RunS, ...StepsS, ...Player, ...Progress, ...Friends, ...ColourS, ...RemindS, ...Profile });
const TABS = [['today', 'Today', 'home', Today.TodayTab], ['train', 'Train', 'dumbbell', Train.TrainTab], ['food', 'Food', 'food', Food.FoodTab], ['progress', 'Progress', 'chart', Progress.ProgressTab], ['together', 'Together', 'people', Friends.TogetherTab]];
let lastTab = 0;

function Tabs() {
  const at = TABS.findIndex((t) => t[0] === tab.value), V = TABS[at][3], dir = at < lastTab ? ' l' : ''; lastTab = at; const l = live.value;
  return <div class="tabbed"><div key={tab.value} class={'view' + dir}><V /></div>
    {l && <button class="resume" onClick={tap(() => go('Player'))}><i /><span class="tx"><b>{l.n}</b><small>Workout in progress</small></span><span class="ib lime"><Icon i="play" s={20} /></span></button>}
    <nav class="tabs" style={{ '--at': at }}><i />{TABS.map(([k, n, i]) => <button key={k} class={tab.value === k ? 'on' : ''} aria-current={tab.value === k ? 'page' : undefined} onClick={() => { buzz(6); if (tab.value === k) { const s = document.querySelector('.root .scroll'); if (s) s.scrollTo({ top: 0, behavior: 'smooth' }); } else tab.value = k; }}><span><Icon i={i} s={22} /></span>{n}</button>)}</nav></div>;
}
function Boot({ slow }) { return <div class="boot"><div style="text-align:center"><b>Lockin</b>{slow && <p style="font-size:14px;line-height:20px;letter-spacing:0;margin-top:12px">Getting your logs. Check your internet if this takes a while.</p>}</div></div>; }
function App() {
  const u = user.value, [slow, setSlow] = useState(false); rev.value;
  useEffect(() => { const t = setTimeout(() => setSlow(true), 7000); return () => clearTimeout(t); }, [u]);
  useEffect(() => { applyTheme(); }, [me().theme, me().accent]);
  const set = u && ready.value && !!(me().plan && me().plan.days);
  useEffect(() => { if (!set) return; const w = new URLSearchParams(location.search).get('go'); if (w) { history.replaceState({ d: 0 }, '', '/'); if (w === 'food') go('AddFood'); if (w === 'run') go('Track'); if (w === 'steps') go('Steps'); if (w === 'water') sheet('Water'); if (w === 'weigh') sheet('WeightSheet'); if (w === 'alarm') go('Remind'); if (w === 'workout') { if (live.value) go('Player'); else if (nextUp()) go('Preview', { d: nextUp() }); } } }, [set]);
  if (u === undefined) return <Boot slow={slow} />;
  if (!u) return <Stage><Auth.Welcome /></Stage>;
  if (!ready.value) return <Boot slow={slow} />;
  if (!(me().plan && me().plan.days)) return <Stage><SetupS.Setup /></Stage>;
  return <Stage><Tabs /></Stage>;
}
document.getElementById('app').textContent = '';
render(<App />, document.getElementById('app'));
start(); home();
if (native) { let end = 0, asked = false; live.subscribe((l) => { const x = (l && l.restEnd) || 0; if (l && !asked) { asked = true; call('askNotes').catch(() => {}); } if (x !== end) { end = x; call('rest', { at: x }).catch(() => {}); } }); }
if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('/sw.js').catch(() => {});
