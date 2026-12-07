// MicButton: speech-to-text (Hindi or English). ReadAloud + VoiceToggle: female/male read-aloud.
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { createRecognizer, pickVoice, speak, speechSupported, stopSpeaking, ttsSupported, warmVoices, codeFor } from '../lib/speech';
import { actions, useStore } from '../lib/store';

export function MicButton({ onText }: { onText: (t: string) => void }) {
  const lang = useStore((s) => s.lang); const [on, setOn] = useState(false); const [err, setErr] = useState('');
  const rec = useRef<any>(null); const base = useRef('');
  useEffect(() => () => { try { rec.current?.stop(); } catch { /* */ } }, []);
  if (!speechSupported()) return <span className="tiny muted">Voice typing needs Chrome or Edge.</span>;
  const start = () => {
    setErr(''); base.current = '';
    const r = createRecognizer(lang, (f, i) => onText((f + ' ' + i).trim()), () => setOn(false), (e) => { if (e === 'not-allowed') setErr('Microphone permission was denied. Allow it in the address bar, or type instead.'); setOn(false); });
    if (!r) return; rec.current = r; try { r.start(); setOn(true); } catch { /* already started */ }
  };
  const stop = () => { try { rec.current?.stop(); } catch { /* */ } setOn(false); };
  return <span className="mic-wrap">
    <button type="button" className={`btn mic ${on ? 'live' : 'soft'}`} onClick={on ? stop : start} aria-pressed={on}>
      <Icon n={on ? 'stop' : 'mic'} />{on ? 'Stop' : lang === 'hi' ? 'बोलिए' : 'Speak'}
    </button>
    {on && <span className="rec"><i />Listening…</span>}{err && <span className="tiny err">{err}</span>}
  </span>;
}

export function VoiceToggle() {
  const g = useStore((s) => s.voice); const lang = useStore((s) => s.lang); const [note, setNote] = useState('');
  useEffect(() => { let ok = true; warmVoices().then(() => { if (!ok) return; const { voice, matched } = pickVoice(codeFor(lang), g); setNote(voice && !matched ? `No ${g} voice installed for this language, so the pitch is adjusted.` : ''); }); return () => { ok = false; }; }, [g, lang]);
  if (!ttsSupported()) return null;
  return <span className="vt"><span className="seg" role="radiogroup" aria-label="Reading voice">
    {(['female', 'male'] as const).map((k) => <button key={k} role="radio" aria-checked={g === k} className={g === k ? 'on' : ''} onClick={() => actions.setVoice(k)}>{k === 'female' ? 'Female' : 'Male'}</button>)}
  </span>{note && <span className="tiny muted">{note}</span>}</span>;
}

export function ReadAloud({ text }: { text: string }) {
  const lang = useStore((s) => s.lang); const g = useStore((s) => s.voice); const [on, setOn] = useState(false);
  useEffect(() => () => stopSpeaking(), []);
  if (!ttsSupported()) return null;
  return <button className="btn soft" onClick={() => (on ? (stopSpeaking(), setOn(false)) : speak(text, lang, g, { start: () => setOn(true), end: () => setOn(false) }))}>
    <Icon n={on ? 'stop' : 'volume'} />{on ? 'Stop' : 'Read aloud'}
  </button>;
}

export function LangToggle() {
  const lang = useStore((s) => s.lang);
  return <span className="seg" role="radiogroup" aria-label="Language">
    {(['en', 'hi'] as const).map((k) => <button key={k} role="radio" aria-checked={lang === k} className={lang === k ? 'on' : ''} onClick={() => actions.setLang(k)}>{k === 'en' ? 'English' : 'हिन्दी'}</button>)}
  </span>;
}
