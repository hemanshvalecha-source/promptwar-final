// Local schematic map of the synthetic Jabalpur-inspired catchment (no tiles, works offline).
// Model streets show simulated ponding; citizen pins are a separate layer with their own shape and label.
import { FLOOD_THRESHOLD_CM, STREETS, type Frame, type StreetId } from '../lib/engine';
import { useL } from '../lib/lang';

export const GEO: Record<StreetId, { x: number; y: number; w: number; h: number; inlet: [number, number] }> = {
  school: { x: 70, y: 80, w: 360, h: 46, inlet: [380, 103] },
  market: { x: 300, y: 210, w: 420, h: 50, inlet: [660, 235] },
  riverside: { x: 90, y: 330, w: 520, h: 44, inlet: [540, 352] },
};
export interface Landmark { id: string; en: string; hi: string; x: number; y: number; street: StreetId | null }
export const LANDMARKS: Landmark[] = [
  { id: 'school_gate', en: 'School gate, School Lane', hi: 'स्कूल गेट, स्कूल लेन', x: 150, y: 103, street: 'school' },
  { id: 'market_chowk', en: 'Market chowk, Market Crossing', hi: 'मार्केट चौक', x: 450, y: 235, street: 'market' },
  { id: 'ghat_road', en: 'Ghat road, Riverside Lane', hi: 'घाट रोड, रिवरसाइड लेन', x: 260, y: 352, street: 'riverside' },
  { id: 'bus_stand', en: 'Near the bus stand', hi: 'बस स्टैंड के पास', x: 640, y: 120, street: null },
  { id: 'hospital_road', en: 'Hospital road', hi: 'अस्पताल रोड', x: 160, y: 250, street: null },
];
export interface Pin { id: string; x: number; y: number; label: string; sample?: boolean; active?: boolean }

const depthFill = (d: number) => (d >= 6 ? '#1D4ED8' : d >= FLOOD_THRESHOLD_CM ? '#2563EB' : d > 0.05 ? '#7DD3FC' : 'transparent');

export default function FloodMap({ frame, selected, onSelect, pins = [], onPin, showFlood = true, showPins = true, pickLandmark, compact = false, chosen }: {
  frame?: Frame | null; selected?: StreetId; onSelect?: (s: StreetId) => void; pins?: Pin[]; onPin?: (id: string) => void;
  showFlood?: boolean; showPins?: boolean; pickLandmark?: (id: string) => void; compact?: boolean; chosen?: string;
}) {
  const L = useL();
  return <svg className={`fmap ${compact ? 'compact' : ''}`} viewBox="0 0 800 470" role="img" aria-label={L('Schematic map of three model streets, a drain junction and the river', 'तीन मॉडल सड़कों, नाली जंक्शन और नदी का नक्शा')}>
    <defs>
      <pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" stroke="rgba(255,255,255,.55)" strokeWidth="3" /></pattern>
      <linearGradient id="river" x1="0" x2="1"><stop offset="0" stopColor="#5E8F8A" /><stop offset="1" stopColor="#7AA39A" /></linearGradient>
    </defs>
    <rect width="800" height="470" fill="#EFE8D8" />
    {[[60, 140, 380, 55], [460, 70, 280, 120], [60, 275, 220, 40], [300, 275, 420, 40], [640, 330, 120, 50]].map(([x, y, w, h], i) => <rect key={i} className="fmap-bld" x={x} y={y} width={w} height={h} rx="8" fill="#E2D8C3" />)}
    <path d="M0 420 C 160 395, 300 445, 460 418 S 700 400, 800 430 L 800 470 L 0 470 Z" fill="url(#river)" />
    <text x="40" y="455" className="fmap-river">{L('Narmada (schematic)', 'नर्मदा (योजनाबद्ध)')}</text>
    {/* drains → junction → nala (illustrative) */}
    <path d="M380 103 L 740 103 L 740 300 M660 235 L 740 235 M540 352 L 740 352 M740 300 L 740 352" className="fmap-pipe" />
    <circle cx="740" cy="352" r="9" className="fmap-junction" /><text x="726" y="330" textAnchor="end" className="fmap-small">{L('Junction', 'जंक्शन')}</text>
    <path d="M740 352 C 760 380, 720 395, 700 415" className="fmap-pipe nala" />
    {STREETS.map((s) => { const g = GEO[s.id]; const f = frame?.streets[s.id]; const d = f?.depth || 0; const sel = selected === s.id; const flooded = d >= FLOOD_THRESHOLD_CM;
      return <g key={s.id} className={`fmap-street ${sel ? 'sel' : ''}`} role={onSelect ? 'button' : undefined} tabIndex={onSelect ? 0 : undefined}
        aria-label={`${L(s.en, s.hi)}: ${d.toFixed(1)} cm`} onClick={() => onSelect?.(s.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect?.(s.id); } }}>
        <rect x={g.x} y={g.y} width={g.w} height={g.h} rx="12" fill="#B9B4A8" />
        {showFlood && d > 0.05 && <rect className="fmap-water" x={g.x} y={g.y} width={g.w} height={g.h} rx="12" fill={depthFill(d)} opacity={Math.min(0.9, 0.45 + d / 20)} />}
        {showFlood && flooded && <rect x={g.x} y={g.y} width={g.w} height={g.h} rx="12" fill="url(#hatch)" />}
        {sel && <rect x={g.x - 4} y={g.y - 4} width={g.w + 8} height={g.h + 8} rx="15" className="fmap-sel" />}
        <text x={g.x + 14} y={g.y + g.h / 2 + 5} className={`fmap-label ${showFlood && d >= FLOOD_THRESHOLD_CM ? 'light' : ''}`}>{L(s.en, s.hi)}{showFlood && frame ? ` · ${d.toFixed(1)} cm` : ''}</text>
        <g className={`fmap-inlet ${s.blocked > 0 ? 'part' : ''}`}><circle cx={g.inlet[0]} cy={g.inlet[1]} r="10" /><path d={`M${g.inlet[0] - 5} ${g.inlet[1] - 3}h10M${g.inlet[0] - 5} ${g.inlet[1] + 1}h10M${g.inlet[0] - 5} ${g.inlet[1] + 5}h10`} /></g>
      </g>; })}
    {pickLandmark && LANDMARKS.map((l) => <g key={l.id} className={`fmap-lm ${chosen === l.id ? 'on' : ''}`} role="button" tabIndex={0} aria-label={L(l.en, l.hi)}
      onClick={() => pickLandmark(l.id)} onKeyDown={(e) => { if (e.key === 'Enter') pickLandmark(l.id); }}>
      <circle cx={l.x} cy={l.y} r="13" /><text x={l.x} y={l.y - 18} textAnchor="middle" className="fmap-small">{L(l.en.split(',')[0], l.hi.split(',')[0])}</text></g>)}
    {showPins && pins.map((p) => <g key={p.id} className={`fmap-pin ${p.sample ? 'sample' : ''} ${p.active ? 'active' : ''}`} role="button" tabIndex={0} aria-label={p.label}
      onClick={() => onPin?.(p.id)} onKeyDown={(e) => { if (e.key === 'Enter') onPin?.(p.id); }} transform={`translate(${p.x} ${p.y - 14})`}>
      <path d="M0 14 L-10 -2 A12 12 0 1 1 10 -2 Z" /><text y="2" textAnchor="middle">!</text><title>{p.label}</title></g>)}
  </svg>;
}

export function MapLegend({ pins = true }: { pins?: boolean }) {
  const L = useL();
  return <div className="legend" aria-label={L('Legend', 'संकेत')}>
    <span><i style={{ background: '#7DD3FC' }} />{L('Simulated water < 2 cm', 'सिमुलेटेड पानी < 2 सेमी')}</span>
    <span><i className="hatch" style={{ background: '#2563EB' }} />{L('Flooded model street ≥ 2 cm', 'डूबी मॉडल सड़क ≥ 2 सेमी')}</span>
    <span><i className="inlet" />{L('Inlet (orange ring = partly blocked)', 'इनलेट (नारंगी = आंशिक रूप से बंद)')}</span>
    {pins && <span><i className="pin" />{L('Citizen report · unverified', 'नागरिक रिपोर्ट · असत्यापित')}</span>}
  </div>;
}
