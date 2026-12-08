// 3D model city: flood hotspots from the engine (reference storm) + citizen reports coloured by status.
import { Suspense, lazy, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { GEO, LANDMARKS } from '../components/FloodMap';
import { REFERENCE, STREETS, simulate, applyUpgrade, FLOOD_THRESHOLD_CM, type Scenario } from '../lib/engine';
import { fmt } from '../lib/runs';
import { CATEGORIES, SAMPLES, useReports } from '../lib/reports';
import { useStatuses } from '../lib/roles';
import { useL } from '../lib/lang';
import { useStore } from '../lib/store';
import SimBadge from '../components/SimBadge';
const CityScene = lazy(() => import('../components/CityScene'));

const SC = { received: '#6B7280', assigned: '#2563EB', in_progress: '#F59E0B', resolved: '#16A34A' } as const;

export default function City() {
  const L = useL(); const lang = useStore((x) => x.lang); const mine = useReports(); const st = useStatuses();
  const [c, setC] = useState({ school: false, market: false, diversion: false, green: false });
  const scen = useMemo(() => { let x: Scenario = REFERENCE; if (c.school) x = applyUpgrade(x, 'clear_school'); if (c.market) x = applyUpgrade(x, 'clear_market'); if (c.diversion) x = applyUpgrade(x, 'diversion');
    if (c.green) x = { ...x, streets: x.streets.map((t) => ({ ...t, runoff: +(t.runoff * 0.8).toFixed(3) })) }; return x; }, [c]);
  const base = useMemo(() => simulate(REFERENCE)[REFERENCE.minutes - 1], []);
  const end = useMemo(() => simulate(scen)[scen.minutes - 1], [scen]);
  const streets = useMemo(() => STREETS.map((s) => ({ ...GEO[s.id], depth: end.streets[s.id].depth, name: s.en })), [end]);
  const bypass = end.cumBypass / Math.max(1, base.cumBypass + 4000);
  const CTRL: { k: keyof typeof c; en: string; hi: string; note: string; noteHi: string }[] = [
    { k: 'school', en: 'Clear School Lane drain', hi: 'स्कूल लेन नाली साफ़ करें', note: 'Inlet capacity 600 → 1,000 L/min', noteHi: 'इनलेट क्षमता 600 → 1,000 L/min' },
    { k: 'market', en: 'Clear Market Crossing drain', hi: 'मार्केट क्रॉसिंग नाली साफ़ करें', note: 'Removes the partial blockage', noteHi: 'आंशिक रुकावट हटाता है' },
    { k: 'diversion', en: 'Open more diversion to treatment', hi: 'ट्रीटमेंट तक ज़्यादा डायवर्ज़न', note: '1,900 → 2,300 L/min to the plant', noteHi: 'प्लांट तक 1,900 → 2,300 L/min' },
    { k: 'green', en: 'Add green buffer + retention pond', hi: 'हरित पट्टी + जल-संचय तालाब', note: 'Model assumption: 20% less runoff from each street', noteHi: 'मॉडल अनुमान: हर सड़क से 20% कम बहाव' },
  ];
  const pins = useMemo(() => {
    const out = STREETS.map((s) => { const d = end.streets[s.id].depth; const g = GEO[s.id];
      return { id: 'h-' + s.id, x: g.x + g.w * .3, y: g.y + g.h / 2, color: d >= FLOOD_THRESHOLD_CM ? '#DC2626' : d > 0.05 ? '#38BDF8' : '#22C55E', height: 4 + d, label: `${L(s.en, s.hi)} · ${d.toFixed(1)} cm` }; });
    const seen: Record<string, number> = {};
    [...mine, ...SAMPLES].forEach((r) => { const lm = LANDMARKS.find((l) => l.id === r.landmark); if (!lm) return; const n = (seen[lm.id] = (seen[lm.id] || 0) + 1) - 1;
      const s = st[r.id]?.status || 'received'; const c = CATEGORIES.find((x) => x.id === r.category);
      out.push({ id: r.id, x: lm.x + 40 + n * 30, y: lm.y - 10, color: SC[s], height: 6, label: `${c ? L(c.en, c.hi) : ''} · ${s === 'received' ? L('Received', 'प्राप्त') : s === 'assigned' ? L('Crew assigned', 'टीम सौंपी') + (st[r.id]?.date ? ' · ' + st[r.id]!.date : '') : s === 'in_progress' ? L('Work in progress', 'काम जारी') : L('Resolved', 'हल')}` }); });
    return out;
  }, [end, mine, st, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="page"><div className="container wide">
    <div className="page-h row between"><div><span className="eyebrow">{L('3D City View', '3D शहर दृश्य')}</span><h1 className="h-lg">{L('Control the water. Watch the city change.', 'पानी को नियंत्रित करें। शहर बदलते देखें।')}</h1><p className="lead">{L('Switch on fixes below. The same model storm (60 mm/hr, 10 min) reruns and the streets, pins and the brown untreated plume in the river update.', 'नीचे सुधार चालू करें। वही मॉडल बारिश (60 mm/घंटा, 10 मिनट) फिर चलती है और सड़कें, पिन और नदी में भूरा बिना-ट्रीटमेंट पानी बदलते हैं।')}</p></div>
      <SimBadge en="Illustrative model city · not real Jabalpur geometry" hi="काल्पनिक मॉडल शहर · असली जबलपुर नक्शा नहीं" /></div>
    <div className="city-ctl">{CTRL.map((x) => <button key={x.k} className={`token ${c[x.k] ? 'on' : ''}`} aria-pressed={c[x.k]} onClick={() => setC({ ...c, [x.k]: !c[x.k] })}>
      <b>{c[x.k] ? '✓ ' : ''}{L(x.en, x.hi)}</b><span className="tiny muted">{L(x.note, x.noteHi)}</span></button>)}</div>
    <div className="stats4 city-stats">{[
      [L('Flooded streets', 'बाढ़ वाली सड़कें'), `${end.flooded} / 3`, base.flooded],
      [L('Water on streets', 'सड़कों पर पानी'), `${fmt(end.ponded)} L`, `${fmt(base.ponded)} L`],
      [L('Sent to treatment', 'ट्रीटमेंट तक'), `${fmt(end.cumDiverted)} L`, `${fmt(base.cumDiverted)} L`],
      [L('Untreated to river', 'बिना ट्रीटमेंट नदी में'), `${fmt(end.cumBypass)} L`, `${fmt(base.cumBypass)} L`],
    ].map(([k, v, b]) => <div key={String(k)} className="card pad"><span className="muted small">{k}</span><b>{v}</b><span className="tiny muted">{L('Baseline', 'बेसलाइन')}: {b}</span></div>)}</div>
    <div className="card city-card"><Suspense fallback={<div className="city3d center-col"><span className="spin dark" />{L('Loading 3D city…', '3D शहर लोड हो रहा है…')}</div>}><CityScene streets={streets} pins={pins} bypass={end.cumBypass > 0 ? Math.min(1, bypass) : 0} green={c.green} /></Suspense></div>
    <div className="legend city-legend">
      <span><i style={{ background: '#DC2626' }} />{L('Model flood hotspot (≥ 2 cm)', 'मॉडल बाढ़ हॉटस्पॉट (≥ 2 cm)')}</span><span><i style={{ background: '#38BDF8' }} />{L('Shallow water', 'कम पानी')}</span><span><i style={{ background: '#22C55E' }} />{L('Dry street', 'सूखी सड़क')}</span>
      <span><i style={{ background: SC.received }} />{L('Report received', 'रिपोर्ट प्राप्त')}</span><span><i style={{ background: SC.assigned }} />{L('Crew assigned', 'टीम सौंपी')}</span><span><i style={{ background: SC.in_progress }} />{L('Work in progress', 'काम जारी')}</span><span><i style={{ background: SC.resolved }} />{L('Resolved', 'हल')}</span></div>
    <p className="small muted">{L('Drag to rotate, scroll or pinch to zoom. Flood depths come from the reference model storm (60 mm/hr, 10 min). Report pins come from reports on this device; their status is set on the demo ward dashboard.', 'घुमाने के लिए खींचें, ज़ूम के लिए स्क्रॉल या पिंच करें। गहराई संदर्भ मॉडल बारिश (60 mm/घंटा, 10 मिनट) से है। रिपोर्ट पिन इसी डिवाइस की रिपोर्ट हैं; स्थिति डेमो वार्ड डैशबोर्ड पर बदली जाती है।')}</p>
    <div className="row"><Link className="btn" to="/simulator?demo=1">{L('Run the storm', 'बारिश चलाएँ')}</Link><Link className="btn soft" to="/admin">{L('Ward dashboard', 'वार्ड डैशबोर्ड')}</Link><Link className="btn soft" to="/report">{L('Report a hazard', 'खतरे की सूचना दें')}</Link></div>
  </div></div>;
}
