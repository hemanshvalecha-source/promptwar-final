// Magnifier lens that follows the mouse and shows the text under it at 1.8×.
// Light on purpose: it clones only the single text element under the pointer (once per element),
// never the whole page. Desktop / fine pointer only; off for touch, reduced motion, and over maps, 3D, video and inputs.
import { useEffect, useRef, useSyncExternalStore } from 'react';

const K = 'ms-mag'; const subs = new Set<() => void>();
let on = (() => { try { return localStorage.getItem(K) !== '0'; } catch { return true; } })();
export const magnifier = { toggle() { on = !on; try { localStorage.setItem(K, on ? '1' : '0'); } catch { /* */ } subs.forEach((f) => f()); } };
export const useMagnifier = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => on);
export const magnifierSupported = () => typeof matchMedia !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;

const S = 1.8, R = 85;
const TEXT = 'h1,h2,h3,h4,p,li,a,button,b,strong,em,span,small,label,td,th,summary,.pill,.eyebrow';
const SKIP = 'canvas,video,iframe,input,textarea,select,.leaflet-container,.sim3,.city3d,.jmap,.gmap,.fmap,.lens,.hstory-media,.modal-bg';

export default function Magnifier() {
  const enabled = useMagnifier(); const lens = useRef<HTMLDivElement>(null); const inner = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!enabled || !magnifierSupported()) return;
    const L = lens.current!, I = inner.current!; let cur: Element | null = null; let raf = 0; let mx = 0, my = 0;
    const hide = () => { L.style.opacity = '0'; cur = null; I.innerHTML = ''; };
    const paint = () => { raf = 0;
      const el = document.elementFromPoint(mx, my);
      if (!el || el.closest(SKIP) || el.closest('.mag-lens')) return hide();
      let t = el.closest(TEXT); if (t && (t.textContent || '').trim().length < 2) t = null;
      if (!t) return hide();
      // climb from tiny inline bits to the block that holds the line, so the clone has context
      const block = t.closest('h1,h2,h3,h4,p,li,td,th,label,button,a,.pill,.eyebrow,summary') || t;
      const r = block.getBoundingClientRect(); if (r.width > 900 || r.height > 400) return hide();
      if (block !== cur) { cur = block; const cs = getComputedStyle(block); const c = block.cloneNode(true) as HTMLElement;
        c.removeAttribute('id'); c.style.cssText = `margin:0;width:${r.width}px;font:${cs.font};color:${cs.color};letter-spacing:${cs.letterSpacing};text-align:${cs.textAlign};text-transform:${cs.textTransform};white-space:${cs.whiteSpace};padding:${cs.padding};`;
        c.classList.remove('ar', 'in'); I.innerHTML = ''; I.appendChild(c);
        let bg = 'transparent', n: Element | null = block; while (n && (bg === 'transparent' || bg === 'rgba(0, 0, 0, 0)')) { bg = getComputedStyle(n).backgroundColor; n = n.parentElement; }
        L.style.background = bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent' ? '#FBF6EC' : bg; }
      I.style.transform = `translate(${R - (mx - r.left) * S}px, ${R - (my - r.top) * S}px) scale(${S})`;
      L.style.transform = `translate(${mx - R}px, ${my - R}px)`; L.style.opacity = '1'; };
    const move = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(paint); };
    const scroll = () => { cur = null; if (!raf) raf = requestAnimationFrame(paint); };
    addEventListener('pointermove', move, { passive: true }); addEventListener('scroll', scroll, { passive: true }); document.addEventListener('pointerleave', hide);
    return () => { removeEventListener('pointermove', move); removeEventListener('scroll', scroll); document.removeEventListener('pointerleave', hide); cancelAnimationFrame(raf); hide(); };
  }, [enabled]);
  if (!enabled) return null;
  return <div className="mag-lens" ref={lens} aria-hidden><div className="mag-inner" ref={inner} /><span className="mag-glint" /></div>;
}
