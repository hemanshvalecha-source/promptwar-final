// "Save the Narmada": example initiatives (proposals, not claims). Where an idea maps onto the model,
// the same engine reruns the reference storm and shows before/after litres. No invented statistics.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BANDS } from '../components/PhotoBand';
import { EVIDENCE, RESOURCES } from '../lib/evidence';
import { REFERENCE, applyUpgrade, simulate, type Scenario } from '../lib/engine';
import { fmt } from '../lib/runs';
import { useL } from '../lib/lang';
import { reduced } from '../lib/motion';

type Model = { run: (s: Scenario) => Scenario; assumption?: [string, string] } | null;
const IDEAS: { id: string; icon: string; en: string; hi: string; what: string; whatHi: string; model: Model }[] = [
  { id: 'inlets', icon: '🧹', en: 'Clear every inlet before the monsoon', hi: 'मानसून से पहले हर इनलेट साफ़ करें', what: 'Ward crews desilt drains and remove plastic from grates in May–June, so streets drain instead of flooding.', whatHi: 'मई–जून में वार्ड टीमें नालियों की गाद और जाली से प्लास्टिक हटाएँ, ताकि सड़कें डूबें नहीं।',
    model: { run: (s) => applyUpgrade(applyUpgrade(s, 'clear_school'), 'clear_market') } },
  { id: 'treat', icon: '🏭', en: 'More diversion and treatment capacity', hi: 'ज़्यादा डायवर्ज़न और ट्रीटमेंट क्षमता', what: 'Bigger diversion at the nala junction sends more of the monsoon flow to treatment instead of the river.', whatHi: 'नाला जंक्शन पर बड़ा डायवर्ज़न ज़्यादा पानी को नदी के बजाय ट्रीटमेंट तक भेजता है।',
    model: { run: (s) => applyUpgrade(s, 'diversion') } },
  { id: 'separate', icon: '🔀', en: 'Separate stormwater and sewage lines', hi: 'बरसाती पानी और सीवर की लाइन अलग करें', what: 'If sewage has its own pipe, rainwater in the drains is not mixed with it before it reaches the Narmada.', whatHi: 'सीवर की अलग पाइप हो तो बारिश का पानी नर्मदा पहुँचने से पहले उसमें नहीं मिलता।',
    model: { run: (s) => ({ ...s, backgroundLpm: 0 }), assumption: ['Model assumption: the 100 L/min of wastewater no longer enters the storm drain.', 'मॉडल अनुमान: 100 L/min गंदा पानी अब बरसाती नाली में नहीं आता।'] } },
  { id: 'green', icon: '🌳', en: 'Green buffers and retention ponds', hi: 'हरित पट्टी और जल-संचय तालाब', what: 'Trees, soft verges and small ponds soak up and hold rain, so less runs off the streets at once.', whatHi: 'पेड़, कच्ची पटरी और छोटे तालाब बारिश सोखते और रोकते हैं, जिससे एक साथ कम पानी बहता है।',
    model: { run: (s) => ({ ...s, streets: s.streets.map((t) => ({ ...t, runoff: +(t.runoff * 0.8).toFixed(3) })) }), assumption: ['Model assumption: 20% less runoff from each street.', 'मॉडल अनुमान: हर सड़क से 20% कम बहाव।'] } },
  { id: 'ghats', icon: '🪔', en: 'Ghat clean-ups and no dumping', hi: 'घाट सफ़ाई और कचरा न फेंकें', what: 'Community clean-up drives at ghats and bins near drains keep waste out of nalas that lead to the river.', whatHi: 'घाटों पर सामुदायिक सफ़ाई और नालों के पास कूड़ेदान कचरे को नदी तक जाने वाले नालों से दूर रखते हैं।', model: null },
  { id: 'report', icon: '📣', en: 'Citizens report blocked drains', hi: 'नागरिक बंद नालियों की सूचना दें', what: 'Every report of a blocked inlet is a chance to fix it before the next storm. That is what this app is for.', whatHi: 'बंद इनलेट की हर सूचना अगली बारिश से पहले उसे ठीक करने का मौका है। यही इस ऐप का काम है।', model: null },
];

function Result({ m }: { m: NonNullable<Model> }) {
  const L = useL(); const r = useMemo(() => { const fb = simulate(REFERENCE), fa = simulate(m.run(REFERENCE)); const b = fb[fb.length - 1], a = fa[fa.length - 1]; return { b, a }; }, [m]);
  const row = (k: string, b: number, a: number, unit = ' L', goodDown = true) => { const better = goodDown ? a < b : a > b; return <div className="nm-row"><span>{k}</span><b className="tnum">{fmt(b)}{unit} → <span className={a === b ? '' : better ? 'ok' : 'warn'}>{fmt(a)}{unit}</span></b></div>; };
  return <div className="nm-result">
    {row(L('Water left on streets', 'सड़कों पर पानी'), r.b.ponded, r.a.ponded)}
    {row(L('Flooded model streets', 'डूबी मॉडल सड़कें'), r.b.flooded, r.a.flooded, '')}
    {row(L('Sent to treatment', 'ट्रीटमेंट तक'), r.b.cumDiverted, r.a.cumDiverted, ' L', false)}
    {row(L('Untreated to the river', 'बिना ट्रीटमेंट नदी में'), r.b.cumBypass, r.a.cumBypass)}
    <p className="tiny muted">{L('Reference model storm, 60 mm/hr for 10 min, three model streets. Synthetic litres, not measurements.', 'संदर्भ मॉडल बारिश, 60 mm/घंटा, 10 मिनट, तीन मॉडल सड़कें। काल्पनिक लीटर, माप नहीं।')}{m.assumption && <> {L(...m.assumption)}</>}</p>
  </div>;
}

export default function Narmada() {
  const L = useL(); const b = BANDS.river; const [open, setOpen] = useState<string | null>('inlets');
  const ev = EVIDENCE.filter((e) => e.id === 'sharma2018' || e.id === 'jmc2025');
  return <div className="nm">
    <section className="nm-hero">
      <img className="nm-media" src={b.poster} alt="" />{!reduced() && <video className="nm-media" src={b.video} poster={b.poster} autoPlay muted loop playsInline />}
      <div className="nm-shade" />
      <div className="container nm-hero-in"><span className="eyebrow">{L('Example page · ideas, not official plans', 'उदाहरण पेज · सुझाव, आधिकारिक योजना नहीं')}</span>
        <h1 className="nm-title"><em>{L('Narmada bachao,', 'नर्मदा बचाओ,')}</em><br />{L('one drain at a time.', 'एक-एक नाली से।')}</h1>
        <p className="lead">{L('Monsoon water that leaves our streets ends up in the river. Here are six ideas that could help, and what the model says about the ones it can test.', 'हमारी सड़कों से निकला मानसूनी पानी नदी में पहुँचता है। यहाँ छह सुझाव हैं, और जिन्हें मॉडल परख सकता है उनके नतीजे।')}</p>
        <div className="row"><a className="btn lg" href="#ideas">{L('See the ideas', 'सुझाव देखें')}</a><Link className="btn lg glass" to="/river">{L('Follow the water first', 'पहले पानी का रास्ता देखें')}</Link></div></div>
      <a className="pband-credit" href={b.href} target="_blank" rel="noreferrer">{b.place} · {b.credit}</a>
    </section>

    <section className="section" id="ideas"><div className="container wide">
      <span className="eyebrow">{L('Six initiatives', 'छह पहल')}</span><h2 className="h-lg">{L('What could protect the Narmada in the monsoon?', 'मानसून में नर्मदा को क्या बचा सकता है?')}</h2>
      <div className="nm-grid">{IDEAS.map((x, i) => <article key={x.id} className={`card nm-card ${open === x.id ? 'open' : ''}`}>
        <div className="nm-top"><span className="nm-ico" aria-hidden>{x.icon}</span><span className="nm-num">0{i + 1}</span></div>
        <h3>{L(x.en, x.hi)}</h3><p className="muted">{L(x.what, x.whatHi)}</p>
        {x.model ? <>{open === x.id ? <Result m={x.model} /> : null}
          <div className="row tight"><button className="btn sm" onClick={() => setOpen(open === x.id ? null : x.id)}>{open === x.id ? L('Hide result', 'नतीजा छिपाएँ') : L('Test it in the model', 'मॉडल में परखें')}</button>
            {(x.id === 'inlets' || x.id === 'treat') && <Link className="btn sm soft" to="/compare">{L('Open in Compare', 'तुलना में खोलें')}</Link>}{x.id === 'green' && <Link className="btn sm soft" to="/city">{L('See it in 3D', '3D में देखें')}</Link>}</div></>
          : <div className="row tight"><span className="pill">{L('Not modelled', 'मॉडल में नहीं')}</span>{x.id === 'report' && <Link className="btn sm" to="/report">{L('Report a hazard', 'खतरे की सूचना दें')}</Link>}</div>}
      </article>)}</div>
      <p className="tiny muted" style={{ marginTop: 14 }}>{L('These are proposals for discussion, not claims about what Jabalpur has done or will do.', 'ये चर्चा के लिए सुझाव हैं, जबलपुर ने क्या किया या करेगा इसके दावे नहीं।')}</p>
    </div></section>

    <section className="section tinted"><div className="container wide nm-two">
      <div><span className="eyebrow">{L('Why it matters', 'यह क्यों ज़रूरी है')}</span><h2>{L('What published sources say', 'प्रकाशित स्रोत क्या कहते हैं')}</h2>
        {ev.map((e) => <a key={e.id} className="card nm-ev" href={e.url} target="_blank" rel="noreferrer"><b>{e.place}</b><p>{L(e.finding, e.findingHi)}</p><span className="tiny muted">{e.publisher} · {e.date}</span></a>)}</div>
      <div><span className="eyebrow">{L('Real links', 'असली लिंक')}</span><h2>{L('Where to learn more or get help', 'और जानें या मदद लें')}</h2>
        <div className="stack">
          {[['Namami Gange programme (national river mission, Ganga basin) · india.gov.in', 'नमामि गंगे कार्यक्रम (राष्ट्रीय नदी मिशन, गंगा बेसिन) · india.gov.in', 'https://www.india.gov.in/spotlight/namami-gange-programme'],
            ['Madhya Pradesh Pollution Control Board · monitoring activities (india.gov.in)', 'मध्य प्रदेश प्रदूषण नियंत्रण बोर्ड · निगरानी गतिविधियाँ (india.gov.in)', 'https://www.india.gov.in/pollution-monitoring-activities-madhya-pradesh-pollution-control-board'],
            ...RESOURCES.map((r) => [r.en, r.hi, r.url])].map(([en, hi, url]) => <a key={url} className="card nm-link" href={url} target="_blank" rel="noreferrer">{L(en, hi)} <span aria-hidden>↗</span></a>)}
        </div></div>
    </div></section>
  </div>;
}
