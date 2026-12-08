// Demo ward-officer workflow (pattern from our AccessCare build): every citizen report lands in the inbox,
// is auto-routed to a team by category, then the officer assigns a crew, date, priority and notes.
// Received → Assigned → In progress → Resolved, with a history the citizen sees in My Reports.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES, SAMPLES, useReports, type Report } from '../lib/reports';
import { LANDMARKS } from '../components/FloodMap';
import { REFERENCE, STREETS, simulate } from '../lib/engine';
import { fmt } from '../lib/runs';
import { AUTO_PRIORITY, CREWS, STATUS_LIST, TEAM_FOR, markSeen, updateCase, useRole, useSeen, useStatuses, type Priority, type Status, type StatusEntry } from '../lib/roles';
import { useL } from '../lib/lang';

const PRI: { id: Priority; en: string; hi: string }[] = [{ id: 'urgent', en: 'Urgent', hi: 'तुरंत' }, { id: 'high', en: 'High', hi: 'ऊँची' }, { id: 'normal', en: 'Normal', hi: 'सामान्य' }, { id: 'low', en: 'Low', hi: 'कम' }];
const tstr = (t: number) => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });

function CaseCard({ r, e, who, isNew }: { r: Report; e?: StatusEntry; who: string; isNew: boolean }) {
  const L = useL(); const c = CATEGORIES.find((x) => x.id === r.category); const lm = LANDMARKS.find((x) => x.id === r.landmark); const team = TEAM_FOR[r.category] || TEAM_FOR.other;
  const status = e?.status || 'received'; const S = STATUS_LIST.find((x) => x.id === status)!;
  const [crew, setCrew] = useState(e?.crew || ''); const [date, setDate] = useState(e?.date || ''); const [pri, setPri] = useState<Priority>(e?.priority || AUTO_PRIORITY[r.category] || 'normal'); const [notes, setNotes] = useState(e?.notes || ''); const [open, setOpen] = useState(isNew);
  const assign = () => updateCase(r.id, { status: 'assigned', team: team.en, crew, date, priority: pri, notes }, who, `Assigned to ${team.en} · ${crew || 'crew to be named'}${date ? ` · scheduled ${date}` : ''} · ${pri} priority${notes ? ` · note: ${notes}` : ''}`);
  const move = (s: Status) => updateCase(r.id, { status: s }, who, `Status: ${STATUS_LIST.find((x) => x.id === s)!.en}`);
  return <div className={`case card ${isNew ? 'new' : ''}`} style={{ borderLeftColor: S.color }}>
    <div className="row between" onClick={() => setOpen(!open)} style={{ cursor: 'pointer' }}>
      <div>{isNew && <span className="pill newpill">{L('NEW', 'नया')}</span>} <b className="mono">{r.ref}</b> · <b>{c ? L(c.en, c.hi) : r.category}</b>{r.sample && <span className="pill tiny">{L('Sample', 'नमूना')}</span>}
        <div className="small muted">{lm ? L(lm.en, lm.hi) : r.geo ? `${L('Map pin', 'नक्शा पिन')} ${r.geo[0]}, ${r.geo[1]}` : ''} · {tstr(r.at)} · {L('Auto-routed to', 'स्वतः भेजा गया')}: <b>{L(team.en, team.hi)}</b></div></div>
      <span className="pill" style={{ background: S.color + '22', color: S.color }}>{L(S.en, S.hi)}</span></div>
    {open && <div className="case-body">
      {r.thumb && <img className="case-img" src={r.thumb} alt="" />}{r.text && <p className="small">“{r.text}”</p>}
      <div className="grid4">
        <label className="field">{L('Crew', 'टीम सदस्य')}<select value={crew} onChange={(x) => setCrew(x.target.value)}><option value="">{L('Choose…', 'चुनें…')}</option>{CREWS.map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="field">{L('Scheduled date', 'तय तारीख')}<input type="date" value={date} onChange={(x) => setDate(x.target.value)} /></label>
        <label className="field">{L('Priority', 'प्राथमिकता')}<select value={pri} onChange={(x) => setPri(x.target.value as Priority)}>{PRI.map((p) => <option key={p.id} value={p.id}>{L(p.en, p.hi)}</option>)}</select></label>
        <label className="field">{L('Notes', 'नोट')}<input value={notes} maxLength={140} onChange={(x) => setNotes(x.target.value)} placeholder={L('e.g. bring desilting tools', 'जैसे: गाद निकालने के औज़ार')} /></label>
      </div>
      <div className="row tight" style={{ marginTop: 10 }}>
        <button className="btn sm" onClick={assign}>{status === 'received' ? L('Assign', 'सौंपें') : L('Update assignment', 'असाइनमेंट बदलें')}</button>
        <button className="btn sm soft" disabled={status === 'in_progress'} onClick={() => move('in_progress')}>{L('Mark work started', 'काम शुरू')}</button>
        <button className="btn sm soft" disabled={status === 'resolved'} onClick={() => move('resolved')}>{L('Mark resolved', 'हल हुआ')}</button>
      </div>
      {e?.history?.length ? <ol className="timeline-list">{e.history.map((h, i) => <li key={i}><span className="tiny muted">{tstr(h.at)} · {h.by}</span><br />{h.text}</li>)}</ol> : null}
    </div>}
  </div>;
}

export default function Admin() {
  const L = useL(); const role = useRole(); const mine = useReports(); const reports = [...mine, ...SAMPLES]; const st = useStatuses(); const seen = useSeen();
  const [newIds] = useState(() => new Set(reports.filter((r) => !seen.includes(r.id)).map((r) => r.id)));
  const [filter, setFilter] = useState<Status | 'all'>('all');
  useEffect(() => { if (role === 'officer' || role === 'admin') markSeen(reports.map((r) => r.id)); }, [role, mine.length]); // eslint-disable-line
  if (role !== 'officer' && role !== 'admin') return <div className="page"><div className="container narrow"><div className="card pad center-col">
    <span className="eyebrow">{L('Dashboard', 'डैशबोर्ड')}</span><h1>{L('Officer or admin only', 'केवल अधिकारी या एडमिन')}</h1>
    <p className="lead">{L('Sign in as a municipal officer or admin to see the inbox.', 'इनबॉक्स देखने के लिए नगर अधिकारी या एडमिन के रूप में साइन इन करें।')}</p><Link className="btn" to="/login">{L('Sign in', 'साइन इन')}</Link></div></div></div>;
  const who = role === 'admin' ? L('Demo admin', 'डेमो एडमिन') : L('Demo ward officer', 'डेमो वार्ड अधिकारी');
  const end = simulate(REFERENCE)[REFERENCE.minutes - 1];
  const hot = STREETS.map((s) => ({ s, d: end.streets[s.id].depth })).sort((a, b) => b.d - a.d);
  const stOf = (r: Report) => st[r.id]?.status || 'received';
  const shown = reports.filter((r) => filter === 'all' || stOf(r) === filter);
  return <div className="page"><div className="container wide">
    <div className="page-h"><span className="eyebrow">{who}</span><h1 className="h-lg">{L('Ward inbox', 'वार्ड इनबॉक्स')}</h1>
      <p className="lead">{L('Every citizen report arrives here automatically and is routed to a team by its type. Demo workflow · not sent to JMC.', 'हर नागरिक रिपोर्ट यहाँ अपने-आप आती है और प्रकार के अनुसार टीम को भेजी जाती है। डेमो वर्कफ़्लो · JMC को नहीं भेजा जाता।')}</p></div>
    {newIds.size > 0 && <div className="notice">🔔 {L(`${newIds.size} new report(s) since your last visit`, `पिछली बार के बाद ${newIds.size} नई रिपोर्ट`)}</div>}
    <div className="stats4 stats5">{[['all', L('All', 'सभी'), reports.length, '#22261C'], ...STATUS_LIST.map((s) => [s.id, L(s.en, s.hi), reports.filter((r) => stOf(r) === s.id).length, s.color])].map(([id, k, v, col]) =>
      <button key={String(id)} className={`card pad statbtn ${filter === id ? 'on' : ''}`} onClick={() => setFilter(id as Status | 'all')} style={{ borderTop: `4px solid ${col}` }}><span className="muted small">{k}</span><b>{v}</b></button>)}</div>
    <div className="adm">
      <section className="stack">{shown.length === 0 ? <div className="card pad muted">{L('Nothing here.', 'यहाँ कुछ नहीं।')} <Link to="/report">{L('File a report', 'रिपोर्ट दर्ज करें')}</Link></div>
        : shown.map((r) => <CaseCard key={r.id + (st[r.id]?.at || 0)} r={r} e={st[r.id]} who={who} isNew={newIds.has(r.id)} />)}</section>
      <aside className="card pad"><h2>{L('Model hotspots', 'मॉडल हॉटस्पॉट')}</h2><p className="tiny muted">{L('Reference storm 60 mm/hr for 10 min · synthetic model streets', 'संदर्भ बारिश 60 mm/घंटा, 10 मिनट · काल्पनिक मॉडल सड़कें')}</p>
        {hot.map(({ s, d }) => <Link key={s.id} className={`hot ${d >= 2 ? 'bad' : ''}`} to={`/simulator?street=${s.id}`}><b>{L(s.en, s.hi)}</b><span className="tnum">{d.toFixed(1)} cm</span></Link>)}
        <p className="small" style={{ marginTop: 12 }}>{L('Water still on streets', 'सड़कों पर पानी')}: <b className="tnum">{fmt(end.ponded)} L</b></p>
        <Link className="btn soft full" to="/city">{L('See it on the 3D city', '3D शहर पर देखें')}</Link></aside>
    </div>
  </div></div>;
}
