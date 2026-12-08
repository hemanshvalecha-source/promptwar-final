// Follow the Water: the selected run and minute, traced from the street, through the inlet and an illustrative
// Khandari Nala route, to the treatment fork and the Narmada. Volumes come from the same engine frames.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import SimBadge from '../components/SimBadge';
import { STREETS, type Frame } from '../lib/engine';
import { EVIDENCE } from '../lib/evidence';
import { useL } from '../lib/lang';
import { reduced } from '../lib/motion';
import { fmt, framesOf, runs, UPGRADES, useRuns } from '../lib/runs';

const STAGES = [
  { en: 'Street', hi: 'सड़क' }, { en: 'Into the drain', hi: 'नाली में' }, { en: 'Khandari Nala', hi: 'खंदारी नाला' }, { en: 'Treatment fork', hi: 'ट्रीटमेंट मोड़' }, { en: 'Narmada', hi: 'नर्मदा' },
];

export default function River() {
  const L = useL(); const baseline = useRuns((s) => s.baseline); const alt = useRuns((s) => s.alt); const view = useRuns((s) => s.view);
  const minute = useRuns((s) => s.minute); const street = useRuns((s) => s.street);
  const run = view === 'alt' && alt ? alt : baseline; const frames = framesOf(run);
  const m = Math.min(Math.max(minute, 1), frames.length || 1); const f = frames[m - 1];
  const [stage, setStage] = useState(0); const [auto, setAuto] = useState(!reduced()); const [all, setAll] = useState(reduced()); const [ev, setEv] = useState(false);
  useEffect(() => { if (!auto || all || !f) return; if (stage >= STAGES.length - 1) { setAuto(false); return; } const t = setTimeout(() => setStage(stage + 1), 2600); return () => clearTimeout(t); }, [auto, stage, all, f]);

  if (!run || !f) return <div className="page"><div className="container narrow"><div className="card pad center-col">
    <span className="eyebrow">{L('Follow the Water', 'पानी का रास्ता देखें')}</span><h1>{L('Sadak se paani toh nikal gaya… par gaya kahaan?', 'सड़क से पानी तो निकल गया… पर गया कहाँ?')}</h1>
    <p className="lead">{L('Run a storm first, or start from the sample storm.', 'पहले बारिश चलाएँ, या नमूना बारिश से शुरू करें।')}</p>
    <button className="btn lg" onClick={() => { runs.sample(); runs.minute(10); }}><Icon n="play" s={16} />{L('Try a sample storm', 'नमूना बारिश आज़माएँ')}</button></div></div></div>;

  const s = STREETS.find((x) => x.id === street)!; const sf = f.streets[street]; const up = UPGRADES.find((u) => u.id === run.upgrade);
  const panel = (i: number) => <Stage key={i} i={i} f={f} sName={L(s.en, s.hi)} sf={sf} onEvidence={() => setEv(true)} />;
  return <div className="page"><div className="container wide">
    <div className="page-h row between"><div><span className="eyebrow">{L('Follow the Water', 'पानी का रास्ता देखें')}</span>
      <h1 className="h-lg">{L('Sadak se paani toh nikal gaya… par gaya kahaan?', 'सड़क से पानी तो निकल गया… पर गया कहाँ?')}</h1>
      <p className="lead">{L(`${run === alt ? 'After upgrade: ' + (up?.en || '') : 'Baseline'} · ${run.scenario.rainMmHr} mm/hr for ${run.scenario.minutes} min · minute ${m} · following ${s.en}`, `${run === alt ? 'सुधार के बाद' : 'बेसलाइन'} · ${run.scenario.rainMmHr} mm/घंटा, ${run.scenario.minutes} मिनट · मिनट ${m} · ${s.hi}`)}</p></div>
      <SimBadge en="Simulated volumes · illustrative route" hi="सिमुलेटेड मात्रा · उदाहरण मार्ग" /></div>

    <div className="row journey-ctl">
      <div className="stepper" role="tablist">{STAGES.map((x, i) => <button key={i} role="tab" aria-selected={stage === i && !all} className={stage === i && !all ? 'on' : i < stage && !all ? 'past' : ''} onClick={() => { setAll(false); setAuto(false); setStage(i); }}>{i + 1}. {L(x.en, x.hi)}</button>)}</div>
      <button className="btn sm" onClick={() => { setAll(false); setStage(0); setAuto(true); }}><Icon n="play" s={13} />{L('Play journey', 'सफ़र चलाएँ')}</button>
      <button className="btn sm ghost" onClick={() => { setAuto(false); setAll(!all); }}>{all ? L('Guided view', 'गाइडेड दृश्य') : L('Skip animation', 'एनीमेशन छोड़ें')}</button>
      <label className="tog">{L('Minute', 'मिनट')} <input type="range" min={1} max={frames.length} value={m} onChange={(e) => runs.minute(+e.target.value)} /> <b className="tnum">{m}</b></label>
      {alt && <span className="seg"><button className={view === 'baseline' ? 'on' : ''} onClick={() => runs.view('baseline')}>{L('Baseline', 'बेसलाइन')}</button><button className={view === 'alt' ? 'on' : ''} onClick={() => runs.view('alt')}>{L('After upgrade', 'सुधार के बाद')}</button></span>}
    </div>

    {all ? <div className="journey-all">{STAGES.map((_, i) => panel(i))}</div> : <div className="journey"><div key={stage} className="journey-cam">{panel(stage)}</div></div>}

    <section className="grid g4 metrics" aria-label={L('Totals so far', 'अब तक कुल')}>
      <div className="card metric"><span>{L('Water still on the streets', 'सड़कों पर पानी')}</span><b className="tnum sm">{fmt(f.ponded)} L</b></div>
      <div className="card metric"><span>{L('Mixed flow into the junction (this minute)', 'जंक्शन में मिश्रित पानी (इस मिनट)')}</span><b className="tnum sm">{fmt(f.inflow)} L/min</b></div>
      <div className="card metric"><span>{L('Diverted for treatment (total)', 'ट्रीटमेंट की ओर (कुल)')}</span><b className="tnum sm ok">{fmt(f.cumDiverted)} L</b></div>
      <div className="card metric"><span>{L('Mixed flow bypassing treatment (total)', 'बिना ट्रीटमेंट (कुल)')}</span><b className="tnum sm warn">{fmt(f.cumBypass)} L</b></div>
    </section>
    <p className="tiny muted method">{L('“Mixed flow” is rainwater plus wastewater. It is a modelled volume, not a pollutant load, a contamination percentage or a water-quality reading. Rain can dilute water even as larger flows carry more material.', '“मिश्रित पानी” = बारिश का पानी + गंदा पानी। यह मॉडल की मात्रा है, प्रदूषण माप नहीं।')}</p>
    <div className="row"><Link className="btn" to="/compare"><Icon n="arrow" s={15} />{L('Choose an improvement and replay', 'सुधार चुनें और दोबारा चलाएँ')}</Link><Link className="btn ghost" to="/simulator">{L('Back to the street', 'सड़क पर लौटें')}</Link><button className="btn ghost" onClick={() => setEv(true)}>{L('Sources', 'स्रोत')}</button></div>

    {ev && <div className="modal-bg" onClick={() => setEv(false)}><div className="modal wide" role="dialog" aria-modal="true" aria-label="Evidence" onClick={(e) => e.stopPropagation()}>
      <div className="row between"><span className="eyebrow">{L('Historical evidence · independent of the model', 'ऐतिहासिक प्रमाण · मॉडल से अलग')}</span><button className="btn sm ghost" onClick={() => setEv(false)} aria-label="Close"><Icon n="x" s={14} /></button></div>
      {EVIDENCE.map((e) => <article key={e.id} className="evi"><h4>{e.place}</h4><p><b>{L(e.finding, e.findingHi)}</b></p>
        <p className="small muted">{e.date} · {e.period}<br />{e.publisher}: <i>{e.title}</i></p><p className="tiny">{e.note} <a href={e.url} target="_blank" rel="noreferrer">{L('Open source', 'स्रोत खोलें')} ↗</a></p></article>)}
    </div></div>}
  </div></div>;
}

function Stage({ i, f, sName, sf, onEvidence }: { i: number; f: Frame; sName: string; sf: Frame['streets']['school']; onEvidence: () => void }) {
  const L = useL(); const lvl = Math.min(46, sf.depth * 4.5); const divW = Math.max(3, Math.min(40, f.diverted / 60)); const byW = f.bypass > 0 ? Math.max(3, Math.min(40, f.bypass / 60)) : 2;
  if (i === 0) return <figure className="stagecard"><svg viewBox="0 0 600 300" role="img" aria-label={L(`${sName} cross-section, water ${sf.depth.toFixed(1)} cm`, `${sName} का कटाव, पानी ${sf.depth.toFixed(1)} सेमी`)}>
    <rect width="600" height="300" fill="#E9F1F0" /><g className="rainlines">{Array.from({ length: 26 }, (_, k) => <line key={k} x1={k * 24} y1={-20} x2={k * 24 - 10} y2={20} />)}</g>
    <path d="M0 170 Q 300 140 600 170 L600 300 L0 300Z" fill="#8F8A80" /><path d="M200 168 Q300 196 400 168" fill="#77726A" />
    <path d={`M${300 - 60 - lvl * 2} ${176 - lvl} L${300 + 60 + lvl * 2} ${176 - lvl} Q300 ${200} ${300 - 60 - lvl * 2} ${176 - lvl}Z`} fill="#3B82F6" opacity={sf.depth > 0.05 ? 0.75 : 0} className="pond" />
    <text x="20" y="40" className="svgt">{sName}</text><text x="20" y="64" className="svgs">{L(`Ponded ${sf.depth.toFixed(1)} cm · ${fmt(sf.ponded)} L`, `जमा ${sf.depth.toFixed(1)} सेमी · ${fmt(sf.ponded)} L`)}</text>
    <text x="20" y="86" className="svgs">{L(`Runoff ${fmt(sf.runoff)} L/min → inlet takes ${fmt(sf.drained)} L/min`, `पानी ${fmt(sf.runoff)} L/min → इनलेट ${fmt(sf.drained)} L/min`)}</text>
  </svg><figcaption>{L('1 · Rain lands on the street. What the inlet cannot take, ponds in the low spot.', '1 · बारिश सड़क पर गिरती है। जो इनलेट नहीं ले पाता, वह नीचे जमा होता है।')}</figcaption></figure>;
  if (i === 1) return <figure className="stagecard"><svg viewBox="0 0 600 300" role="img" aria-label={L('Drain cutaway', 'नाली का कटाव')}>
    <rect width="600" height="300" fill="#EFE8D8" /><rect x="0" y="90" width="600" height="30" fill="#8F8A80" />
    <rect x="270" y="84" width="60" height="10" fill="#444" />{[0, 1, 2, 3, 4].map((k) => <rect key={k} x={274 + k * 11} y="86" width="6" height="6" fill="#999" />)}
    <rect x="280" y="120" width="40" height="90" fill="#6B6458" /><rect x="280" y="200" width="320" height="40" fill="#6B6458" />
    <path d="M300 130 L300 220 L590 220" className="flowline" style={{ strokeWidth: Math.max(3, Math.min(18, sf.drained / 60)) }} />
    <text x="20" y="40" className="svgt">{L('Through the grate into the pipe', 'जाली से पाइप में')}</text><text x="20" y="64" className="svgs">{fmt(sf.drained)} L/min {L('from', 'से')} {sName}</text>
  </svg><figcaption>{L('2 · The inlet drains into the storm pipe. Its capacity sets how fast the street can empty.', '2 · इनलेट पानी को पाइप में ले जाता है। इसकी क्षमता तय करती है सड़क कितनी जल्दी खाली होगी।')}</figcaption></figure>;
  if (i === 2) return <figure className="stagecard"><svg viewBox="0 0 600 300" role="img" aria-label={L('Illustrative Khandari Nala route', 'खंदारी नाले का उदाहरण मार्ग')}>
    <rect width="600" height="300" fill="#EFE8D8" />{[[40, 40], [140, 70], [60, 150], [200, 30], [330, 60], [420, 120]].map(([x, y], k) => <rect key={k} x={x} y={y} width="70" height="45" rx="6" fill="#E2D8C3" />)}
    <path d="M60 110 C 180 120, 220 200, 330 190 S 470 230, 560 270" className="flowline nala" />
    <text x="330" y="175" className="svgt">Khandari Nala</text><text x="330" y="160" className="svgs">{L('Illustrative route · not surveyed', 'उदाहरण मार्ग · सर्वे नहीं')}</text>
    <text x="20" y="280" className="svgs">{L(`Into the nala: ${fmt(f.inflow)} L/min (streets + 100 L/min wastewater)`, `नाले में: ${fmt(f.inflow)} L/min (सड़कें + 100 L/min गंदा पानी)`)}</text>
  </svg><figcaption>{L('3 · Street drains join a city nala. Here rainwater mixes with wastewater.', '3 · नालियाँ शहर के नाले में मिलती हैं। यहाँ बारिश का पानी गंदे पानी से मिलता है।')}</figcaption></figure>;
  if (i === 3) return <figure className="stagecard"><svg viewBox="0 0 600 300" role="img" aria-label={L(`Junction: ${fmt(f.diverted)} L/min to treatment, ${fmt(f.bypass)} L/min bypass`, `जंक्शन: ${fmt(f.diverted)} ट्रीटमेंट, ${fmt(f.bypass)} बायपास`)}>
    <rect width="600" height="300" fill="#EEF3F1" /><path d="M20 150 L260 150" className="flowline" style={{ strokeWidth: Math.max(4, Math.min(44, f.inflow / 60)) }} />
    <path d="M260 150 C 330 150, 340 70, 580 70" className="flowline ok" style={{ strokeWidth: divW }} />
    <path d="M260 150 C 330 150, 340 230, 580 230" className={`flowline warn ${f.bypass > 0 ? '' : 'stopped'}`} style={{ strokeWidth: byW }} strokeDasharray={f.bypass > 0 ? undefined : '4 8'} />
    <circle cx="260" cy="150" r="14" fill="#0B1F2A" /><text x="420" y="52" className="svgs">✓ {L('To treatment', 'ट्रीटमेंट की ओर')}: {fmt(f.diverted)} L/min</text>
    <text x="420" y="262" className="svgs">⚠ {L('Bypass to river', 'नदी में बायपास')}: {fmt(f.bypass)} L/min</text><text x="20" y="120" className="svgs">{fmt(f.inflow)} L/min</text>
  </svg><figcaption>{f.bypass > 0 ? L('4 · The diversion is full. The extra mixed flow bypasses treatment toward the river.', '4 · डायवर्ज़न भर गया है। अतिरिक्त पानी बिना ट्रीटमेंट नदी की ओर जाता है।') : L('4 · Everything fits in the diversion this minute. Bypass is zero.', '4 · इस मिनट सारा पानी डायवर्ज़न में समा गया। बायपास शून्य।')}</figcaption></figure>;
  return <figure className="stagecard"><svg viewBox="0 0 600 300" role="img" aria-label={L('River overview', 'नदी का दृश्य')}>
    <rect width="600" height="300" fill="#E8EFE6" /><path d="M0 190 C 150 160, 300 230, 450 190 S 600 170, 600 180 L600 260 C 450 280, 300 230, 150 260 S 0 250, 0 250Z" fill="#6E9C94" />
    <path d="M300 20 C 300 90, 280 140, 290 200" className={`flowline warn ${f.bypass > 0 ? '' : 'stopped'}`} style={{ strokeWidth: byW }} />
    <text x="310" y="60" className="svgs">{L('Bypass', 'बायपास')} {fmt(f.bypass)} L/min</text>
    <g className="evpin" role="button" tabIndex={0} onClick={onEvidence} onKeyDown={(e) => { if (e.key === 'Enter') onEvidence(); }} aria-label={L('Gwarighat historical sample, open source card', 'ग्वारीघाट ऐतिहासिक नमूना')}>
      <circle cx="470" cy="215" r="14" /><text x="470" y="220" textAnchor="middle">i</text><text x="470" y="250" textAnchor="middle" className="svgs">{L('Gwarighat · historical sample', 'ग्वारीघाट · ऐतिहासिक नमूना')}</text></g>
    <text x="20" y="40" className="svgt">{L('Narmada (schematic)', 'नर्मदा (योजनाबद्ध)')}</text>
  </svg><figcaption>{L('5 · The river receives what bypasses treatment. Tap the Gwarighat marker for dated, sourced measurements. The river colour never changes with the sliders.', '5 · बायपास पानी नदी में पहुँचता है। तारीख़ और स्रोत वाले माप के लिए ग्वारीघाट मार्कर दबाएँ।')}</figcaption></figure>;
}
