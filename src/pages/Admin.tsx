// Demo ward-officer / admin dashboard: reports on this device + model hotspots from the reference storm.
import { Link } from 'react-router-dom';
import { CATEGORIES, SAMPLES, useReports } from '../lib/reports';
import { LANDMARKS } from '../components/FloodMap';
import { REFERENCE, STREETS, simulate } from '../lib/engine';
import { fmt } from '../lib/runs';
import { setStatus, useRole, useStatuses, type Status } from '../lib/roles';
import { useL } from '../lib/lang';

const ST: { id: Status; en: string; hi: string }[] = [{ id: 'received', en: 'Received', hi: 'प्राप्त' }, { id: 'in_progress', en: 'In progress', hi: 'कार्य जारी' }, { id: 'resolved', en: 'Resolved', hi: 'हल' }];

export default function Admin() {
  const L = useL(); const role = useRole(); const mine = useReports(); const reports = [...mine, ...SAMPLES]; const st = useStatuses();
  if (role !== 'officer' && role !== 'admin') return <div className="page"><div className="container narrow"><div className="card pad center-col">
    <span className="eyebrow">{L('Dashboard', 'डैशबोर्ड')}</span><h1>{L('Officer or admin only', 'केवल अधिकारी या एडमिन')}</h1>
    <p className="lead">{L('Choose a demo role to see the dashboard.', 'डैशबोर्ड देखने के लिए डेमो भूमिका चुनें।')}</p><Link className="btn" to="/login">{L('Choose a demo role', 'डेमो भूमिका चुनें')}</Link></div></div></div>;
  const who = role === 'admin' ? L('Demo admin', 'डेमो एडमिन') : L('Demo ward officer', 'डेमो वार्ड अधिकारी');
  const end = simulate(REFERENCE)[REFERENCE.minutes - 1];
  const hot = STREETS.map((s) => ({ s, d: end.streets[s.id].depth })).sort((a, b) => b.d - a.d);
  const count = (s: Status) => reports.filter((r) => (st[r.id]?.status || 'received') === s).length;
  return <div className="page"><div className="container wide">
    <div className="page-h"><span className="eyebrow">{who}</span><h1 className="h-lg">{L('Ward dashboard', 'वार्ड डैशबोर्ड')}</h1>
      <p className="lead">{L('Demo role · not a real JMC account. Reports shown are the ones stored on this device.', 'डेमो भूमिका · असली JMC खाता नहीं। यहाँ वही रिपोर्ट दिखती हैं जो इस डिवाइस पर हैं।')}</p></div>
    <div className="stats4">{[[L('Reports', 'रिपोर्ट'), reports.length], ...ST.map((s) => [L(s.en, s.hi), count(s.id)])].map(([k, v]) => <div key={String(k)} className="card pad"><span className="muted small">{k}</span><b>{v}</b></div>)}</div>
    <div className="adm">
      <section className="card pad"><h2>{L('Citizen reports', 'नागरिक रिपोर्ट')}</h2>
        {reports.length === 0 && <p className="muted">{L('No reports on this device yet.', 'इस डिवाइस पर अभी कोई रिपोर्ट नहीं।')} <Link to="/report">{L('File one', 'एक दर्ज करें')}</Link></p>}
        <div className="tablewrap"><table className="admt"><thead><tr><th>{L('Ref', 'संदर्भ')}</th><th>{L('Type', 'प्रकार')}</th><th>{L('Where', 'कहाँ')}</th><th>{L('Status', 'स्थिति')}</th></tr></thead><tbody>
          {reports.map((r) => { const c = CATEGORIES.find((x) => x.id === r.category); const lm = LANDMARKS.find((x) => x.id === r.landmark); const e = st[r.id];
            return <tr key={r.id}><td className="mono">{r.ref}{r.sample && <span className="pill tiny">{L('Sample', 'नमूना')}</span>}<div className="tiny muted">{L('Citizen-reported · Unverified', 'नागरिक द्वारा · असत्यापित')}</div></td>
              <td>{c ? L(c.en, c.hi) : r.category}<div className="tiny muted">{r.text.slice(0, 70)}</div></td><td>{lm ? L(lm.en, lm.hi) : r.landmark}</td>
              <td><select className="input" value={e?.status || 'received'} onChange={(ev) => setStatus(r.id, ev.target.value as Status, who)} aria-label={L('Status', 'स्थिति')}>
                {ST.map((s) => <option key={s.id} value={s.id}>{L(s.en, s.hi)}</option>)}</select>
                {e && <div className="tiny muted">{L('by', 'द्वारा')} {e.by} · {new Date(e.at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>}</td></tr>; })}
        </tbody></table></div></section>
      <aside className="card pad"><h2>{L('Model hotspots', 'मॉडल हॉटस्पॉट')}</h2><p className="tiny muted">{L('Reference storm 60 mm/hr for 10 min · synthetic model streets', 'संदर्भ बारिश 60 mm/घंटा, 10 मिनट · काल्पनिक मॉडल सड़कें')}</p>
        {hot.map(({ s, d }) => <Link key={s.id} className={`hot ${d >= 2 ? 'bad' : ''}`} to={`/simulator?street=${s.id}`}><b>{L(s.en, s.hi)}</b><span className="tnum">{d.toFixed(1)} cm</span></Link>)}
        <p className="small" style={{ marginTop: 12 }}>{L('Water still on streets', 'सड़कों पर पानी')}: <b className="tnum">{fmt(end.ponded)} L</b></p>
        <Link className="btn soft full" to="/compare">{L('Compare upgrades', 'सुधारों की तुलना')}</Link></aside>
    </div>
  </div></div>;
}
