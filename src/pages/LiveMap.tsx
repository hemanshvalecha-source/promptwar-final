// Real Google Maps view of Jabalpur (key-free embed). Places open in Google Maps.
import { useState } from 'react';
import { useL } from '../lib/lang';

const PLACES = [
  { q: 'Jabalpur, Madhya Pradesh', en: 'Jabalpur city', hi: 'जबलपुर शहर', z: 13 },
  { q: 'Gwarighat, Jabalpur', en: 'Gwarighat (Narmada)', hi: 'ग्वारीघाट (नर्मदा)', z: 15 },
  { q: 'Khandari, Jabalpur', en: 'Khandari area', hi: 'खंदारी क्षेत्र', z: 15 },
  { q: 'Bhedaghat, Jabalpur', en: 'Bhedaghat', hi: 'भेड़ाघाट', z: 14 },
];

export default function LiveMap() {
  const L = useL(); const [i, setI] = useState(0); const [sat, setSat] = useState(false); const p = PLACES[i];
  const src = `https://maps.google.com/maps?q=${encodeURIComponent(p.q)}&t=${sat ? 'k' : 'm'}&z=${p.z}&output=embed`;
  return <div className="page"><div className="container wide">
    <div className="page-h"><span className="eyebrow">{L('Live Map', 'लाइव नक्शा')}</span><h1 className="h-lg">{L('Jabalpur on Google Maps', 'Google Maps पर जबलपुर')}</h1>
      <p className="lead">{L('The real city, the real river. Zoom in to see drains, nalas and the Narmada. Use it next to the model.', 'असली शहर, असली नदी। नाले और नर्मदा देखने के लिए ज़ूम करें। मॉडल के साथ इसे देखें।')}</p></div>
    <div className="row" style={{ marginBottom: 12 }}>
      <div className="seg">{PLACES.map((x, k) => <button key={x.q} className={k === i ? 'on' : ''} onClick={() => setI(k)}>{L(x.en, x.hi)}</button>)}</div>
      <div className="seg"><button className={!sat ? 'on' : ''} onClick={() => setSat(false)}>{L('Map', 'नक्शा')}</button><button className={sat ? 'on' : ''} onClick={() => setSat(true)}>{L('Satellite', 'सैटेलाइट')}</button></div>
      <a className="btn soft sm" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.q)}`} target="_blank" rel="noreferrer">{L('Open in Google Maps', 'Google Maps में खोलें')}</a>
    </div>
    <div className="card gmap"><iframe key={src} title={L('Google Map of ', 'Google नक्शा: ') + p.q} src={src} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /></div>
    <p className="small muted">{L('Map data © Google. Flood colours and pins elsewhere in this app are from the model, not drawn on this live map.', 'नक्शा डेटा © Google. इस ऐप में बाढ़ के रंग और पिन मॉडल से हैं, इस लाइव नक्शे पर नहीं।')}</p>
  </div></div>;
}
