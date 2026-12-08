// Monsoon Shield flood model. SIMULATION ONLY: a simple, transparent water-balance model of an
// imaginary ("model") neighbourhood. Streets, drains and numbers are illustrative, not survey data.
//
// For each street, from the highest to the lowest:
//   rain volume (litres) = rain (mm/hr) x hours x catchment (m²) x runoff coefficient   [1 mm on 1 m² = 1 litre]
//   drained              = min(inflow, sum of drain capacities x hours)   (a blocked drain works at 15%)
//   what cannot drain partly flows downhill to the next street, the rest ponds:  depth (cm) = litres / street area (m²) / 10
// Everything the drains take goes to the nala ("Follow the Water" page).
import { useSyncExternalStore } from 'react';

export interface Street { id: string; en: string; hi: string; x: number; y: number; w: number; h: number; elev: number; catch: number; area: number; homes: number; down?: string }
export interface Drain { id: string; street: string; x: number; y: number; cap: number; blocked: boolean; why?: { en: string; hi: string } }

/** Model neighbourhood on a 1000 x 640 board. */
export const STREETS: Street[] = [
  { id: 'hill', en: 'Hill Road', hi: 'हिल रोड', x: 60, y: 60, w: 880, h: 56, elev: 12, catch: 26000, area: 4400, homes: 40, down: 'school' },
  { id: 'school', en: 'School Street', hi: 'स्कूल स्ट्रीट', x: 60, y: 190, w: 420, h: 50, elev: 8, catch: 15000, area: 2100, homes: 55, down: 'market' },
  { id: 'temple', en: 'Temple Lane', hi: 'मंदिर गली', x: 520, y: 190, w: 420, h: 50, elev: 7, catch: 14000, area: 2100, homes: 60, down: 'market' },
  { id: 'market', en: 'Market Road', hi: 'बाज़ार रोड', x: 60, y: 320, w: 880, h: 60, elev: 4, catch: 16000, area: 5200, homes: 120, down: 'underpass' },
  { id: 'colony', en: 'Colony Gali', hi: 'कॉलोनी गली', x: 60, y: 460, w: 400, h: 46, elev: 2, catch: 12000, area: 1800, homes: 85, down: 'nala' },
  { id: 'underpass', en: 'Railway Underpass', hi: 'रेलवे अंडरपास', x: 500, y: 460, w: 200, h: 56, elev: 0, catch: 4000, area: 900, homes: 0, down: 'nala' },
  { id: 'nala', en: 'Nala Road', hi: 'नाला रोड', x: 60, y: 570, w: 880, h: 44, elev: 1, catch: 9000, area: 3500, homes: 70 },
];
/** Cross lanes (decoration only). */
export const LANES = [{ x: 230, y: 116, w: 34, h: 344 }, { x: 600, y: 116, w: 34, h: 344 }, { x: 860, y: 380, w: 34, h: 190 }];

export const DRAINS0: Drain[] = [
  { id: 'd1', street: 'hill', x: 300, y: 88, cap: 520000, blocked: false },
  { id: 'd2', street: 'school', x: 160, y: 215, cap: 260000, blocked: true, why: { en: 'Plastic bags and bottles', hi: 'पॉलीथीन और बोतलें' } },
  { id: 'd3', street: 'temple', x: 760, y: 215, cap: 260000, blocked: false },
  { id: 'd4', street: 'market', x: 420, y: 350, cap: 380000, blocked: true, why: { en: 'Silt and construction debris', hi: 'मिट्टी और मलबा' } },
  { id: 'd5', street: 'market', x: 780, y: 350, cap: 380000, blocked: false },
  { id: 'd6', street: 'colony', x: 260, y: 483, cap: 240000, blocked: false },
  { id: 'd7', street: 'underpass', x: 600, y: 488, cap: 160000, blocked: true, why: { en: 'Grating choked with leaves', hi: 'जाली पत्तों से बंद' } },
  { id: 'd8', street: 'nala', x: 500, y: 592, cap: 700000, blocked: false },
];
const RUNOFF = 0.8; // paved city: most rain runs off
const BLOCKED = 0.15;
const CAP_SCALE = 1.6;

export interface StreetResult { id: string; depth: number; level: 0 | 1 | 2 | 3; homes: number }
export interface Run { id: string; at: number; rain: number; hours: number; blocked: string[]; streets: StreetResult[]; flooded: number; maxDepth: number; homes: number; toNala: number; rainTotal: number }

export const LEVELS = [
  { en: 'Dry', hi: 'सूखा', color: '#E2E8F0' },
  { en: 'Ankle-deep', hi: 'टखने तक', color: '#7DD3FC' },
  { en: 'Knee-deep: bikes stall', hi: 'घुटने तक: बाइक बंद', color: '#0284C7' },
  { en: 'Unsafe: avoid', hi: 'खतरनाक: न जाएँ', color: '#1E3A8A' },
] as const;
export const levelOf = (cm: number): 0 | 1 | 2 | 3 => (cm < 2 ? 0 : cm < 12 ? 1 : cm < 30 ? 2 : 3);

export function simulate(rain: number, hours: number, drains: Drain[]): Run {
  const inflow: Record<string, number> = {}; const pond: Record<string, number> = {}; let toNala = 0; let rainTotal = 0;
  [...STREETS].sort((a, b) => b.elev - a.elev).forEach((s) => {
    const own = rain * hours * s.catch * RUNOFF; rainTotal += own;
    const vin = own + (inflow[s.id] || 0);
    const cap = drains.filter((d) => d.street === s.id).reduce((t, d) => t + d.cap * CAP_SCALE * (d.blocked ? BLOCKED : 1), 0) * hours;
    const drained = Math.min(vin, cap); toNala += drained; const excess = vin - drained;
    const flows = s.down && s.down !== 'nala' ? excess * 0.55 : s.down === 'nala' ? excess * 0.3 : 0;
    if (s.down && s.down !== 'nala') inflow[s.down] = (inflow[s.down] || 0) + flows; else toNala += flows;
    pond[s.id] = excess - flows;
  });
  const streets = STREETS.map((s) => { const depth = Math.min(150, Math.round((pond[s.id] / s.area / 10) * 10) / 10); /* water spreads sideways past ~1.5 m */ const level = levelOf(depth); return { id: s.id, depth, level, homes: level >= 2 ? s.homes : 0 }; });
  return { id: Math.random().toString(36).slice(2, 8), at: Date.now(), rain, hours, blocked: drains.filter((d) => d.blocked).map((d) => d.id), streets,
    flooded: streets.filter((s) => s.level >= 2).length, maxDepth: Math.max(...streets.map((s) => s.depth)), homes: streets.reduce((t, s) => t + s.homes, 0), toNala: Math.round(toNala), rainTotal: Math.round(rainTotal) };
}

export const PRESETS = [
  { rain: 10, en: 'Steady shower', hi: 'सामान्य बारिश' },
  { rain: 35, en: 'Heavy downpour', hi: 'तेज़ बारिश' },
  { rain: 60, en: 'Very heavy', hi: 'बहुत तेज़' },
  { rain: 100, en: 'Cloudburst-like', hi: 'बादल फटने जैसी' },
];

// ---- Small store: drains, last runs (A = first run of a storm, B = replay), kept on this device ----
interface SimState { drains: Drain[]; a: Run | null; b: Run | null }
const KEY = 'ms-sim-v1';
let st: SimState = { drains: DRAINS0, a: null, b: null };
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s?.drains?.length === DRAINS0.length) st = s; } catch { /* first visit */ }
const subs = new Set<() => void>();
function put(p: Partial<SimState>) { st = { ...st, ...p }; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* */ } subs.forEach((f) => f()); }
export function useSim<T>(pick: (s: SimState) => T): T { return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => pick(st)); }
export const sim = {
  get: () => st,
  toggle: (id: string) => put({ drains: st.drains.map((d) => (d.id === id ? { ...d, blocked: !d.blocked } : d)) }),
  reset: () => put({ drains: DRAINS0, a: null, b: null }),
  /** New storm: becomes run A. Replay: same rain + hours with today's drains, becomes run B. */
  record: (r: Run, replay: boolean) => put(replay && st.a ? { b: r } : { a: r, b: null }),
  /** Litres the drains sent to the nala in the latest run (or a default storm). */
  latestToNala: () => (st.b || st.a || simulate(35, 2, DRAINS0)).toNala,
};
