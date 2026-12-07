import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import { CONFIG } from '../config';
import { clipFor } from '../lib/droneClips';

export default function How() {
  const c = clipFor(CONFIG.droneTopic, CONFIG.droneAlt ? 0 : 1);
  return <div className="page"><div className="container">
    <div className="page-h"><span className="eyebrow">How it works</span><h1>From question to action in four steps</h1><p className="lead">{CONFIG.heroSub}</p></div>
    <div className="split">
      <ol className="timeline">{CONFIG.steps.map((s, i) => <li key={i} className="card step"><span className="num">{i + 1}</span><div><h3>{s.title}</h3><p>{s.text}</p></div></li>)}</ol>
      <div className="photo parallax tall"><img src={c.poster} alt={c.alt} loading="lazy" /></div>
    </div>
    <div className="grid g3">
      <div className="card pad-lg"><h3>Free AI</h3><p className="muted">Uses Google Gemini's free tier on the server. Your key is never in the browser.</p></div>
      <div className="card pad-lg"><h3>Works offline too</h3><p className="muted">If AI is unreachable, an on-device engine still gives clear, labelled next steps.</p></div>
      <div className="card pad-lg"><h3>Private by default</h3><p className="muted">Answers stay on your device. The mic opens only when you tap Speak.</p></div>
    </div>
    <div className="center"><Link className="btn lg" to="/login?guest=1&next=%2Fapp%3Fdemo%3D1"><Icon n="play" s={16} />Try the live demo</Link></div>
  </div></div>;
}
