import { PhotoStrip } from '../components/PhotoBand';
import type React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import { RainSound } from '../components/HeroRain';
import LensHero from '../components/LensHero';
import { DRONE_CLIPS } from '../lib/droneClips';
import { useScrollProgress } from '../lib/motion';
import { useL } from '../lib/lang';
import { CONFIG } from '../config';
import { REFERENCE, applyUpgrade, simulate } from '../lib/engine';
import { fmt } from '../lib/runs';

/** Real numbers from the same engine: reference storm at minute 10, baseline vs clearing the School Lane inlet. */
function DrainPreview() {
  const L = useL(); const b = simulate(REFERENCE)[9]; const a = simulate(applyUpgrade(REFERENCE, 'clear_school'))[9];
  return <div className="preview card pad"><span className="pill">{L('Sample model run · 60 mm/hr for 10 min', 'नमूना मॉडल रन · 60 mm/घंटा, 10 मिनट')}</span>
    <div className="grid2"><div><span className="small muted">{L('Clear the School Lane inlet: water left on streets', 'स्कूल लेन इनलेट साफ़: सड़कों पर पानी')}</span><b className="tnum">{fmt(b.ponded)} → {fmt(a.ponded)} L</b></div>
      <div><span className="small muted">{L('…but mixed flow bypassing treatment', '…पर बिना ट्रीटमेंट मिश्रित पानी')}</span><b className="tnum warn">{fmt(b.cumBypass)} → {fmt(a.cumBypass)} L</b></div></div>
    <p className="tiny muted">{L('A drier street and a cleaner river are two different outcomes. Try it yourself.', 'सूखी सड़क और साफ़ नदी दो अलग नतीजे हैं। खुद आज़माएँ।')}</p></div>;
}

import type { DroneClip } from '../components/DroneHero';
/** Pexels video 30372385 "Aerial View of River in Indian Monsoon" by Nitin Khajotia: drone flies forward along a
 *  monsoon river through green fields. Pexels License (free to use); credited anyway. 540p + 720p only for speed. */
const hero: DroneClip = {
  sources: [
    { width: 1152, src: 'https://videos.pexels.com/video-files/30372385/13017167_1152_540_24fps.mp4' },
    { width: 1536, src: 'https://videos.pexels.com/video-files/30372385/13017168_1536_720_24fps.mp4' },
  ],
  poster: 'https://images.pexels.com/videos/30372385/clouds-dam-drone-video-hydro-electric-30372385.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1600&h=900',
  credit: { text: 'Drone footage: Nitin Khajotia / Pexels', href: 'https://www.pexels.com/video/aerial-view-of-river-in-indian-monsoon-30372385/' },
  alt: 'Drone flying along a wide monsoon river through green fields in India',
};
const STORY_PHOTOS = [DRONE_CLIPS.disaster[0], DRONE_CLIPS.traffic[0], DRONE_CLIPS.water[0]];
const STORY_HI = [
  { kicker: 'बारिश', title: 'शहर पर आसमान खुल जाता है।', text: 'कुछ घंटों की तेज़ मानसूनी बारिश, ऐसी छतों और सड़कों पर जो पानी सोख नहीं पातीं।' },
  { kicker: 'सड़क', title: 'एक बंद नाली तय करती है कौन डूबेगा।', text: 'एक नाली में पॉलीथीन और मिट्टी पूरी गली के घरों में पानी भर सकती है।' },
  { kicker: 'नदी', title: 'हर बूँद कहीं न कहीं पहुँचती है।', text: 'नालियाँ नालों में जाती हैं, और नाले नर्मदा में।' },
];
const clamp = (x: number) => Math.min(1, Math.max(0, x));

/** Sticky hero: the drone video zooms and fades as you scroll, and the Rain → Street → River cards float in. */
function HeroStory() {
  const L = useL(); const [ref, p] = useScrollProgress<HTMLElement>();
  const textOut = clamp(p / 0.22); const vid = clamp((p - 0.05) / 0.45);
  const card = (i: number) => clamp((p - (0.3 + i * 0.13)) / 0.16);
  // Gentle mouse parallax: the scene drifts a few pixels against the pointer (desktop only).
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => { if (e.pointerType !== 'mouse') return; const el = e.currentTarget;
    el.style.setProperty('--mx', String((e.clientX / innerWidth - 0.5).toFixed(3))); el.style.setProperty('--my', String((e.clientY / innerHeight - 0.5).toFixed(3))); };
  return <section ref={ref} className="hstory">
    <div className="hstory-sticky" onPointerMove={onMove}>
      <div className="hstory-media" style={{ transform: `scale(${1 + vid * 0.35})`, opacity: 1 - vid * 0.82 }}>
        <div className="hstory-par"><LensHero clip={hero} /></div>
      </div>
      <div className="hstory-tint" />
      <div className="container hero-in hstory-text" style={{ opacity: 1 - textOut, transform: `translateY(${-textOut * 60}px)`, pointerEvents: textOut > 0.6 ? 'none' : undefined }}>
        <span className="simtag"><i />{L('Simulation · sample data', 'सिमुलेशन · नमूना डेटा')}</span>
        <h1 className="lux-title" aria-label={CONFIG.taglineHi}>
          <span className="lux-serif" aria-hidden="true">{'Jab baarish aaye,'.split(' ').map((w, i) => <span key={i} style={{ animationDelay: `${0.2 + i * 0.12}s` }}>{w}&nbsp;</span>)}</span>
          <span className="lux-sans" aria-hidden="true">{'Jabalpur tayyar rahe.'.split(' ').map((w, i) => <span key={i} style={{ animationDelay: `${0.6 + i * 0.12}s` }}>{w}&nbsp;</span>)}</span>
        </h1>
        <p className="lux-en">{CONFIG.tagline}</p>
        <p className="lux-sub">{L('Where does Jabalpur’s rainwater go? Report a blocked drain, run a model storm, and follow the water to the Narmada.', 'जबलपुर का बारिश का पानी कहाँ जाता है? बंद नाली की सूचना दें, मॉडल बारिश चलाएँ, और पानी के पीछे नर्मदा तक चलें।')}</p>
        <div className="row">
          <Link className="btn lg" to="/simulator?demo=1"><Icon n="play" s={16} />{L('Run a storm', 'सिमुलेशन चलाएँ')}</Link>
          <Link className="btn lg ghost-dark" to="/report"><Icon n="plus" s={16} />{L('Report a hazard', 'खतरे की सूचना दें')}</Link>
        </div>
      </div>
      <div className="container hstory-cards" aria-hidden={p < 0.3}>
        {CONFIG.story.map((s0, i) => { const s = L('en', 'hi') === 'hi' ? STORY_HI[i] : s0; const k = card(i); const ph = STORY_PHOTOS[i];
          return <article key={i} className="scard" style={{ opacity: k, transform: `translateY(${(1 - k) * 70}px) scale(${0.92 + k * 0.08})` }}>
            <div className="scard-img"><img src={ph.poster} alt={ph.alt} loading="lazy" /><span className="scard-step">{i + 1}</span></div>
            <div className="scard-body"><span className="eyebrow">{s.kicker}</span><h3>{s.title}</h3><p className="muted">{s.text}</p></div>
            <a className="scard-credit" href={ph.credit.href} target="_blank" rel="noreferrer">{ph.credit.text}</a>
          </article>; })}
      </div>
      <div className="hstory-sound"><RainSound /></div>
      <div className="hstory-hint" style={{ opacity: 1 - clamp(p / 0.1) }}><span />{L('Scroll', 'नीचे स्क्रॉल करें')}</div>
    </div>
  </section>;
}

export default function Home() {
  const L = useL();
  return <>
    <HeroStory />
    <section className="section strip-sec"><div className="container wide">
      <span className="eyebrow">{L('The monsoon, from above', 'ऊपर से मानसून')}</span><h2>{L('Water always finds a way. Our job is to know where it goes.', 'पानी अपना रास्ता बना ही लेता है। हमें बस पता होना चाहिए वह कहाँ जाता है।')}</h2>
      <PhotoStrip />
    </div></section>
    <section className="section"><div className="container">
      <span className="eyebrow">{L('How it works', 'कैसे काम करता है')}</span><h2>{L('Four steps, about two minutes.', 'चार कदम, लगभग दो मिनट।')}</h2>
      <div className="grid g4">{CONFIG.steps.map((s0, i) => { const s = L('en', 'hi') === 'hi' ? s0.hi : s0;
        return <div key={i} className="card step"><span className="num">{i + 1}</span><h3>{s.title}</h3><p className="muted">{s.text}</p></div>; })}</div>
    </div></section>

    <section className="section tinted"><div className="container split">
      <div className="photo parallax"><img src={DRONE_CLIPS.water[0].poster} alt={DRONE_CLIPS.water[0].alt} loading="lazy" /></div>
      <div><span className="eyebrow">{L('Sadak se paani toh nikal gaya…', 'सड़क से पानी तो निकल गया…')}</span>
        <h2>{L('…par gaya kahaan?', '…पर गया कहाँ?')}</h2>
        <p className="lead">{L('When a street drains, the water does not disappear. It travels through nalas toward the Narmada. Monsoon Shield shows both halves of the story: the street that floods, and the river that receives it.',
          'जब सड़क से पानी निकलता है तो वह गायब नहीं होता। वह नालों से होकर नर्मदा की ओर जाता है। मानसून शील्ड दोनों हिस्से दिखाता है: डूबती सड़क, और वह नदी जहाँ पानी पहुँचता है।')}</p>
        <DrainPreview />
        <div className="row"><Link className="btn lg" to="/simulator?demo=1"><Icon n="play" s={16} />{L('Run a storm', 'सिमुलेशन चलाएँ')}</Link>
          <Link className="btn lg soft" to="/river">{L('Follow the water', 'पानी का रास्ता देखें')}</Link></div>
        <p className="tiny muted">{L('Photo: a river bridge from above (Yamuna, via Pexels), used for illustration.', 'फ़ोटो: ऊपर से नदी का पुल (यमुना, Pexels), केवल उदाहरण के लिए।')}</p>
      </div>
    </div></section>
  </>;
}
