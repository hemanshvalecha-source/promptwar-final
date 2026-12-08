// Lightweight canvas rain. Drop count follows intensity (mm/hr). Pauses off-screen and for reduced motion.
import { useEffect, useRef } from 'react';
import { reduced } from '../lib/motion';

export default function Rain({ intensity, on = true, color = 'rgba(186, 230, 253, .55)', className = '' }: { intensity: number; on?: boolean; color?: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null); const iRef = useRef(intensity); iRef.current = on ? intensity : 0;
  useEffect(() => {
    const c = ref.current; if (!c || reduced()) return; const ctx = c.getContext('2d')!; let raf = 0; let vis = true;
    const drops: { x: number; y: number; v: number; l: number }[] = [];
    const size = () => { const r = c.getBoundingClientRect(); const d = Math.min(devicePixelRatio || 1, 1.5); c.width = r.width * d; c.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    size(); const ro = new ResizeObserver(size); ro.observe(c);
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf) raf = requestAnimationFrame(tick); }); io.observe(c);
    function tick() {
      raf = 0; if (!vis) return; const w = c!.clientWidth, h = c!.clientHeight; const want = Math.min(420, Math.round(iRef.current * 3.2 * (w / 900)));
      while (drops.length < want) drops.push({ x: Math.random() * w, y: Math.random() * -h, v: 7 + Math.random() * 6, l: 10 + Math.random() * 12 });
      drops.length = Math.min(drops.length, want);
      ctx.clearRect(0, 0, w, h); ctx.strokeStyle = color; ctx.lineWidth = 1.2; ctx.beginPath();
      for (const d of drops) { d.y += d.v; d.x -= d.v * 0.18; if (d.y > h) { d.y = -20; d.x = Math.random() * (w + 60); } ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * 0.18, d.y - d.l); }
      ctx.stroke(); raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, []);
  return <canvas ref={ref} className={`rain ${className}`} aria-hidden="true" />;
}
