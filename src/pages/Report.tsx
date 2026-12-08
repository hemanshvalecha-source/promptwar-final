// Report a Hazard: a citizen files an observation in under a minute. Saved on this device (IndexedDB),
// citizen-reported and unverified. Nothing is sent to the municipal corporation.
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { STATUS_LIST, TEAM_FOR, useStatuses } from '../lib/roles';
import JabalpurMap from '../components/JabalpurMap';
import FloodMap, { LANDMARKS, MapLegend } from '../components/FloodMap';
import Icon from '../components/Icon';
import { MicButton } from '../components/Voice';
import { aiSuggest, keywordSuggest, MODEL_ID, type Suggestion } from '../lib/classify';
import { useL } from '../lib/lang';
import { CATEGORIES, deleteReport, loadReports, makeThumb, newId, SAMPLES, saveReport, shortRef, storageMode, useReports, type Category, type Report as Rep } from '../lib/reports';
import { toast, useStore } from '../lib/store';

interface Draft { category: Category | null; landmark: string; geo?: [number, number]; text: string; thumb?: string; attempt: string; suggestion: Rep['suggestion'] }
const DKEY = 'ms-report-draft';
const blank = (): Draft => ({ category: null, landmark: '', text: '', attempt: newId(), suggestion: { by: 'none' } });

export default function ReportPage() {
  const L = useL(); const lang = useStore((s) => s.lang); const [sp, setSp] = useSearchParams(); const nav = useNavigate();
  const tab = sp.get('tab') === 'mine' ? 'mine' : 'new'; const reports = useReports();
  const [d, setD] = useState<Draft>(() => { try { return { ...blank(), ...JSON.parse(sessionStorage.getItem(DKEY) || '{}') }; } catch { return blank(); } });
  const [sug, setSug] = useState<Suggestion | null>(null); const [ai, setAi] = useState<'idle' | 'loading' | 'error'>('idle'); const [prog, setProg] = useState('');
  const [busy, setBusy] = useState(false); const [done, setDone] = useState<Rep | null>(null); const [photoErr, setPhotoErr] = useState('');
  const [active, setActive] = useState<string | null>(sp.get('pin')); const reqId = useRef(0);
  useEffect(() => { loadReports(); }, []);
  useEffect(() => { try { sessionStorage.setItem(DKEY, JSON.stringify(d)); } catch { /* photo too big for session: keep in memory */ } }, [d]);
  const set = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));
  const lm = LANDMARKS.find((l) => l.id === d.landmark);
  const cat = (id?: Category | null) => CATEGORIES.find((c) => c.id === id);

  const suggest = async () => {
    if (d.text.trim().split(/\s+/).length < 3) { toast(L('Write a few more words so a suggestion is possible.', 'सुझाव के लिए कुछ और शब्द लिखें।')); return; }
    const my = ++reqId.current; const text = d.text; setAi('loading'); setProg(L('Loading on-device model (first time downloads it)…', 'डिवाइस पर मॉडल लोड हो रहा है (पहली बार डाउनलोड होगा)…'));
    try { const s = await aiSuggest(text, (p, msg) => setProg(p != null ? `${L('Downloading model', 'मॉडल डाउनलोड')} ${p}% ${msg ? '· ' + msg.split('/').pop() : ''}` : msg));
      if (my !== reqId.current || text !== d.text) return; setSug(s); setAi('idle'); }
    catch { if (my !== reqId.current) return; setAi('error'); const k = keywordSuggest(text); setSug(k); if (!k) toast(L('No suggestion. Please choose the category yourself.', 'सुझाव नहीं मिला। कृपया श्रेणी स्वयं चुनें।')); }
  };
  const acceptSug = (c: Category) => { set({ category: c, suggestion: { by: sug?.by || 'none', category: sug?.top, score: sug?.scores?.[sug.top] } }); setSug(null); };
  const onPhoto = async (f?: File) => { setPhotoErr(''); if (!f) return; try { set({ thumb: await makeThumb(f) }); } catch (e: any) {
    setPhotoErr(e.message === 'size' ? L('Photo is over 5 MB. Choose a smaller one.', 'फ़ोटो 5 MB से बड़ी है।') : e.message === 'type' ? L('Please choose a JPG, PNG or WebP image.', 'कृपया JPG, PNG या WebP चुनें।') : L('This photo could not be read. Try another.', 'यह फ़ोटो पढ़ी नहीं जा सकी।')); } };
  const submit = async () => {
    if (!d.category || !(d.landmark || d.geo) || busy) return; setBusy(true);
    const r = await saveReport({ id: d.attempt, ref: shortRef(d.attempt), at: Date.now(), category: d.category, landmark: d.landmark, geo: d.geo, text: d.text.trim(), suggestion: d.suggestion, thumb: d.thumb, status: 'citizen_unverified', storage: storageMode() });
    setBusy(false); setDone(r); setD(blank()); setSug(null); sessionStorage.removeItem(DKEY);
  };
  const place = (r: Rep) => { const l = LANDMARKS.find((x) => x.id === r.landmark); return [l ? L(l.en, l.hi) : '', r.geo ? `${L('Map pin', 'नक्शा पिन')} ${r.geo[0]}, ${r.geo[1]}` : ''].filter(Boolean).join(' · '); };
  const geoPins = reports.filter((r) => r.geo).map((r) => ({ id: r.id, lat: r.geo![0], lng: r.geo![1], label: `${r.ref} · ${cat(r.category)?.en} · Unverified`, color: '#2563EB' }));
  const pins = [...SAMPLES, ...reports].map((r) => { const l = LANDMARKS.find((x) => x.id === r.landmark); return l ? { id: r.id, x: l.x + (r.sample ? 14 : 0), y: l.y, label: `${r.sample ? 'Sample report' : r.ref} · ${cat(r.category)?.en} · Unverified`, sample: r.sample, active: active === r.id } : null; }).filter(Boolean) as any[];
  const timeOf = (t: number) => new Date(t).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });

  return <div className="page"><div className="container wide">
    <div className="page-h"><span className="eyebrow">{L('Report a Hazard', 'खतरे की सूचना दें')}</span><h1 className="h-lg">{L('Seen water, a blocked drain or an open manhole?', 'पानी भरा, नाली बंद या मैनहोल खुला देखा?')}</h1>
      <p className="lead">{L('Tell us from somewhere dry. No name or phone number needed. It takes under a minute.', 'किसी सूखी जगह से बताइए। नाम या फ़ोन नंबर की ज़रूरत नहीं। एक मिनट से कम लगेगा।')}</p></div>
    <div className="tabs" role="tablist"><button role="tab" aria-selected={tab === 'new'} className={tab === 'new' ? 'on' : ''} onClick={() => setSp({})}>{L('New report', 'नई रिपोर्ट')}</button>
      <button role="tab" aria-selected={tab === 'mine'} className={tab === 'mine' ? 'on' : ''} onClick={() => setSp({ tab: 'mine' })}>{L('My reports', 'मेरी रिपोर्टें')} ({reports.length})</button></div>

    <div className="rep">
      <div>
        {tab === 'new' && !done && <form className="card pad stack" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <fieldset><legend className="lbl">1. {L('What happened?', 'क्या हुआ?')}</legend>
            <div className="cat-grid">{CATEGORIES.map((c) => <button type="button" key={c.id} className={`cat ${d.category === c.id ? 'on' : ''}`} aria-pressed={d.category === c.id} onClick={() => set({ category: c.id, suggestion: d.suggestion.by !== 'none' ? d.suggestion : { by: 'none' } })}>
              <b>{L(c.en, c.hi)}</b><small>{c.desc}</small></button>)}</div></fieldset>
          <fieldset><legend className="lbl">2. {L('Where?', 'कहाँ?')}</legend>
            <select className="input" value={d.landmark} onChange={(e) => set({ landmark: e.target.value })} aria-label={L('Choose a landmark', 'जगह चुनें')}>
              <option value="">{L('Choose a nearby landmark…', 'पास की जगह चुनें…')}</option>{LANDMARKS.map((l) => <option key={l.id} value={l.id}>{L(l.en, l.hi)}</option>)}</select>
            <p className="tiny muted">{L('Or tap a landmark circle on the map. A rough location is fine.', 'या नक्शे पर किसी गोले पर टैप करें। अनुमानित जगह काफ़ी है।')}{lm && <> · <b>{L(lm.en, lm.hi)}</b></>}</p>
            <p className="small" style={{ margin: '10px 0 6px' }}><b>{L('Or pin it on the real Jabalpur map', 'या असली जबलपुर नक्शे पर पिन करें')}</b></p>
            <JabalpurMap L={L} value={d.geo} onPick={(g) => set({ geo: g })} pins={geoPins} /></fieldset>
          <fieldset><legend className="lbl">3. {L('Describe it (optional)', 'विवरण (वैकल्पिक)')}</legend>
            <textarea className="input" rows={3} value={d.text} maxLength={500} onChange={(e) => { set({ text: e.target.value }); reqId.current++; setSug(null); if (ai === 'loading') setAi('idle'); }} placeholder={L('e.g. Leaves are blocking the drain near the school gate', 'जैसे: स्कूल गेट के पास नाली पत्तों से बंद है')} />
            <div className="row between"><MicButton onText={(t) => set({ text: t })} />
              <button type="button" className="btn soft sm" onClick={suggest} disabled={ai === 'loading'}>{ai === 'loading' ? <><span className="spin dark" />{L('Thinking on device…', 'डिवाइस पर सोच रहा है…')}</> : <><Icon n="sparkle" s={14} />{L('Suggest a category', 'श्रेणी सुझाएँ')}</>}</button></div>
            {ai === 'loading' && <p className="tiny muted">{prog}</p>}
            {ai === 'error' && <p className="tiny warnnote">{L('The on-device model could not load here, so a keyword suggestion was used. You can always choose yourself.', 'डिवाइस मॉडल लोड नहीं हुआ, इसलिए कीवर्ड सुझाव दिया गया। आप खुद भी चुन सकते हैं।')}</p>}
            {sug && <div className="sug"><span className="pill">{sug.by === 'ai' ? L('On-device AI suggestion', 'डिवाइस AI सुझाव') : L('Keyword suggestion', 'कीवर्ड सुझाव')}</span>
              {sug.close && sug.second ? <p className="small">{L('It could be either. Which fits best?', 'दोनों में से कोई हो सकता है। कौन सा सही है?')}</p> : null}
              <div className="row">{[sug.top, ...(sug.close && sug.second ? [sug.second] : [])].map((c) => <button type="button" key={c} className="btn sm" onClick={() => acceptSug(c)}>{L(`Use “${cat(c)?.en}”`, `“${cat(c)?.hi}” चुनें`)}</button>)}
                <button type="button" className="btn sm ghost" onClick={() => setSug(null)}>{L('Dismiss', 'हटाएँ')}</button></div>
              <p className="tiny muted">{L('A ranking hint, not a measurement. You decide.', 'यह केवल संकेत है, माप नहीं। फ़ैसला आपका।')}</p></div>}</fieldset>
          <fieldset><legend className="lbl">4. {L('Photo (optional)', 'फ़ोटो (वैकल्पिक)')}</legend>
            {d.thumb ? <div className="thumb"><img src={d.thumb} alt={L('Your photo', 'आपकी फ़ोटो')} /><button type="button" className="btn sm ghost" onClick={() => set({ thumb: undefined })}><Icon n="trash" s={14} />{L('Remove', 'हटाएँ')}</button></div>
              : <span className="row tight"><label className="btn soft sm file"><Icon n="camera" s={14} />{L('Take a photo', 'फ़ोटो खींचें')}<input type="file" accept="image/*" capture="environment" onChange={(e) => onPhoto(e.target.files?.[0])} /></label>
                <label className="btn ghost sm file"><Icon n="download" s={14} />{L('From gallery', 'गैलरी से')}<input type="file" accept="image/*" onChange={(e) => onPhoto(e.target.files?.[0])} /></label></span>}
            {photoErr && <p className="tiny err">{photoErr}</p>}<p className="tiny muted">{L('Do not go near the hazard for a photo. Location data in the photo is removed.', 'फ़ोटो के लिए खतरे के पास न जाएँ। फ़ोटो की लोकेशन जानकारी हटा दी जाती है।')}</p></fieldset>
          <div className="review"><b>{L('Review', 'जाँच लें')}:</b> {cat(d.category) ? L(cat(d.category)!.en, cat(d.category)!.hi) : <i>{L('choose what happened', 'क्या हुआ चुनें')}</i>} · {lm ? L(lm.en, lm.hi) : <i>{L('choose where', 'जगह चुनें')}</i>}{d.text && <> · “{d.text.slice(0, 80)}”</>}{d.thumb && <> · {L('photo attached', 'फ़ोटो जुड़ी')}</>}</div>
          <button className="btn lg full" disabled={!d.category || !(d.landmark || d.geo) || busy}>{busy ? <span className="spin" /> : <Icon n="check" s={16} />}{L('Submit report', 'रिपोर्ट भेजें')}</button>
        </form>}

        {tab === 'new' && done && <div className="card pad receipt" role="status">
          <span className="eyebrow">{L('Saved', 'सेव हुआ')}</span><h2>{done.ref}</h2>
          <p>{timeOf(done.at)} · {L(cat(done.category)!.en, cat(done.category)!.hi)} · {place(done)}</p>
          <p className="pill">{done.storage === 'device' ? L('Saved on this device', 'इस डिवाइस पर सेव हुआ') : L('Available for this session only', 'केवल इस सत्र के लिए')} · {L('Citizen-reported · Unverified', 'नागरिक रिपोर्ट · असत्यापित')}</p>
          <p className="tiny muted">{L('This prototype does not send reports to Jabalpur Municipal Corporation.', 'यह प्रोटोटाइप रिपोर्ट नगर निगम को नहीं भेजता।')}</p>
          <div className="row"><button className="btn" onClick={() => { setActive(done.id); }}><Icon n="link" s={14} />{L('View pin', 'पिन देखें')}</button>
            {done.category === 'blocked_drain' && LANDMARKS.find((l) => l.id === done.landmark)?.street && <button className="btn soft" onClick={() => nav(`/simulator?street=${LANDMARKS.find((l) => l.id === done.landmark)!.street}`)}><Icon n="play" s={14} />{L('Try this blockage in the simulator', 'इस रुकावट को सिम्युलेटर में आज़माएँ')}</button>}
            <button className="btn ghost" onClick={() => setDone(null)}>{L('New report', 'नई रिपोर्ट')}</button></div>
          {done.category === 'blocked_drain' && <p className="tiny muted">{L('That opens a hypothetical model scenario. Your unverified report does not change the simulation or trigger a warning.', 'यह एक काल्पनिक मॉडल परिदृश्य खोलता है। आपकी रिपोर्ट सिमुलेशन या चेतावनी को नहीं बदलती।')}</p>}
        </div>}

        {tab === 'mine' && <div className="stack">{reports.length === 0 ? <div className="card pad"><p>{L('No reports yet on this device.', 'इस डिवाइस पर अभी कोई रिपोर्ट नहीं।')}</p><button className="btn" onClick={() => setSp({})}>{L('Report a hazard', 'खतरे की सूचना दें')}</button></div>
          : reports.map((r) => <div key={r.id} className={`card pad myrep ${active === r.id ? 'on' : ''}`}>
            {r.thumb && <img src={r.thumb} alt="" />}<div className="grow"><b>{r.ref}</b> · {L(cat(r.category)!.en, cat(r.category)!.hi)}<br /><span className="small muted">{timeOf(r.at)} · {place(r)}</span>
              {r.text && <p className="small">{r.text}</p>}<span className="tiny pill">{L('Citizen-reported · Unverified', 'नागरिक रिपोर्ट · असत्यापित')}</span>
              <CaseStatus id={r.id} category={r.category} /></div>
            <div className="stack"><button className="btn sm" onClick={() => setActive(r.id)}>{L('View pin', 'पिन देखें')}</button><button className="btn sm ghost" onClick={() => { deleteReport(r.id); toast(L('Report deleted', 'रिपोर्ट हटाई गई')); }}><Icon n="trash" s={14} />{L('Delete', 'हटाएँ')}</button></div>
          </div>)}</div>}
      </div>
      <aside className="card pad rep-map"><h3>{L('Map', 'नक्शा')}</h3>
        <FloodMap pins={pins} onPin={(id) => setActive(id)} pickLandmark={tab === 'new' && !done ? (id) => set({ landmark: id }) : undefined} chosen={d.landmark} />
        <MapLegend /><p className="tiny muted">{L('Orange pins are citizen reports (unverified); faded pins are sample reports. Model flooding is shown on the simulator.', 'नारंगी पिन नागरिक रिपोर्ट हैं (असत्यापित); हल्के पिन नमूना रिपोर्ट हैं।')}</p>
        {active && (() => { const r = [...SAMPLES, ...reports].find((x) => x.id === active); return r ? <div className="pincard"><b>{r.sample ? L('Sample report', 'नमूना रिपोर्ट') : r.ref}</b> · {L(cat(r.category)!.en, cat(r.category)!.hi)} · {L('Unverified', 'असत्यापित')}<br /><span className="small muted">{r.text}</span></div> : null; })()}
        <p className="tiny muted">AI: {MODEL_ID.split('/')[1]} · {L('runs in your browser; text is not uploaded', 'आपके ब्राउज़र में चलता है; टेक्स्ट अपलोड नहीं होता')}. <Link to="/simulator">{L('Open simulator', 'सिम्युलेटर खोलें')}</Link></p>
      </aside>
    </div>
  </div></div>;
}

/** What the citizen sees: status from the (demo) ward workflow and its history. */
function CaseStatus({ id, category }: { id: string; category: string }) {
  const L = useL(); const e = useStatuses()[id]; const S = STATUS_LIST.find((x) => x.id === (e?.status || 'received'))!; const team = TEAM_FOR[category] || TEAM_FOR.other;
  return <div className="cstat"><span className="pill" style={{ background: S.color + '22', color: S.color }}>{L(S.en, S.hi)}</span> <span className="tiny muted">{L('Routed to', 'भेजा गया')}: {L(team.en, team.hi)}{e?.date ? ` · ${L('scheduled', 'तय')} ${e.date}` : ''}</span>
    {e?.history?.length ? <ol className="timeline-list">{e.history.map((h, i) => <li key={i}><span className="tiny muted">{new Date(h.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' })}</span> · {h.text}</li>)}</ol> : null}
    <span className="tiny muted">{L('Demo workflow · not sent to JMC', 'डेमो वर्कफ़्लो · JMC को नहीं भेजा गया')}</span></div>;
}
