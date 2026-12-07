// DroneHero: an autoplaying, muted, looping aerial video background (no scroll control, never hijacks scrolling).
// Reusable: <DroneHero clip={DELHI_DRONE}>…your hero content…</DroneHero>, or drop <DroneVideo clip={…} /> into any
// positioned section. Falls back to the poster image on reduced motion, low-data mode, Save-Data or slow networks,
// and pauses while off-screen or when the tab is hidden.
import { ReactNode, useEffect, useRef, useState } from 'react';

export interface DroneClip { sources: { src: string; width: number }[]; poster: string; credit: { text: string; href: string }; alt: string }

/** Pexels video 31948241 "Aerial View of Urban Landscape in New Delhi" by Shantanu Kumar. Pexels License (free to use, no attribution required; credited anyway). */
export const DELHI_DRONE: DroneClip = {
  sources: [
    { width: 960, src: 'https://videos.pexels.com/video-files/31948241/13612005_960_540_30fps.mp4' },
    { width: 1280, src: 'https://videos.pexels.com/video-files/31948241/13612006_1280_720_30fps.mp4' },
    { width: 1920, src: 'https://videos.pexels.com/video-files/31948241/13612007_1920_1080_30fps.mp4' },
  ],
  poster: 'https://images.pexels.com/videos/31948241/architecture-building-city-cityscape-31948241.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1600&h=900',
  credit: { text: 'Drone footage: Shantanu Kumar / Pexels', href: 'https://www.pexels.com/video/aerial-view-of-urban-landscape-in-new-delhi-31948241/' },
  alt: 'Drone shot flying over New Delhi at dusk',
};

const slowNet = () => { const c = (navigator as any).connection; return Boolean(c && (c.saveData || /(^|-)2g|3g/.test(c.effectiveType || ''))); };

export function DroneVideo({ clip, still = false, className = '' }: { clip: DroneClip; still?: boolean; className?: string }) {
  const v = useRef<HTMLVideoElement>(null); const [ready, setReady] = useState(false);
  const rm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const usePoster = still || rm || slowNet() || document.documentElement.classList.contains('rm') || document.documentElement.classList.contains('lowdata');
  // Pick the smallest file that still looks sharp on this screen (CSS px x DPR, capped at 1920).
  const want = Math.min(1920, (typeof innerWidth !== 'undefined' ? innerWidth : 1280) * Math.min(devicePixelRatio || 1, 1.5));
  const src = (clip.sources.find((s) => s.width >= want) || clip.sources[clip.sources.length - 1]).src;
  useEffect(() => {
    const el = v.current; if (!el || usePoster) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !document.hidden) el.play().catch(() => {}); else el.pause(); }, { threshold: 0.05 });
    const vis = () => (document.hidden ? el.pause() : el.play().catch(() => {}));
    io.observe(el); document.addEventListener('visibilitychange', vis);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', vis); };
  }, [usePoster]);
  return <div className={`drone ${ready ? 'ready' : ''} ${className}`} role="img" aria-label={clip.alt}>
    <img className="drone-poster" src={clip.poster} alt="" />
    {!usePoster && <video ref={v} src={src} poster={clip.poster} autoPlay muted loop playsInline preload="auto" disablePictureInPicture aria-hidden="true" tabIndex={-1}
      onPlaying={() => setReady(true)} onError={() => setReady(false)} />}
    <a className="drone-credit" href={clip.credit.href} target="_blank" rel="noreferrer">{clip.credit.text}</a>
  </div>;
}

export default function DroneHero({ clip, children, className = '' }: { clip: DroneClip; children: ReactNode; className?: string }) {
  return <section className={`drone-hero ${className}`}><DroneVideo clip={clip} /><div className="drone-shade" /><div className="drone-content">{children}</div></section>;
}
