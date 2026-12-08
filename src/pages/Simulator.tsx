// Flood Simulator: run a storm minute by minute on three model streets, scrub the timeline, inspect a hotspot,
// clear an inlet in the model (one-upgrade token) and follow the water. SIMULATION: synthetic scenario.
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import FloodMap, { LANDMARKS, MapLegend } from '../components/FloodMap';
import Icon from '../components/Icon';
import SimBadge from '../components/SimBadge';
import { ReadAloud } from '../components/Voice';
import { FLOOD_THRESHOLD_CM, REFERENCE, STREETS, type Scenario, type StreetId } from '../lib/engine';
import { RESOURCES } from '../lib/evidence';
import { useL } from '../lib/lang';
import { loadReports, SAMPLES, useReports } from '../lib/reports';
import { fmt, framesOf, getRuns, runs, UPGRADES, useRuns } from '../lib/runs';
const SimScene3D = lazy(() => import('../components/SimScene3D'));

const PRESETS = [
  { id: 'light', en: 'Light rain', hi: 'हल्की बारिश', rain: 10, minutes: 20 },
  { id: 'heavy', en: 'Heavy rain', hi: 'तेज़ बारिश', rain: 40, minutes: 15 },
  { id: 'judge', en: 'Judge demo', hi: 'जज डेमो', rain: 60, minutes: 10 },
];

export default function Simulator() {
  const L = useL(); const nav = useNavigate(); const [sp] = useSearchParams();
  const baseline = useRuns((s) => s.baseline); const alt = useRuns((s) => s.alt); const view = useRuns((s) => s.view);
  const minute = useRuns((s) => s.minute); const street = useRuns((s) => s.street);
  const run = view === 'alt' && alt ? alt : baseline; const frames = framesOf(run);
  const [rain, setRain] = useState(run?.scenario.rainMmHr ?? 60); const [mins, setMins] = useState(run?.scenario.minutes ?? 10);
  const [playing, setPlaying] = useState(false); const [showFlood, setShowFlood] = useState(true); const [showPins, setShowPins] = useState(true); const [is3d, setIs3d] = useState(() => innerWidth > 700);
  const timer = useRef<number>(); const reports = useReports();
  useEffect(() => { loadReports(); }, []);
  useEffect(() => { const f = sp.get('street') as StreetId | null; if (f && STREETS.some((s) => s.id === f)) runs.street(f);
    if (sp.get('demo') && !baseline) { start(REFERENCE.rainMmHr, REFERENCE.minutes); } }, []); // eslint-disable-line

  const m = Math.min(Math.max(minute, 1), frames.length || 1); const frame = frames[m - 1] || null;
  useEffect(() => { if (!playing) return; timer.current = window.setInterval(() => {
    const s = runs; const cur = Math.min(Math.max(getRuns().minute, 1), frames.length);
    if (cur >= frames.length) { setPlaying(false); return; } s.minute(cur + 1); }, 650); return () => clearInterval(timer.current); }, [playing, frames.length]);

  function start(r = rain, n = mins) {
    const sc: Scenario = { ...REFERENCE, rainMmHr: r, minutes: n }; runs.newBaseline(sc); setRain(r); setMins(n); setPlaying(true);
  }
  const sel = STREETS.find((s) => s.id === street)!; const sf = frame?.streets[street];
  const warnStreets = frame ? STREETS.filter((s) => frame.streets[s.id].depth >= FLOOD_THRESHOLD_CM) : [];
  const warning = warnStreets.length ? L(`Simulation · Water is collecting on ${warnStreets.map((s) => s.en).join(' and ')}.`, `सिमुलेशन · ${warnStreets.map((s) => s.hi).join(' और ')} पर पानी जमा हो रहा है।`) : '';
  const pins = useMemo(() => [...SAMPLES, ...reports].map((r) => { const lm = LANDMARKS.find((l) => l.id === r.landmark); return lm ? { id: r.id, x: lm.x, y: lm.y, label: `${r.sample ? 'Sample report' : 'Citizen report'} · Unverified`, sample: r.sample } : null; }).filter(Boolean) as any[], [reports]);
  const changed = baseline && (rain !== baseline.scenario.rainMmHr || mins !== baseline.scenario.minutes);

  return <div className="page"><div className="container wide">
    <div className="page-h row between"><div><span className="eyebrow">{L('Flood Simulator', 'बाढ़ सिम्युलेटर')}</span><h1 className="h-lg">{L('Run a storm. Watch the street.', 'बारिश चलाइए। सड़क देखिए।')}</h1></div><SimBadge en="Synthetic scenario · model streets" hi="काल्पनिक परिदृश्य · मॉडल सड़कें" /></div>
    <div className="sim">
      <section className="sim-map card" aria-label={L('Map', 'नक्शा')}>
        {!baseline ? <div className="sim-empty"><p className="lead">{L('No storm yet. Start with the judge demo: 60 mm/hr for 10 minutes.', 'अभी कोई बारिश नहीं। जज डेमो से शुरू करें: 10 मिनट तक 60 mm/घंटा।')}</p>
          <button className="btn lg" onClick={() => start(60, 10)}><Icon n="play" s={16} />{L('Run storm', 'बारिश चलाएँ')}</button></div> : null}
        {is3d && baseline ? <Suspense fallback={<div className="sim3 center-col"><span className="spin dark" />{L('Loading 3D streets…', '3D सड़कें लोड हो रही हैं…')}</div>}>
          <SimScene3D frame={showFlood ? frame : null} streets={run!.scenario.streets} selected={street} onSelect={(s) => runs.street(s)} raining={!!frame && (playing || m < frames.length)} labels={Object.fromEntries(STREETS.map((x) => [x.id, L(x.en, x.hi)])) as Record<StreetId, string>} /></Suspense>
          : <FloodMap frame={frame} selected={street} onSelect={(s) => runs.street(s)} pins={pins} showFlood={showFlood} showPins={showPins} onPin={() => nav('/report?tab=mine')} />}
        <div className="row between map-foot"><MapLegend /><span className="row tight">
          <label className="tog"><input type="checkbox" checked={is3d} onChange={(e) => setIs3d(e.target.checked)} />{L('3D view', '3D दृश्य')}</label>
          <label className="tog"><input type="checkbox" checked={showFlood} onChange={(e) => setShowFlood(e.target.checked)} />{L('Simulated flooding', 'सिमुलेटेड पानी')}</label>
          <label className="tog"><input type="checkbox" checked={showPins} onChange={(e) => setShowPins(e.target.checked)} />{L('Citizen reports', 'नागरिक रिपोर्ट')}</label></span></div>
        {frame && <div className="timeline-bar">
          <button className="btn sm" onClick={() => { if (m >= frames.length) runs.minute(1); setPlaying(!playing); }} aria-label={playing ? 'Pause' : 'Play'}><Icon n={playing ? 'stop' : 'play'} s={14} />{playing ? L('Pause', 'रोकें') : m >= frames.length ? L('Replay', 'दोबारा') : L('Play', 'चलाएँ')}</button>
          <input type="range" className="range" min={1} max={frames.length} value={m} onChange={(e) => { setPlaying(false); runs.minute(+e.target.value); }} aria-label={L('Model minute', 'मॉडल मिनट')} />
          <span className="tnum mono">{L('Minute', 'मिनट')} {m}/{frames.length}</span>
          <button className="btn sm ghost" onClick={() => { setPlaying(false); runs.minute(frames.length); }}>{L('Jump to end of rain', 'बारिश के अंत पर जाएँ')}</button>
        </div>}
        {warning && <div className="simwarn" role="status"><span>{warning}</span><ReadAloud text={warning} /></div>}
      </section>

      <aside className="sim-panel">
        <div className="card pad">
          <h3>{L('Storm settings', 'बारिश की सेटिंग')}</h3>
          <div className="chip-row tight">{PRESETS.map((p) => <button key={p.id} className={`chip ${rain === p.rain && mins === p.minutes ? 'on' : ''}`} onClick={() => { setRain(p.rain); setMins(p.minutes); }}>{L(p.en, p.hi)}</button>)}</div>
          <div className="grid2">
            <label className="field"><span>{L('Rain intensity (mm/hour)', 'बारिश (mm/घंटा)')}</span><input className="input" type="number" min={0} max={200} value={rain} onChange={(e) => setRain(Math.max(0, Math.min(200, +e.target.value || 0)))} /></label>
            <label className="field"><span>{L('Duration (minutes)', 'अवधि (मिनट)')}</span><input className="input" type="number" min={1} max={120} value={mins} onChange={(e) => setMins(Math.max(1, Math.min(120, Math.round(+e.target.value || 1))))} /></label>
          </div>
          <button className="btn lg full" onClick={() => start()}><Icon n="play" s={16} />{L('Run storm', 'बारिश चलाएँ')}</button>
          {changed && <p className="tiny warnnote">{L('Running replaces the saved baseline and clears its comparison.', 'चलाने पर सेव बेसलाइन और उसकी तुलना बदल जाएगी।')}</p>}
          {alt && <div className="seg full" role="radiogroup" aria-label={L('Which run', 'कौन सा रन')}>
            <button className={view === 'baseline' ? 'on' : ''} onClick={() => runs.view('baseline')}>{L('Baseline', 'बेसलाइन')}</button>
            <button className={view === 'alt' ? 'on' : ''} onClick={() => runs.view('alt')}>{L('After upgrade', 'सुधार के बाद')}</button></div>}
        </div>

        {frame && sf && <div className="card pad hotspot">
          <div className="row between"><h3>{L(sel.en, sel.hi)}</h3><span className="pill">{L('Model street', 'मॉडल सड़क')}</span></div>
          <div className="stats3">
            <div><b className="tnum">{sf.depth.toFixed(1)}<small> cm</small></b><span>{L('mean depth', 'औसत गहराई')}</span></div>
            <div><b className="tnum">{fmt(sf.runoff)}<small> L/min</small></b><span>{L('runoff in', 'आने वाला पानी')}</span></div>
            <div><b className="tnum">{fmt(sf.cap)}<small> L/min</small></b><span>{L('inlet can drain', 'इनलेट क्षमता')}</span></div>
          </div>
          <p className="explain">{sf.runoff > sf.cap
            ? L(`${sel.en} receives ${fmt(sf.runoff)} L/min of runoff. Its ${sel.blocked > 0 && run?.upgrade !== (street === 'school' ? 'clear_school' : 'clear_market') ? 'partly blocked ' : ''}inlet can drain ${fmt(sf.cap)} L/min. The rest collects on the street.`, `${sel.hi} पर ${fmt(sf.runoff)} लीटर/मिनट पानी आता है। इनलेट केवल ${fmt(sf.cap)} लीटर/मिनट निकाल सकता है। बाकी सड़क पर जमा होता है।`)
            : L(`${sel.en} receives ${fmt(sf.runoff)} L/min and its inlet can drain ${fmt(sf.cap)} L/min, so water does not build up here.`, `${sel.hi} पर ${fmt(sf.runoff)} लीटर/मिनट आता है और इनलेट ${fmt(sf.cap)} लीटर/मिनट निकाल सकता है, इसलिए पानी जमा नहीं होता।`)}</p>
          {(street === 'school' || street === 'market') && <button className="btn full soft" onClick={() => { runs.upgrade(street === 'school' ? 'clear_school' : 'clear_market'); runs.minute(frames.length); nav('/compare'); }}>
            <Icon n="check" s={15} />{L('Try clearing this inlet (in the model)', 'मॉडल में यह इनलेट साफ़ करके देखें')}</button>}
          <p className="tiny muted">{L('A planning test inside the model. Never open a manhole or clear a drain during a flood.', 'यह सिर्फ़ मॉडल में योजना का परीक्षण है। बाढ़ के दौरान कभी मैनहोल न खोलें, नाली साफ़ न करें।')}</p>
        </div>}

        {frame && <div className="card pad">
          <h3>{L(`At minute ${m}`, `मिनट ${m} पर`)}</h3>
          <dl className="kv">
            <dt>{L('Flooded model streets (≥ 2 cm)', 'डूबी मॉडल सड़कें (≥ 2 सेमी)')}</dt><dd className="tnum">{frame.flooded} / 3</dd>
            <dt>{L('Water still on the streets', 'सड़कों पर अभी पानी')}</dt><dd className="tnum">{fmt(frame.ponded)} L</dd>
            <dt>{L('Diverted for treatment (total)', 'ट्रीटमेंट की ओर (कुल)')}</dt><dd className="tnum">{fmt(frame.cumDiverted)} L</dd>
            <dt>{L('Mixed flow bypassing treatment (total)', 'बिना ट्रीटमेंट बहा मिश्रित पानी (कुल)')}</dt><dd className="tnum">{fmt(frame.cumBypass)} L</dd>
          </dl>
          <div className="row"><Link className="btn" to="/river"><Icon n="arrow" s={15} />{L('Follow the water', 'पानी का रास्ता देखें')}</Link><Link className="btn ghost" to="/compare">{L('Compare runs', 'नतीजों की तुलना करें')}</Link></div>
        </div>}
      </aside>
    </div>

    {frame && <section className="card pad"><h3>{L('All model streets', 'सभी मॉडल सड़कें')}</h3>
      <div className="tablewrap"><table className="cmp"><thead><tr><th>{L('Street', 'सड़क')}</th><th>{L('Depth', 'गहराई')}</th><th>{L('Runoff', 'पानी आया')}</th><th>{L('Inlet capacity', 'इनलेट क्षमता')}</th><th>{L('Ponded', 'जमा')}</th><th /></tr></thead>
        <tbody>{STREETS.map((s) => { const f = frame.streets[s.id]; return <tr key={s.id} className={s.id === street ? 'hl' : ''}><td>{L(s.en, s.hi)}</td><td className="tnum">{f.depth.toFixed(2)} cm</td><td className="tnum">{fmt(f.runoff)} L/min</td><td className="tnum">{fmt(f.cap)} L/min</td><td className="tnum">{fmt(f.ponded)} L</td>
          <td><button className="btn sm ghost" onClick={() => runs.street(s.id)}>{L('Inspect', 'देखें')}</button></td></tr>; })}</tbody></table></div>
    </section>}

    <details className="card pad methods"><summary>{L('How the model works (methods)', 'मॉडल कैसे काम करता है')}</summary>
      <pre className="formula">{`rain depth (mm/min) = intensity ÷ 60
runoff (L) = rain depth × street area (m²) × runoff coefficient   (1 mm on 1 m² = 1 L)
inlet capacity (L/min) = design capacity × (1 − blocked fraction)
drained = min(ponded + runoff, inlet capacity);  ponded = the rest
depth (cm) = ponded ÷ (10 × ponding footprint m²)
junction inflow = Σ drained + 100 L/min synthetic wastewater
diverted = min(inflow, diversion capacity);  bypass = inflow − diverted`}</pre>
      <p className="small muted">{L('Synthetic scenario. Streets, capacities and the 2 cm "flooded" threshold are invented teaching values, not survey data. No terrain hydraulics or river chemistry are modelled. Every frame balances: runoff + wastewater = water on streets + diverted + bypass.', 'काल्पनिक परिदृश्य। सड़कें, क्षमताएँ और 2 सेमी सीमा शिक्षण हेतु बनाए गए मान हैं।')}</p>
      <ul className="small">{UPGRADES.map((u) => <li key={u.id}>{L(u.en, u.hi)}: {L(u.what, u.whatHi)}</li>)}</ul>
    </details>
    <div className="card pad resources"><h3>{L('Official guidance', 'आधिकारिक जानकारी')}</h3><p className="small muted">{L('This prototype does not issue warnings. For real advisories open the official source.', 'यह प्रोटोटाइप असली चेतावनी जारी नहीं करता। असली सूचना के लिए आधिकारिक स्रोत देखें।')}</p>
      <div className="row">{RESOURCES.map((r) => <a key={r.url} className="btn ghost sm" href={r.url} target="_blank" rel="noreferrer"><Icon n="link" s={14} />{L(r.en, r.hi)}</a>)}</div></div>
  </div></div>;
}
