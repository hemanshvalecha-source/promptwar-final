// Demo sign-in: guest in one tap (judges), or any name. Stored on this device only; no passwords.
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon';
import { CONFIG } from '../config';
import { actions, toast } from '../lib/store';

export default function Login() {
  const [sp] = useSearchParams(); const nav = useNavigate(); const next = sp.get('next') || '/app'; const [name, setName] = useState('');
  const enter = (n: string, guest: boolean) => { actions.login(n, guest); toast(guest ? 'Welcome! You are in guest demo mode.' : `Welcome, ${n}!`); nav(next.startsWith('/') ? next : '/app', { replace: true }); };
  useEffect(() => { if (sp.get('guest')) enter('Guest', true); }, []); // eslint-disable-line
  return <div className="page auth"><div className="container narrow">
    <div className="card pad-lg auth-card">
      <span className="eyebrow">Welcome to {CONFIG.name}</span><h1>Sign in</h1>
      <p className="muted">This demo keeps everything on your device. No password needed.</p>
      <button className="btn lg full" onClick={() => enter('Guest', true)}><Icon n="play" s={16} />Continue as guest (demo)</button>
      <div className="or"><span>or use your name</span></div>
      <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) enter(name.trim(), false); }} className="stack">
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" aria-label="Your name" />
        <button className="btn soft full" disabled={!name.trim()}>Continue</button>
      </form>
    </div>
  </div></div>;
}
