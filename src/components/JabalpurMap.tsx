// Real map of Jabalpur (OpenStreetMap tiles via Leaflet). Tap to drop a pin; "Use my location" is rounded to ~100 m.
import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export interface GeoPin { id: string; lat: number; lng: number; label: string; color: string }
const round = (n: number) => Math.round(n * 1000) / 1000; // ~100 m: enough to find the drain, not a doorstep
const dot = (c: string, big = false) => L.divIcon({ className: '', html: `<div class="jmk${big ? ' big' : ''}" style="--c:${c}"></div>`, iconSize: [big ? 26 : 18, big ? 26 : 18], iconAnchor: [big ? 13 : 9, big ? 13 : 9] });

export default function JabalpurMap({ value, onPick, pins, L: t }: { value?: [number, number]; onPick?: (g: [number, number]) => void; pins: GeoPin[]; L: (en: string, hi: string) => string }) {
  const el = useRef<HTMLDivElement>(null); const map = useRef<L.Map | null>(null); const mine = useRef<L.Marker | null>(null); const layer = useRef<L.LayerGroup | null>(null);
  const [msg, setMsg] = useState(''); const pick = useRef(onPick); pick.current = onPick;
  useEffect(() => {
    const m = L.map(el.current!, { scrollWheelZoom: false }).setView([23.1685, 79.9339], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }).addTo(m);
    m.on('click', (e: L.LeafletMouseEvent) => pick.current?.([round(e.latlng.lat), round(e.latlng.lng)]));
    m.on('focus', () => m.scrollWheelZoom.enable()); layer.current = L.layerGroup().addTo(m); map.current = m;
    return () => { m.remove(); map.current = null; };
  }, []);
  useEffect(() => { const g = layer.current; if (!g) return; g.clearLayers();
    pins.forEach((p) => L.marker([p.lat, p.lng], { icon: dot(p.color), title: p.label }).bindPopup(p.label.replace(/[<>&]/g, '')).addTo(g)); }, [pins]);
  useEffect(() => { const m = map.current; if (!m) return; mine.current?.remove(); mine.current = null;
    if (value) { mine.current = L.marker(value, { icon: dot('#DC2626', true) }).addTo(m); } }, [value]);
  const locate = () => { if (!navigator.geolocation) return setMsg(t('Location is not available in this browser.', 'इस ब्राउज़र में लोकेशन उपलब्ध नहीं।'));
    setMsg(t('Finding you…', 'आपकी जगह ढूँढ रहे हैं…'));
    navigator.geolocation.getCurrentPosition((p) => { const g: [number, number] = [round(p.coords.latitude), round(p.coords.longitude)]; pick.current?.(g); map.current?.setView(g, 16); setMsg(t('Location set (rounded to about 100 m).', 'जगह सेट (लगभग 100 मीटर तक)।')); },
      () => setMsg(t('Could not get your location. Tap the map instead.', 'जगह नहीं मिली। नक्शे पर टैप करें।')), { timeout: 8000 }); };
  return <div className="jmap-wrap">
    <div ref={el} className="jmap" role="region" aria-label={t('Map of Jabalpur', 'जबलपुर का नक्शा')} tabIndex={0} />
    {onPick && <div className="row between" style={{ marginTop: 8 }}><button type="button" className="btn soft sm" onClick={locate}>{t('Use my location', 'मेरी जगह')}</button>
      <span className="tiny muted">{msg || (value ? `${value[0]}, ${value[1]}` : t('Tap the map where the problem is.', 'जहाँ समस्या है वहाँ नक्शे पर टैप करें।'))}</span></div>}
  </div>;
}
