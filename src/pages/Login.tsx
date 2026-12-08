// Sign in / Sign up with device demo accounts (hashed passwords), plus one-tap demo roles. Not real JMC accounts.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import { actions, toast } from '../lib/store';
import { ROLES, setRole, useRole, type Role } from '../lib/roles';
import { signIn, signUp, strength } from '../lib/auth';
import { useL } from '../lib/lang';

export default function Login() {
  const nav = useNavigate(); const L = useL(); const cur = useRole();
  const [tab, setTab] = useState<'in' | 'up' | 'forgot'>('in'); const [id, setId] = useState(''); const [email, setEmail] = useState(''); const [pw, setPw] = useState('');
  const [show, setShow] = useState(false); const [role, setR] = useState<Role>('citizen'); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const go = (name: string, r: Role) => { setRole(r); actions.login(name, false); const R = ROLES.find((x) => x.id === r)!; toast(L(`Welcome, ${name}!`, `स्वागत है, ${name}!`)); nav(R.home, { replace: true }); };
  const pick = (r: typeof ROLES[number]) => { setRole(r.id); actions.login(r.id === 'officer' ? L('Officer', 'अधिकारी') : L(r.en, r.hi), true); toast(L(`Signed in as ${r.en} (demo)`, `${r.hi} के रूप में साइन इन (डेमो)`)); nav(r.home, { replace: true }); };
  const submit = async (e: React.FormEvent) => { e.preventDefault(); setErr(''); setBusy(true);
    try { if (tab === 'in') { const a = await signIn(id, pw); go(a.username, a.role); } else { const a = await signUp({ username: id, email, password: pw, role }); go(a.username, a.role); } }
    catch (x) { setErr((x as Error).message); } finally { setBusy(false); } };
  const s = strength(pw);
  return <div className="page"><div className="container narrow">
    <div className="page-h"><span className="eyebrow">{L('Account', 'खाता')}</span><h1 className="h-lg">{tab === 'up' ? L('Create an account', 'खाता बनाएँ') : L('Sign in', 'साइन इन')}</h1>
      <p className="lead">{L('Accounts are saved on this device (demo). Passwords are stored only as a secure hash.', 'खाते इसी डिवाइस पर सेव होते हैं (डेमो)। पासवर्ड केवल सुरक्षित हैश के रूप में रखा जाता है।')}</p></div>
    <div className="card pad auth2">
      <div className="seg full" role="tablist"><button className={tab === 'in' ? 'on' : ''} onClick={() => { setTab('in'); setErr(''); }}>{L('Sign in', 'साइन इन')}</button><button className={tab === 'up' ? 'on' : ''} onClick={() => { setTab('up'); setErr(''); }}>{L('Sign up', 'साइन अप')}</button></div>
      {tab === 'forgot' ? <div className="stack" style={{ marginTop: 14 }}><p>{L('Demo accounts live only on this device, so no reset email can be sent. Create a new account, or use a one-tap demo role below.', 'डेमो खाते केवल इसी डिवाइस पर हैं, इसलिए रीसेट ईमेल नहीं भेजा जा सकता। नया खाता बनाएँ या नीचे डेमो भूमिका चुनें।')}</p>
        <button className="btn soft" onClick={() => setTab('in')}>{L('Back to sign in', 'साइन इन पर वापस')}</button></div>
      : <form className="stack" onSubmit={submit} style={{ marginTop: 14 }}>
        <label className="field">{tab === 'in' ? L('Email or username', 'ईमेल या यूज़रनेम') : L('Username', 'यूज़रनेम')}<input value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" required /></label>
        {tab === 'up' && <label className="field">{L('Email (e.g. Gmail)', 'ईमेल (जैसे Gmail)')}<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="name@gmail.com" required /></label>}
        <label className="field">{L('Password', 'पासवर्ड')}<span className="pw"><input type={show ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete={tab === 'in' ? 'current-password' : 'new-password'} required minLength={tab === 'up' ? 8 : 1} />
          <button type="button" className="btn ghost sm" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? L('Hide', 'छिपाएँ') : L('Show', 'दिखाएँ')}</button></span></label>
        {tab === 'up' && pw && <div className="pwbar"><i style={{ width: `${(s / 4) * 100}%`, background: s < 2 ? '#DC2626' : s < 3 ? '#F59E0B' : '#16A34A' }} /><span className="tiny muted">{[L('Too weak', 'बहुत कमज़ोर'), L('Weak', 'कमज़ोर'), L('Okay', 'ठीक'), L('Good', 'अच्छा'), L('Strong', 'मज़बूत')][s]}</span></div>}
        {tab === 'up' && <label className="field">{L('I am a', 'मैं हूँ')}<select value={role} onChange={(e) => setR(e.target.value as Role)}>{ROLES.map((r) => <option key={r.id} value={r.id}>{L(r.en, r.hi)}</option>)}</select></label>}
        {err && <p className="err small" role="alert">{err}</p>}
        <button className="btn lg" disabled={busy}>{busy ? <span className="spin" /> : null}{tab === 'in' ? L('Sign in', 'साइन इन') : L('Create account', 'खाता बनाएँ')}</button>
        {tab === 'in' && <button type="button" className="linkbtn small" onClick={() => setTab('forgot')}>{L('Forgot password?', 'पासवर्ड भूल गए?')}</button>}
      </form>}
    </div>
    <div className="or"><span>{L('or try a one-tap demo role', 'या एक-टैप डेमो भूमिका')}</span></div>
    <div className="roles">{ROLES.map((r) => <button key={r.id} className={`role-card card ${cur === r.id ? 'on' : ''}`} onClick={() => pick(r)}>
      <span className="num"><Icon n="user" s={18} /></span><b>{L(r.en, r.hi)}</b><span className="muted small">{L(r.desc, r.descHi)}</span></button>)}</div>
    <p className="warnnote" style={{ marginTop: 18 }}>{L('Demo accounts and roles · not real Jabalpur Municipal Corporation (JMC) accounts. Nothing is sent to anyone.', 'डेमो खाते और भूमिकाएँ · असली जबलपुर नगर निगम (JMC) खाते नहीं। कुछ भी किसी को नहीं भेजा जाता।')}</p>
  </div></div>;
}
