// Lively hero rain, one canvas: angled streaks in 3 depth layers, water drops sliding down the "glass",
// little splash rings along the bottom, and a soft lightning flash now and then. Plus an optional rain sound
// made in the browser (filtered noise, no audio file), off by default. Pauses off-screen; static for reduced motion.
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { reduced } from '../lib/motion';

type Streak = { x: number; y: number; v: number; l: number; z: number };
type Glass = { x: number; y: number; r: number; v: number; trail: number };
type Splash = { x: number; y: number; t: number };
const LAYERS = [{ n: 70, v: 6, l: 10, w: 0.8, a: 0.22 }, { n: 50, v: 10, l: 18, w: 1.2, a: 0.35 }, { n: 22, v: 15, l: 30, w: 1.8, a: 0.5 }];
const WIND = 0.22;

export function HeroRain({ tint = '13, 110, 90' }: { tint?: string }) {
  const ref = useRef<HTMLCanvasElement>(null); const flash = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c || reduced()) return; const ctx = c.getContext('2d')!;
    let w = 0, h = 0, raf = 0, vis = true; const small = innerWidth < 760;
    const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    size(); const ro = new ResizeObserver(size); ro.observe(c);
    const streaks: Streak[] = LAYERS.flatMap((L, z) => Array.from({ length: Math.round(L.n * (small ? 0.5 : 1)) }, () => ({ x: Math.random() * (w + 200), y: Math.random() * h, v: L.v * (0.8 + Math.random() * 0.4), l: L.l * (0.8 + Math.random() * 0.5), z })));
    const glass: Glass[] = []; const splashes: Splash[] = [];
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf) raf = requestAnimationFrame(tick); }); io.observe(c);
    let nextFlash = performance.now() + 5000 + Math.random() * 5000;
    function tick(now: number) {
      raf = 0; if (!vis) return; ctx.clearRect(0, 0, w, h);
      // streaks, far to near
      LAYERS.forEach((L, z) => { ctx.strokeStyle = `rgba(${tint}, ${L.a})`; ctx.lineWidth = L.w; ctx.beginPath();
        for (const s of streaks) { if (s.z !== z) continue; s.y += s.v; s.x -= s.v * WIND;
          if (s.y > h) { if (z === 2 && Math.random() < 0.5) splashes.push({ x: s.x, y: h - 6 - Math.random() * 30, t: 0 }); s.y = -s.l; s.x = Math.random() * (w + 200); }
          ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + s.l * WIND, s.y - s.l); }
        ctx.stroke(); });
      // splash rings
      for (let i = splashes.length - 1; i >= 0; i--) { const p = splashes[i]; p.t += 0.05; if (p.t >= 1) { splashes.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(${tint}, ${0.45 * (1 - p.t)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(p.x, p.y, 3 + p.t * 14, 1 + p.t * 3.5, 0, 0, Math.PI * 2); ctx.stroke(); }
      // drops on the glass: appear, rest, then slide down leaving a short trail
      if (glass.length < (small ? 5 : 11) && Math.random() < 0.04) glass.push({ x: Math.random() * w, y: Math.random() * h * 0.7, r: 3 + Math.random() * 5, v: 0, trail: 0 });
      for (let i = glass.length - 1; i >= 0; i--) { const g = glass[i];
        if (g.v === 0 && Math.random() < 0.008) g.v = 0.6 + Math.random() * 1.6; g.y += g.v; if (g.v) g.trail = Math.min(70, g.trail + g.v);
        if (g.y - g.trail > h) { glass.splice(i, 1); continue; }
        if (g.trail) { const gr = ctx.createLinearGradient(g.x, g.y - g.trail, g.x, g.y); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,.35)'); ctx.strokeStyle = gr; ctx.lineWidth = g.r * 0.7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(g.x, g.y - g.trail); ctx.lineTo(g.x, g.y); ctx.stroke(); }
        const rg = ctx.createRadialGradient(g.x - g.r * 0.35, g.y - g.r * 0.35, g.r * 0.1, g.x, g.y, g.r);
        rg.addColorStop(0, 'rgba(255,255,255,.95)'); rg.addColorStop(0.5, 'rgba(255,255,255,.35)'); rg.addColorStop(1, `rgba(${tint}, .35)`);
        ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(g.x, g.y, g.r * 0.85, g.r, 0, 0, Math.PI * 2); ctx.fill(); }
      // lightning, gentle and rare
      if (now > nextFlash && flash.current) { flash.current.classList.remove('go'); void flash.current.offsetWidth; flash.current.classList.add('go'); nextFlash = now + 9000 + Math.random() * 9000; }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [tint]);
  return <><canvas ref={ref} className="rain hero-rain" aria-hidden="true" /><div ref={flash} className="lightning" aria-hidden="true" /></>;
}

/** Rain sound made on the fly: brown-ish noise through filters. Off until the user taps. */
export function RainSound() {
  const [on, setOn] = useState(false); const ac = useRef<AudioContext | null>(null); const gain = useRef<GainNode | null>(null);
  useEffect(() => () => { ac.current?.close(); }, []);
  const toggle = async () => {
    if (!ac.current) {
      const A = new (window.AudioContext || (window as any).webkitAudioContext)(); ac.current = A;
      const buf = A.createBuffer(1, A.sampleRate * 3, A.sampleRate); const d = buf.getChannelData(0); let last = 0;
      for (let i = 0; i < d.length; i++) { const wn = Math.random() * 2 - 1; last = (last + 0.04 * wn) / 1.04; d[i] = last * 3.2 + wn * 0.08; }
      const src = A.createBufferSource(); src.buffer = buf; src.loop = true;
      const hp = A.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 300; const lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;
      const g = A.createGain(); g.gain.value = 0; gain.current = g; src.connect(hp).connect(lp).connect(g).connect(A.destination); src.start();
    }
    const A = ac.current!; await A.resume(); const next = !on; gain.current!.gain.setTargetAtTime(next ? 0.32 : 0, A.currentTime, 0.4); setOn(next);
  };
  return <button className={`sound-ico ${on ? 'on' : ''}`} onClick={toggle} aria-pressed={on} aria-label={on ? 'Turn rain sound off' : 'Play rain sound'} title={on ? 'Rain sound on' : 'Play rain sound'}><Icon n="volume" s={17} /></button>;
}

/** Headline whose words fall in like drops, one after another. */
export function DropTitle({ text, className = '' }: { text: string; className?: string }) {
  return <h1 className={`drop-title ${className}`} aria-label={text}>{text.split(' ').map((wd, i) => <span key={i} aria-hidden="true" style={{ animationDelay: `${0.15 + i * 0.12}s` }}>{wd}&nbsp;</span>)}</h1>;
}
