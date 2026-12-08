// Storm Lab: turn up the rain on a model neighbourhood, see which streets flood, clear blocked drains,
// replay the same storm and compare. SIMULATION (see src/lib/sim.ts for the whole model).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon';
import Rain from '../components/Rain';
import SimBadge from '../components/SimBadge';
import { ReadAloud } from '../components/Voice';
import { fmtL, fmtLhi, useL } from '../lib/lang';
import { LANES, LEVELS, PRESETS, STREETS, sim, simulate, useSim, type Run } from '../lib/sim';
import { useStore } from '../lib/store';

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
// Houses between the streets (decoration): deterministic rows.
const HOUSES = [[124, 58], [248, 64], [388, 64], [514, 58]].flatMap(([y, h]) => Array.from({ length: 15 }, (_, i) => ({ x: 70 + i * 58 + ((i * 37 + y) % 11), y: y + 4, w: 40 + ((i * 13 + y) % 9), h: h - 14 })))
  .filter((b) => !LANES.some((l) => b.x + b.w > l.x - 4 && b.x < l.x + l.w + 4 && b.y + b.h > l.y && b.y < l.y + l.h));

export default function Storm() {
  const L = useL(); const lang = useStore((s) => s.lang); const [sp] = useSearchParams();
  const drains = useSim((s) => s.drains); const A = useSim((s) => s.a); const B = useSim((s) => s.b);
  const [rain, setRain] = useState(() => Number(sp.get('rain')) || 60); const [hours, setHours] = useState(2);
  const [tilt, setTilt] = useState(true); const [t, setT] = useState(1); const [playing, setPlaying] = useState(false); const raf = useRef(0);
  const shown: Run | null = B || A;
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const play = (replay: boolean) => {
    const r = replay && A ? simulate(A.rain, A.hours, drains) : simulate(rain, hours, drains);
    sim.record(r, replay); cancelAnimationFrame(raf.current); setPlaying(true); const t0 = performance.now();
    const step = (now: number) => { const k = Math.min(1, (now - t0) / 3600); setT(ease(k)); if (k < 1) raf.current = requestAnimationFrame(step); else setPlaying(false); };
    setT(0); raf.current = requestAnimationFrame(step);
  };
  useEffect(() => { if (sp.get('demo') && !A) { const id = setTimeout(() => play(false), 900); return () => clearTimeout(id); } }, []); // eslint-disable-line

  const depthOf = (id: string) => (shown ? (shown.streets.find((s) => s.id === id)?.depth || 0) * t : 0);
  const blocked = drains.filter((d) => d.blocked).length;
  const rainNow = playing ? (B || A)!.rain : shown ? Math.max(4, shown.rain * 0.25) : rain * 0.4;
  const ranked = useMemo(() => (shown ? [...shown.streets].sort((a, b) => b.depth - a.depth).filter((s) => s.depth >= 2) : []), [shown]);
  const nm = (id: string) => { const s = STREETS.find((x) => x.id === id)!; return L(s.en, s.hi); };
  const lit = (n: number) => (lang === 'hi' ? `${fmtLhi(n)} लीटर` : `${fmtL(n)} litres`);
  const summary = shown ? L(`${shown.rain} millimetres of rain an hour for ${shown.hours} hours. ${shown.flooded} streets flood knee-deep or worse, about ${shown.homes} homes are affected, and ${fmtL(shown.toNala)} litres rush into the nala.`,
    `${shown.hours} घंटे तक हर घंटे ${shown.rain} मिलीमीटर बारिश। ${shown.flooded} सड़कों पर घुटने या उससे ज़्यादा पानी, लगभग ${shown.homes} घर प्रभावित, और ${fmtLhi(shown.toNala)} लीटर पानी नाले में जाता है।`) : '';

  return <div className="page"><div className="container">
    <div className="page-h"><span className="eyebrow">{L('Storm Lab', 'स्टॉर्म लैब')}</span>
      <h1>{L('Turn up the rain. Watch the streets.', 'बारिश बढ़ाइए। सड़कें देखिए।')}</h1>
      <p className="lead">{L('Pick a storm, press Start, then tap the red drains to clear them and replay the same storm. The numbers change because the drains changed, nothing else.', 'बारिश चुनें, Start दबाएँ, फिर लाल नालियों पर टैप करके उन्हें साफ़ करें और वही बारिश दोबारा चलाएँ। फ़र्क सिर्फ़ नालियों से आता है।')}</p>
      <SimBadge /></div>

    <div className="lab">
      <div className={`board-wrap ${tilt ? 'tilt' : ''}`} data-noanim>
        <div className="board">
          <svg viewBox="0 0 1000 640" role="img" aria-label={L('Map of the model neighbourhood with flood depth on each street', 'मॉडल मोहल्ले का नक्शा, हर सड़क पर पानी की गहराई')}>
            <defs><pattern id="ripple" width="24" height="12" patternUnits="userSpaceOnUse"><path d="M0 6 q6 -5 12 0 t12 0" fill="none" stroke="rgba(255,255,255,.45)" strokeWidth="1.4" /></pattern></defs>
            <rect width="1000" height="640" rx="24" fill="#EEF3EC" />
            {HOUSES.map((h, i) => <g key={i}><rect x={h.x} y={h.y} width={h.w} height={h.h} rx="4" fill={i % 5 === 0 ? '#E9D8C4' : i % 3 ? '#F8F5EF' : '#DCE7F0'} stroke="#D6CFC3" />
              <rect x={h.x + 6} y={h.y + 6} width={h.w - 12} height="6" rx="2" fill="#C9B79F" opacity=".5" /></g>)}
            {LANES.map((l, i) => <rect key={i} {...l} fill="#D5DCE4" />)}
            <path d="M940 592 C 975 592 975 560 995 540" stroke="#0EA5E9" strokeWidth="18" fill="none" opacity=".35" />
            <text x="985" y="528" textAnchor="end" className="map-note">{L('to Khandari Nala →', 'खंदारी नाले की ओर →')}</text>
            {STREETS.map((s) => { const d = depthOf(s.id); const lv = Math.max(...[0, 1, 2, 3].filter((k) => d >= [0, 2, 12, 30][k])) as 0 | 1 | 2 | 3;
              return <g key={s.id}>
                <rect x={s.x} y={s.y} width={s.w} height={s.h} rx="10" fill="#C7D0DA" />
                <rect x={s.x} y={s.y} width={s.w} height={s.h} rx="10" fill={LEVELS[lv].color} opacity={lv ? Math.min(0.95, 0.45 + d / 60) : 0} />
                {lv > 0 && <rect x={s.x} y={s.y} width={s.w} height={s.h} rx="10" fill="url(#ripple)" className="ripple" />}
                <text x={s.x + 14} y={s.y + s.h / 2 + 5} className={`street-label ${lv >= 2 ? 'light' : ''}`}>{L(s.en, s.hi)}{d >= 2 ? ` · ${Math.round(d)} cm` : ''}</text>
                <text x={s.x + s.w - 12} y={s.y + s.h / 2 + 5} textAnchor="end" className={`street-elev ${lv >= 2 ? 'light' : ''}`}>{s.elev} m</text>
              </g>; })}
            {drains.map((d) => <g key={d.id} className={`drain ${d.blocked ? 'blocked' : 'clear'}`} role="button" tabIndex={0}
              aria-label={d.blocked ? L(`Blocked drain: ${d.why?.en}. Tap to clear`, `बंद नाली: ${d.why?.hi}। साफ़ करने के लिए टैप करें`) : L('Clear drain. Tap to block it again', 'साफ़ नाली। फिर से बंद करने के लिए टैप करें')}
              onClick={() => sim.toggle(d.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sim.toggle(d.id); } }}>
              {d.blocked && <circle cx={d.x} cy={d.y} r="22" className="pulse" />}
              <circle cx={d.x} cy={d.y} r="15" />
              <path d={d.blocked ? `M${d.x - 6} ${d.y - 6}l12 12M${d.x + 6} ${d.y - 6}l-12 12` : `M${d.x - 6} ${d.y}l4 5 8-10`} stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
              <title>{d.blocked ? L(`Blocked: ${d.why?.en}`, `बंद: ${d.why?.hi}`) : L('Drain is clear', 'नाली साफ़ है')}</title>
            </g>)}
          </svg>
          <Rain intensity={rainNow} color="rgba(30, 64, 110, .38)" />
        </div>
        <div className="board-tools">
          <button className="btn sm ghost" onClick={() => setTilt(!tilt)}>{tilt ? L('Flat map', 'सपाट नक्शा') : L('3D view', '3D दृश्य')}</button>
          <span className="legend">{LEVELS.map((l, i) => <span key={i}><i style={{ background: l.color }} />{L(l.en, l.hi)}</span>)}</span>
        </div>
      </div>

      <aside className="card pad-lg panel">
        <label className="lbl" htmlFor="rain">{L('Rain intensity', 'बारिश की तीव्रता')}: <b>{rain} mm/hr</b></label>
        <input id="rain" className="range" type="range" min={0} max={120} step={5} value={rain} onChange={(e) => setRain(+e.target.value)} />
        <div className="chip-row tight">{PRESETS.map((p) => <button key={p.rain} className={`chip ${rain === p.rain ? 'on' : ''}`} onClick={() => setRain(p.rain)}>{L(p.en, p.hi)}</button>)}</div>
        <div className="row between"><span className="lbl">{L('For how long', 'कितनी देर')}</span>
          <span className="seg">{[1, 2, 3].map((h) => <button key={h} className={hours === h ? 'on' : ''} onClick={() => setHours(h)}>{h} {L('hr', 'घंटा')}</button>)}</span></div>
        <button className="btn lg full" disabled={playing} onClick={() => play(false)}><Icon n="play" s={16} />{A ? L('Start a new storm', 'नई बारिश शुरू करें') : L('Start the storm', 'बारिश शुरू करें')}</button>
        <div className="drain-box">
          <p className="small"><b>{blocked}</b> {L('blocked drains', 'नालियाँ बंद')} · {L('tap the red circles on the map to clear them', 'नक्शे पर लाल गोलों पर टैप करें')}</p>
          <div className="row"><button className="btn sm soft" onClick={() => drains.forEach((d) => d.blocked && sim.toggle(d.id))} disabled={!blocked}><Icon n="check" s={14} />{L('Clear all', 'सब साफ़ करें')}</button>
            <button className="btn sm ghost" onClick={() => { sim.reset(); setT(1); }}>{L('Reset', 'रीसेट')}</button></div>
        </div>
        <button className="btn lg full replay" disabled={!A || playing} onClick={() => play(true)}><Icon n="arrow" s={16} />{L('Replay the same storm', 'वही बारिश दोबारा')}</button>
        {A && <p className="tiny muted">{L(`Replays storm A: ${A.rain} mm/hr for ${A.hours} hr, with today's drains.`, `बारिश A दोबारा: ${A.rain} mm/hr, ${A.hours} घंटे, आज की नालियों के साथ।`)}</p>}
      </aside>
    </div>

    {shown && !playing && <section className="results">
      {A && B ? <Compare A={A} B={B} /> : <div className="grid g4 metrics">
        <div className="card metric"><span>{L('Streets flooded', 'डूबी सड़कें')}</span><b>{shown.flooded}<small>/{STREETS.length}</small></b></div>
        <div className="card metric"><span>{L('Homes affected', 'प्रभावित घर')}</span><b>{shown.homes}</b></div>
        <div className="card metric"><span>{L('Deepest water', 'सबसे गहरा पानी')}</span><b>{Math.round(shown.maxDepth)}<small> cm</small></b></div>
        <div className="card metric"><span>{L('Sent to the nala', 'नाले में गया')}</span><b className="sm">{lit(shown.toNala)}</b></div>
      </div>}
      <div className="grid g2">
        <div className="card pad-lg"><h3>{L('Hotspots right now', 'अभी के हॉटस्पॉट')}</h3>
          {ranked.length ? <ol className="hotspots">{ranked.map((s, i) => <li key={s.id}><span className="rank">{i + 1}</span><span className="grow">{nm(s.id)}</span>
            <span className="lvl" style={{ background: LEVELS[s.level].color, color: s.level >= 2 ? '#fff' : '#0B2530' }}>{Math.round(s.depth)} cm · {L(LEVELS[s.level].en, LEVELS[s.level].hi)}</span></li>)}</ol>
            : <p className="muted">{L('No street is under water. The drains kept up with this storm.', 'कोई सड़क पानी में नहीं है। नालियों ने बारिश संभाल ली।')}</p>}
        </div>
        <div className="card pad-lg"><h3>{L('So where does the water go?', 'तो पानी जाता कहाँ है?')}</h3>
          <p className="muted">{L('Sadak se paani toh nikal gaya… par gaya kahaan? Every litre the drains took is now flowing toward the Narmada.', 'सड़क से पानी तो निकल गया… पर गया कहाँ? नालियों ने जो पानी लिया, वह अब नर्मदा की ओर बह रहा है।')}</p>
          <p className="big-num">{lit(shown.toNala)}</p>
          <div className="row"><Link className="btn" to="/river"><Icon n="arrow" s={16} />{L('Follow the water', 'पानी के पीछे चलें')}</Link><ReadAloud text={summary} /></div>
        </div>
      </div>
    </section>}
    <p className="tiny muted method">{L('How the model works: rain (mm/hr) × hours × catchment area × 0.8 runoff = litres. Drains take what they can (a blocked drain works at 15%), part of the rest flows downhill, and what is left ponds on the street. Streets, drains and capacities are made up for teaching, not measured.', 'मॉडल: बारिश (mm/घंटा) × घंटे × क्षेत्र × 0.8 = लीटर। नालियाँ जितना ले सकें लेती हैं (बंद नाली 15%), बाकी पानी ढलान से बहता है या सड़क पर रुकता है। सड़कें और नालियाँ समझाने के लिए काल्पनिक हैं।')}</p>
  </div></div>;
}

function Compare({ A, B }: { A: Run; B: Run }) {
  const L = useL(); const lang = useStore((s) => s.lang);
  const rows: [string, number, number, string, boolean][] = [
    [L('Streets flooded', 'डूबी सड़कें'), A.flooded, B.flooded, '', true],
    [L('Homes affected', 'प्रभावित घर'), A.homes, B.homes, '', true],
    [L('Deepest water', 'सबसे गहरा पानी'), Math.round(A.maxDepth), Math.round(B.maxDepth), ' cm', true],
    [L('Litres sent to the nala', 'नाले में गया पानी (लीटर)'), A.toNala, B.toNala, '', false],
  ];
  const saved = A.homes - B.homes; const cleared = A.blocked.filter((x) => !B.blocked.includes(x)).length;
  const fmt = (n: number, u: string) => (u ? n + u : n > 9999 ? (lang === 'hi' ? fmtLhi(n) : fmtL(n)) : String(n));
  return <div className="card pad-lg compare">
    <div className="row between"><h3>{L('Same storm, compared', 'वही बारिश, तुलना')}</h3><span className="pill">{A.rain} mm/hr · {A.hours} {L('hr', 'घंटा')}</span></div>
    <p className="lead">{saved > 0 ? L(`Clearing ${cleared} drain${cleared === 1 ? '' : 's'} kept about ${saved} more homes out of knee-deep water.`, `${cleared} नालियाँ साफ़ करने से लगभग ${saved} और घर घुटने भर पानी से बचे।`)
      : saved < 0 ? L('This replay was worse: more drains are blocked than in storm A.', 'इस बार हालत बुरी रही: बारिश A से ज़्यादा नालियाँ बंद हैं।')
      : L('No change in homes affected. Try clearing the red drains, then replay.', 'घरों में कोई बदलाव नहीं। लाल नालियाँ साफ़ करके दोबारा चलाएँ।')}</p>
    <table className="cmp"><thead><tr><th /><th>{L('Storm A', 'बारिश A')}<small>{A.blocked.length} {L('blocked', 'बंद')}</small></th><th>{L('Replay B', 'दोबारा B')}<small>{B.blocked.length} {L('blocked', 'बंद')}</small></th><th>{L('Change', 'बदलाव')}</th></tr></thead>
      <tbody>{rows.map(([k, a, b, u, lowerBetter]) => { const d = b - a; const good = lowerBetter ? d < 0 : d > 0;
        return <tr key={k}><td>{k}</td><td>{fmt(a, u)}</td><td>{fmt(b, u)}</td><td className={d === 0 ? '' : good ? 'up' : 'down'}>{d === 0 ? '–' : `${d > 0 ? '+' : '−'}${fmt(Math.abs(d), u)}`}</td></tr>; })}</tbody></table>
    <p className="tiny muted">{L('More litres to the nala means the drains moved more water off the streets. The next page asks where that water ends up.', 'नाले में ज़्यादा लीटर का मतलब नालियों ने सड़क से ज़्यादा पानी हटाया। अगला पेज बताता है वह पानी कहाँ जाता है।')}</p>
  </div>;
}
