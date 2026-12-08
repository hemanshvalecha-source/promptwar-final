import { magnifier, magnifierSupported, useMagnifier } from './Magnifier';
import { setRole, useRole, useSeen } from '../lib/roles';
import { SAMPLES, useReports } from '../lib/reports';
import { PhotoBand, bandFor } from './PhotoBand';
// Nav menu, footer, first-visit guide, toasts, and the zoom page transition.
import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, type Location } from 'react-router-dom';
import Icon from './Icon';
import { CONFIG } from '../config';
import { actions, useStore, useToasts } from '../lib/store';
import { reduced } from '../lib/motion';
import { LangToggle } from './Voice';

export const NAV = [
  { to: '/', label: 'Home', hi: 'होम' }, { to: '/report', label: 'Report', hi: 'सूचना' }, { to: '/simulator', label: 'Simulator', hi: 'सिम्युलेटर' }, { to: '/river', label: 'Follow the Water', hi: 'पानी का रास्ता' }, { to: '/compare', label: 'Compare', hi: 'तुलना' }, { to: '/narmada', label: 'Save Narmada', hi: 'नर्मदा बचाओ' }, { to: '/city', label: '3D City', hi: '3D शहर' }, { to: '/live-map', label: 'Live Map', hi: 'लाइव नक्शा' }, { to: '/app', label: 'Ask AI', hi: 'AI से पूछें' },
];

export function Logo() { return <Link to="/" className="logo"><span className="logo-mark"><Icon n="sparkle" s={18} /></span>{CONFIG.name}</Link>; }

export function Nav() {
  const user = useStore((s) => s.user); const lang = useStore((s) => s.lang); const [open, setOpen] = useState(false); const [solid, setSolid] = useState(false); const loc = useLocation(); const role = useRole(); const mag = useMagnifier(); const seen = useSeen(); const myReps = useReports(); const unseen = [...myReps, ...SAMPLES].filter((r) => !seen.includes(r.id)).length;
  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => { const on = () => setSolid(scrollY > 40); on(); addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on); }, []);
  const over = loc.pathname === '/' && !solid; // transparent over the drone video
  return <header className={`nav ${over ? 'over' : 'solid'} ${open ? 'open' : ''}`}>
    <div className="container nav-in">
      <Logo />
      <nav className="nav-links" aria-label="Main">{NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.to === '/'}>{lang === 'hi' ? n.hi : n.label}</NavLink>)}</nav>
      <div className="nav-cta">
        <LangToggle />
        {magnifierSupported() && <button className={`btn ghost sm magbtn ${mag ? 'on' : ''}`} onClick={magnifier.toggle} aria-pressed={mag} title={lang === 'hi' ? 'मैग्निफ़ायर' : 'Magnifier lens'} aria-label="Magnifier">🔍</button>}
        <button className="btn ghost sm" onClick={() => window.dispatchEvent(new Event('open-guide'))} aria-label="How it works"><Icon n="help" s={16} /></button>
        {user ? <>{(role === 'officer' || role === 'admin') && <Link className="btn sm" to="/admin">{lang === 'hi' ? 'डैशबोर्ड' : 'Dashboard'}{unseen > 0 && <span className="nbadge">{unseen}</span>}</Link>}
          <button className="btn ghost sm" onClick={() => { actions.logout(); setRole(null); }} title={lang === 'hi' ? 'साइन आउट' : 'Sign out'}><Icon n="user" s={16} />{user.name}</button></>
          : <><Link className="btn ghost sm" to="/login">{lang === 'hi' ? 'साइन इन' : 'Sign in'}</Link><Link className="btn sm" to="/report"><Icon n="plus" s={14} />{lang === 'hi' ? 'सूचना दें' : 'Report'}</Link></>}
        <button className="btn ghost sm burger" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}><Icon n={open ? 'x' : 'menu'} /></button>
      </div>
    </div>
  </header>;
}

export function Footer() {
  return <footer className="footer"><div className="container footer-in">
    <div><Logo /><p className="small muted">{CONFIG.footerNote}</p></div>
    <nav className="footer-links">{NAV.map((n) => <Link key={n.to} to={n.to}>{n.label}</Link>)}<Link to="/how">How it works</Link><Link to="/qr">QR</Link></nav>
  </div></footer>;
}

/** First-visit "How it works" walkthrough. Re-open any time with window.dispatchEvent(new Event('open-guide')). */
export function Guide() {
  const [open, setOpen] = useState(() => !localStorage.getItem('ms-guide')); const [i, setI] = useState(0);
  useEffect(() => { const on = () => { setI(0); setOpen(true); }; addEventListener('open-guide', on); return () => removeEventListener('open-guide', on); }, []);
  if (!open) return null;
  const close = () => { localStorage.setItem('ms-guide', '1'); setOpen(false); };
  const lang = useStore((x) => x.lang); const s0 = CONFIG.steps[i]; const s = lang === 'hi' ? s0.hi : s0; const last = i === CONFIG.steps.length - 1;
  return <div className="modal-bg" onClick={close}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="g-t" onClick={(e) => e.stopPropagation()}>
    <span className="eyebrow">{lang === 'hi' ? 'कैसे काम करता है' : 'How it works'} · {i + 1}/{CONFIG.steps.length}</span>
    <div key={i} className="guide-step"><span className="guide-num">{i + 1}</span><h3 id="g-t">{s.title}</h3><p>{s.text}</p></div>
    <div className="dots">{CONFIG.steps.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</div>
    <div className="row end"><button className="btn ghost" onClick={close}>Skip</button>
      {last ? <Link className="btn" to="/simulator?demo=1" onClick={close}><Icon n="play" s={14} />{lang === 'hi' ? 'लाइव डेमो चलाएँ' : 'Try the live demo'}</Link>
        : <button className="btn" onClick={() => setI(i + 1)}>Next<Icon n="arrow" s={16} /></button>}
    </div>
  </div></div>;
}

export function Toasts() { const t = useToasts(); return <div className="toasts" aria-live="polite">{t.map((x) => <div key={x.id} className="toast">{x.text}</div>)}</div>; }

/**
 * Zoom page transition. On navigation the old page zooms out and fades (OUT_MS), then the new page
 * zooms in, and its contents float in one after another (staggered by motion.ts reveals).
 */
const OUT_MS = 380;
export function ZoomRoutes({ children }: { children: (loc: Location) => ReactNode }) {
  const loc = useLocation(); const [shown, setShown] = useState(loc); const [phase, setPhase] = useState<'in' | 'out'>('in');
  useEffect(() => {
    if (loc.pathname === shown.pathname) { setShown(loc); return; }
    if (reduced()) { setShown(loc); scrollTo(0, 0); return; }
    setPhase('out');
    const t = setTimeout(() => { setShown(loc); setPhase('in'); scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, OUT_MS);
    return () => clearTimeout(t);
  }, [loc]); // eslint-disable-line react-hooks/exhaustive-deps
  const band = bandFor(shown.pathname);
  return <div key={shown.pathname} className={`zpage ${phase}${band ? ' has-band' : ''}`}>{band && <PhotoBand b={band} />}{children(shown)}</div>;
}
