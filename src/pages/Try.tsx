import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon';
import { MicButton, LangToggle } from '../components/Voice';
import { CONFIG } from '../config';
import { analyze, aiStatus } from '../lib/ai';
import { actions, useStore } from '../lib/store';

export default function Try() {
  const [sp] = useSearchParams(); const nav = useNavigate(); const lang = useStore((s) => s.lang);
  const [text, setText] = useState(sp.get('q') || (sp.get('demo') ? CONFIG.samples[0] : ''));
  const [busy, setBusy] = useState(false); const [live, setLive] = useState<boolean | null>(null); const ran = useRef(false);
  useEffect(() => { aiStatus().then((s) => setLive(s.configured)); }, []);
  const go = async (t = text) => {
    if (!t.trim() || busy) return; setBusy(true);
    const r = await analyze(t.trim(), lang); actions.save(r); setBusy(false); nav(`/result/${r.id}`);
  };
  useEffect(() => { if (sp.get('q') && !ran.current) { ran.current = true; go(sp.get('q')!); } }, []); // eslint-disable-line

  return <div className="page"><div className="container narrow">
    <div className="page-h"><span className="eyebrow">Try it</span><h1>{CONFIG.inputLabel}</h1>
      <p className="lead">Type or tap Speak. Hindi and English both work.</p></div>
    <div className="card pad-lg input-card">
      <div className="row between"><LangToggle /><span className={`pill ${live ? 'ok' : ''}`}>{live === null ? 'Checking AI…' : live ? 'Live AI on (free Gemini)' : 'On-device demo mode'}</span></div>
      <textarea className="input big" value={text} onChange={(e) => setText(e.target.value)} placeholder={CONFIG.inputPlaceholder} aria-label={CONFIG.inputLabel} rows={5}
        onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) go(); }} />
      <div className="row between"><MicButton onText={setText} />
        <button className="btn lg" disabled={!text.trim() || busy} onClick={() => go()}>{busy ? <><span className="spin" />Thinking…</> : <><Icon n="sparkle" />Get my answer</>}</button></div>
      {busy && <div className="thinking" aria-live="polite"><i /><i /><i /><span>Reading your question and preparing three clear steps…</span></div>}
    </div>
    <div className="chip-row"><span className="small muted">Or try a sample:</span>{CONFIG.samples.map((s) => <button key={s} className="chip" onClick={() => { setText(s); go(s); }}>{s}</button>)}</div>
  </div></div>;
}
