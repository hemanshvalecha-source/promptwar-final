import { Link } from 'react-router-dom';
import DroneHero from '../components/DroneHero';
import Icon from '../components/Icon';
import { clipFor } from '../lib/droneClips';
import { useScrollProgress } from '../lib/motion';
import { CONFIG } from '../config';

const clip = clipFor(CONFIG.droneTopic, CONFIG.droneAlt);
const alt = clipFor(CONFIG.droneTopic, CONFIG.droneAlt ? 0 : 1);
const DEMO = '/login?guest=1&next=%2Fapp%3Fdemo%3D1';

/** Sticky scroll story: CSS position:sticky + scroll progress (no GSAP pin). */
function Story() {
  const [ref, p] = useScrollProgress<HTMLElement>(); const n = CONFIG.story.length; const idx = Math.min(n - 1, Math.floor(p * n));
  const photos = [clip.poster, alt.poster, clip.poster];
  return <section ref={ref} className="story" style={{ height: `${n * 100 + 40}vh` }}>
    <div className="story-sticky">
      <div className="story-media">{CONFIG.story.map((_, i) => <img key={i} src={photos[i % photos.length]} alt="" className={i === idx ? 'on' : ''} style={{ transform: `scale(${1.12 - p * 0.1})` }} />)}<div className="story-shade" /></div>
      <div className="container story-text">
        {CONFIG.story.map((s, i) => <div key={i} className={`story-slide ${i === idx ? 'on' : i < idx ? 'past' : ''}`} aria-hidden={i !== idx}>
          <span className="eyebrow light">{s.kicker}</span><h2>{s.title}</h2><p>{s.text}</p>
        </div>)}
        <div className="story-bar"><i style={{ transform: `scaleX(${p})` }} /></div>
      </div>
    </div>
  </section>;
}

export default function Home() {
  return <>
    <DroneHero clip={clip}>
      <div className="container hero-in">
        <span className="eyebrow light">{CONFIG.city ? `Made in ${CONFIG.city}` : 'PromptWar 2026'}</span>
        <h1 className="hero-title">{CONFIG.tagline}</h1>
        <p className="hero-sub">{CONFIG.heroSub}</p>
        <div className="row"><Link className="btn lg white" to={DEMO}><Icon n="play" s={16} />Live demo</Link><Link className="btn lg glass" to="/how">How it works<Icon n="arrow" s={16} /></Link></div>
      </div>
    </DroneHero>

    <section className="section"><div className="container">
      <span className="eyebrow">How it works</span><h2>Four steps. Under a minute.</h2>
      <div className="grid g4">{CONFIG.steps.map((s, i) => <div key={i} className="card step"><span className="num">{i + 1}</span><h3>{s.title}</h3><p className="muted">{s.text}</p></div>)}</div>
    </div></section>

    <Story />

    <section className="section tinted"><div className="container split">
      <div className="photo parallax"><img src={alt.poster} alt={alt.alt} loading="lazy" /></div>
      <div><span className="eyebrow">Try it now</span><h2>See it work on a real question.</h2>
        <p className="lead">No sign-up. One tap opens a guest demo with sample questions ready to go.</p>
        <div className="chip-row">{CONFIG.samples.map((s) => <Link key={s} className="chip" to={`/login?guest=1&next=${encodeURIComponent('/app?q=' + encodeURIComponent(s))}`}>{s}</Link>)}</div>
        <Link className="btn lg" to={DEMO}><Icon n="sparkle" />Start the live demo</Link>
      </div>
    </div></section>
  </>;
}
