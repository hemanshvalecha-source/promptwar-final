// Site-wide motion: staggered scroll reveals on every page, scroll progress bar, parallax photos and
// cursor glow on cards. Progressive enhancement: if anything fails, content simply shows. Off for reduced motion.
// Add data-noanim to any element that must never animate.
import { useEffect, useRef, useState } from 'react';

const SEL = ['.page-h > *', '.card', '.photo', '.section h2', '.section .lead', '.chip-row', '.tabs', '.step', '.link-card'].join(',');
const SKIP = '.drone-hero, .story, .modal, .nav, .toast, [data-noanim]';
export const reduced = () => document.documentElement.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useAutoMotion(key: string) {
  useEffect(() => {
    if (reduced() || !('IntersectionObserver' in window)) return;
    const root = document.getElementById('root'); if (!root) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.08, rootMargin: '0px 0px -30px' });
    const scan = () => {
      const counts = new Map<Element, number>();
      root.querySelectorAll<HTMLElement>(SEL).forEach((el) => {
        if (el.dataset.ar) return; el.dataset.ar = '1';
        if (el.closest(SKIP) || el.parentElement?.closest('.ar')) return;
        const p = el.parentElement!; const i = counts.get(p) || 0; counts.set(p, i + 1);
        el.style.setProperty('--ard', `${Math.min(i, 8) * 0.09}s`); // one after another
        el.classList.add('ar'); io.observe(el);
      });
    };
    let t = 0; const mo = new MutationObserver(() => { cancelAnimationFrame(t); t = requestAnimationFrame(scan); });
    scan(); mo.observe(root, { childList: true, subtree: true });
    const safety = setTimeout(() => root.querySelectorAll('.ar:not(.in)').forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); }), 2500);

    const bar = document.createElement('div'); bar.className = 'scrollbar-top'; document.body.appendChild(bar);
    let ticking = false;
    const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => {
      ticking = false; const y = scrollY; const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      root.querySelectorAll<HTMLElement>('.parallax img').forEach((img) => { const r = img.parentElement!.getBoundingClientRect(); img.style.transform = `translateY(${(r.top + r.height / 2 - innerHeight / 2) * -0.08}px) scale(1.15)`; });
    }); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const onMove = (e: PointerEvent) => { const c = (e.target as HTMLElement)?.closest?.('.card') as HTMLElement | null; if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--gx', `${e.clientX - r.left}px`); c.style.setProperty('--gy', `${e.clientY - r.top}px`); };
    addEventListener('pointermove', onMove, { passive: true });
    return () => { io.disconnect(); mo.disconnect(); clearTimeout(safety); cancelAnimationFrame(t); removeEventListener('scroll', onScroll); removeEventListener('pointermove', onMove); bar.remove(); };
  }, [key]);
}

/** Scroll-story progress 0..1 for a tall section with a CSS `position: sticky` child (no GSAP pin). */
export function useScrollProgress<T extends HTMLElement>() {
  const ref = useRef<T>(null); const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const tick = () => { const el = ref.current; if (el) { const r = el.getBoundingClientRect(); const total = r.height - innerHeight; setP(total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0); } raf = 0; };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); tick();
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);
  return [ref, p] as const;
}
