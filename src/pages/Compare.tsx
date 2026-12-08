// Compare Runs: one storm, one upgrade. The alternative always branches from the baseline with the same rain.
import { Link } from 'react-router-dom';
import FloodMap, { MapLegend } from '../components/FloodMap';
import Icon from '../components/Icon';
import SimBadge from '../components/SimBadge';
import { ReadAloud } from '../components/Voice';
import { FLOOD_THRESHOLD_CM, STREETS, type Frame } from '../lib/engine';
import { EVIDENCE } from '../lib/evidence';
import { useL } from '../lib/lang';
import { fmt, framesOf, runs, UPGRADES, useRuns } from '../lib/runs';

export default function Compare() {
  const L = useL(); const baseline = useRuns((s) => s.baseline); const alt = useRuns((s) => s.alt); const minute = useRuns((s) => s.minute); const view = useRuns((s) => s.view);
  if (!baseline) return <div className="page"><div className="container narrow"><div className="card pad center-col"><span className="eyebrow">{L('Compare Runs', 'नतीजों की तुलना करें')}</span>
    <h1>{L('Nothing to compare yet', 'अभी तुलना के लिए कुछ नहीं')}</h1><p className="lead">{L('Create the sample storm, then spend your one upgrade token.', 'नमूना बारिश बनाइए, फिर अपना एक सुधार टोकन लगाइए।')}</p>
    <button className="btn lg" onClick={() => { runs.sample(); runs.minute(10); }}><Icon n="play" s={16} />{L('Try a sample storm', 'नमूना बारिश आज़माएँ')}</button></div></div></div>;
  const fb = framesOf(baseline), fa = framesOf(alt); const end = fb.length; const m = Math.min(Math.max(minute, 1), end);
  const B = fb[m - 1], A = alt ? fa[m - 1] : null; const up = UPGRADES.find((u) => u.id === alt?.upgrade);
  const peak = (fs: Frame[], upto: number) => Math.max(...fs.slice(0, upto).flatMap((f) => Object.values(f.streets).map((s) => s.depth)));
  const rows = A ? [
    { k: L('Flooded model streets (≥ 2 cm)', 'डूबी मॉडल सड़कें (≥ 2 सेमी)'), b: B.flooded, a: A.flooded, u: '', d: 0 },
    { k: L('Peak street depth (so far)', 'अधिकतम गहराई (अब तक)'), b: peak(fb, m), a: peak(fa, m), u: ' cm', d: 1 },
    { k: L('Water still on the streets', 'सड़कों पर पानी'), b: B.ponded, a: A.ponded, u: ' L', d: 0 },
    { k: L('Diverted for treatment (total)', 'ट्रीटमेंट की ओर (कुल)'), b: B.cumDiverted, a: A.cumDiverted, u: ' L', d: 0 },
    { k: L('Mixed flow bypassing treatment (total)', 'बिना ट्रीटमेंट मिश्रित पानी (कुल)'), b: B.cumBypass, a: A.cumBypass, u: ' L', d: 0 },
  ] : [];
  const story = A ? explain(L, m, B, A, up?.en || '', up?.hi || '') : '';

  return <div className="page"><div className="container wide">
    <div className="page-h row between"><div><span className="eyebrow">{L('Compare Runs', 'नतीजों की तुलना करें')}</span><h1 className="h-lg">{L('One storm. One upgrade.', 'एक बारिश। एक सुधार।')}</h1>
      <p className="lead">{L(`Same rain for both: ${baseline.scenario.rainMmHr} mm/hr for ${baseline.scenario.minutes} min. You have one token. Choosing again replaces your choice.`, `दोनों में वही बारिश: ${baseline.scenario.rainMmHr} mm/घंटा, ${baseline.scenario.minutes} मिनट। आपके पास एक टोकन है।`)}</p></div><SimBadge en="Synthetic scenario" hi="काल्पनिक परिदृश्य" /></div>

    <div className="grid g3 tokens noprint">{UPGRADES.map((u) => <button key={u.id} className={`card pad token ${alt?.upgrade === u.id ? 'on' : ''}`} onClick={() => { runs.upgrade(u.id); }}>
      <span className="eyebrow">{alt?.upgrade === u.id ? L('Token spent here', 'टोकन यहाँ लगा') : L('Spend token', 'टोकन लगाएँ')}</span><b>{L(u.en, u.hi)}</b><span className="small muted">{L(u.what, u.whatHi)}</span></button>)}</div>

    <div className="row journey-ctl noprint"><label className="tog">{L('Minute', 'मिनट')} <input type="range" min={1} max={end} value={m} onChange={(e) => runs.minute(+e.target.value)} /> <b className="tnum">{m}/{end}</b></label>
      <button className="btn sm ghost" onClick={() => runs.minute(end)}>{L('End of rainfall', 'बारिश का अंत')}</button>
      {alt && <span className="seg mobile-only"><button className={view === 'baseline' ? 'on' : ''} onClick={() => runs.view('baseline')}>{L('Baseline', 'बेसलाइन')}</button><button className={view === 'alt' ? 'on' : ''} onClick={() => runs.view('alt')}>{L('After', 'बाद में')}</button></span>}</div>

    <div className={`twin ${view === 'alt' ? 'show-alt' : 'show-base'}`}>
      <div className="card pad twin-b"><h3>{L('Baseline', 'बेसलाइन')}</h3><FloodMap frame={B} compact showPins={false} /></div>
      <div className="card pad twin-a"><h3>{alt ? L(`After: ${up?.en}`, `बाद में: ${up?.hi}`) : L('After: choose an upgrade', 'बाद में: सुधार चुनें')}</h3>{A ? <FloodMap frame={A} compact showPins={false} /> : <p className="muted">{L('Spend your token above to replay the same storm.', 'ऊपर टोकन लगाकर वही बारिश दोबारा चलाएँ।')}</p>}</div>
    </div>
    <MapLegend pins={false} />

    {A && <section className="card pad compare">
      <div className="row between"><h3>{L(`At minute ${m}${m === end ? ' (end of rainfall)' : ''}`, `मिनट ${m} पर${m === end ? ' (बारिश का अंत)' : ''}`)}</h3><ReadAloud text={story} /></div>
      <p className="lead story">{story}</p>
      <table className="cmp"><thead><tr><th /><th>{L('Baseline', 'बेसलाइन')}</th><th>{L('After', 'बाद में')}</th><th>{L('Change', 'बदलाव')}</th></tr></thead>
        <tbody>{rows.map((r) => { const dl = r.a - r.b; const z = Math.abs(dl) < 1e-9;
          return <tr key={r.k}><td>{r.k}</td><td className="tnum">{fmt(r.b, r.d)}{r.u}</td><td className="tnum">{fmt(r.a, r.d)}{r.u}</td><td className={`tnum ${z ? '' : dl < 0 ? 'up' : 'down'}`}>{z ? L('no change', 'कोई बदलाव नहीं') : `${dl > 0 ? '+' : '−'}${fmt(Math.abs(dl), r.d)}${r.u}`}</td></tr>; })}</tbody></table>
      <p className="tiny muted">{L(`Totals are accumulated from minute 1 to minute ${m}. "Flooded" means mean depth ≥ ${FLOOD_THRESHOLD_CM} cm, an illustrative display threshold. Green = lower than baseline, red = higher; lower is not automatically better for every outcome.`, `कुल मिनट 1 से ${m} तक। "डूबी" = औसत गहराई ≥ ${FLOOD_THRESHOLD_CM} सेमी।`)}</p>
      <div className="row noprint"><button className="btn" onClick={() => print()}><Icon n="download" s={15} />{L('Print comparison / Save as PDF', 'तुलना प्रिंट करें / PDF')}</button><Link className="btn ghost" to="/river">{L('Follow the water', 'पानी का रास्ता देखें')}</Link></div>
      <div className="print-only small"><p>Monsoon Shield · Synthetic scenario (model streets, invented values) · {STREETS.map((s) => s.en).join(', ')} · Rain {baseline.scenario.rainMmHr} mm/hr for {baseline.scenario.minutes} min · Intervention: {up?.en} · Units: litres (L), centimetres (cm).</p>
        <p>Sources: {EVIDENCE.map((e) => `${e.publisher} (${e.date}) ${e.url}`).join(' · ')}</p></div>
    </section>}
  </div></div>;
}

function explain(L: (e: string, h: string) => string, m: number, B: Frame, A: Frame, en: string, hi: string) {
  const dp = B.ponded - A.ponded, db = A.cumBypass - B.cumBypass, dd = A.cumDiverted - B.cumDiverted;
  const parts: string[] = [], partsHi: string[] = [];
  if (Math.abs(dp) < 1e-9) { parts.push(`${en} did not change the water left on the streets`); partsHi.push(`${hi} से सड़कों का पानी नहीं बदला`); }
  else if (dp > 0) { parts.push(`${en} left ${fmt(dp)} fewer litres on the streets at minute ${m}`); partsHi.push(`${hi} से मिनट ${m} पर सड़कों पर ${fmt(dp)} लीटर कम पानी रहा`); }
  else { parts.push(`${en} left ${fmt(-dp)} more litres on the streets at minute ${m}`); partsHi.push(`${hi} से सड़कों पर ${fmt(-dp)} लीटर ज़्यादा पानी रहा`); }
  if (Math.abs(db) < 1e-9) { parts.push(B.cumBypass === 0 ? 'nothing bypassed treatment in either run' : 'bypass to the river did not change'); partsHi.push(B.cumBypass === 0 ? 'किसी भी रन में पानी बिना ट्रीटमेंट नहीं गया' : 'नदी में बायपास नहीं बदला'); }
  else if (db > 0) { parts.push(`${Math.abs(dd) < 1e-9 ? 'the downstream diversion was already full, so ' : ''}another ${fmt(db)} litres of mixed flow bypassed treatment by that time`); partsHi.push(`${Math.abs(dd) < 1e-9 ? 'आगे का डायवर्ज़न पहले से भरा था, इसलिए ' : ''}${fmt(db)} लीटर और मिश्रित पानी बिना ट्रीटमेंट गया`); }
  else { parts.push(`${fmt(-db)} fewer litres of mixed flow bypassed treatment${A.cumBypass === 0 ? ', none at all' : ''}`); partsHi.push(`${fmt(-db)} लीटर कम मिश्रित पानी बिना ट्रीटमेंट गया`); }
  const flood = A.flooded === B.flooded ? '' : ` Flooded model streets went from ${B.flooded} to ${A.flooded}.`;
  const floodHi = A.flooded === B.flooded ? '' : ` डूबी मॉडल सड़कें ${B.flooded} से ${A.flooded} हुईं।`;
  return L(parts.join('. ').replace(/^./, (c) => c.toUpperCase()) + '.' + flood, partsHi.join('। ') + '।' + floodHi);
}
