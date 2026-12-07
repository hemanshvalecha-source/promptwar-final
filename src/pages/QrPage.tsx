// /qr – printable "scan to try" card for judges and posters. Opens the guest live demo.
import Icon from '../components/Icon';
import { QR } from '../components/Share';
import { Logo } from '../components/Shell';
import { CONFIG } from '../config';

export default function QrPage() {
  const url = `${location.origin}/login?guest=1&next=${encodeURIComponent('/app?demo=1')}`;
  return <div className="page"><div className="container center-col">
    <div className="card qr-card"><Logo /><h2>Scan to try {CONFIG.name}</h2><QR value={url} size={260} />
      <p className="small muted">Opens the live demo right away. No sign-up.</p><code className="small">{location.host}</code></div>
    <button className="btn noprint" onClick={() => print()}><Icon n="download" s={16} />Print this card</button>
  </div></div>;
}
