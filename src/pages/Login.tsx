// One-tap demo roles (no passwords). Labelled clearly: not real JMC accounts.
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import { actions, toast } from '../lib/store';
import { ROLES, setRole, useRole } from '../lib/roles';
import { useL } from '../lib/lang';

export default function Login() {
  const nav = useNavigate(); const L = useL(); const cur = useRole();
  const pick = (r: typeof ROLES[number]) => { setRole(r.id); actions.login(r.id === 'officer' ? L('Officer', 'अधिकारी') : L(r.en, r.hi), true); toast(L(`Signed in as ${r.en} (demo)`, `${r.hi} के रूप में साइन इन (डेमो)`)); nav(r.home, { replace: true }); };
  return <div className="page"><div className="container narrow">
    <div className="page-h"><span className="eyebrow">{L('Sign in', 'साइन इन')}</span><h1 className="h-lg">{L('Choose a demo role', 'डेमो भूमिका चुनें')}</h1>
      <p className="lead">{L('One tap, no password. Everything stays on this device.', 'एक टैप, कोई पासवर्ड नहीं। सब कुछ इसी डिवाइस पर रहता है।')}</p></div>
    <div className="roles">{ROLES.map((r) => <button key={r.id} className={`role-card card ${cur === r.id ? 'on' : ''}`} onClick={() => pick(r)}>
      <span className="num"><Icon n="user" s={18} /></span><b>{L(r.en, r.hi)}</b><span className="muted small">{L(r.desc, r.descHi)}</span></button>)}</div>
    <p className="warnnote" style={{ marginTop: 18 }}>{L('Demo role · not a real Jabalpur Municipal Corporation (JMC) account. Status changes here are not sent to anyone.', 'डेमो भूमिका · यह असली जबलपुर नगर निगम (JMC) खाता नहीं है। यहाँ बदली गई स्थिति किसी को नहीं भेजी जाती।')}</p>
  </div></div>;
}
