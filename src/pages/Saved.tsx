import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import { actions, useStore } from '../lib/store';

export default function Saved() {
  const list = useStore((s) => s.results);
  return <div className="page"><div className="container narrow">
    <div className="page-h"><span className="eyebrow">Saved</span><h1>Your answers</h1><p className="lead">Stored only on this device.</p></div>
    {!list.length && <div className="card pad-lg center"><h3>Nothing saved yet</h3><p className="muted">Ask your first question and it will appear here.</p><Link className="btn" to="/app"><Icon n="sparkle" />Ask now</Link></div>}
    <div className="stack">{list.map((r) => <div key={r.id} className="card row between">
      <Link to={`/result/${r.id}`} className="grow"><strong>{r.title}</strong><div className="small muted">{new Date(r.at).toLocaleString('en-IN')} · {r.source === 'ai' ? 'AI' : 'On-device'}</div></Link>
      <button className="btn ghost sm" onClick={() => actions.remove(r.id)} aria-label="Delete"><Icon n="trash" s={16} /></button>
    </div>)}</div>
  </div></div>;
}
