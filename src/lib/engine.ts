// Monsoon Shield water-balance engine. PURE and deterministic: no DOM, no randomness, no rounding.
// One step = one model minute. SYNTHETIC SCENARIO: the streets and capacities are invented teaching values.
//
//   rainDepthMm      = rainIntensityMmPerHour / 60
//   runoffL          = rainDepthMm × areaM2 × runoffCoefficient            (1 mm on 1 m² = 1 litre)
//   availableL       = previousPondedL + runoffL
//   inletCapLpm      = designCapacity × (1 − blockedFraction)
//   drainedL         = min(availableL, inletCapLpm)
//   pondedL          = availableL − drainedL
//   depthCm          = pondedL / (10 × pondingFootprintM2)
//   mixedInflowL     = Σ drainedL + backgroundWastewaterL
//   divertedL        = min(mixedInflowL, diversionCapacityLpm)
//   bypassL          = mixedInflowL − divertedL

export const MODEL_VERSION = 'ms-1';
export const FLOOD_THRESHOLD_CM = 2; // illustrative display threshold for a "flooded model street"

export interface Street { id: StreetId; en: string; hi: string; area: number; runoff: number; footprint: number; capacity: number; blocked: number }
export type StreetId = 'school' | 'market' | 'riverside';
export type Upgrade = 'none' | 'clear_school' | 'clear_market' | 'diversion';

export interface Scenario {
  version: string; rainMmHr: number; minutes: number; backgroundLpm: number; diversionLpm: number; streets: Street[];
}
export interface StreetFrame { runoff: number; drained: number; ponded: number; depth: number; cap: number }
export interface Frame {
  minute: number; streets: Record<StreetId, StreetFrame>;
  inflow: number; diverted: number; bypass: number;            // litres during this minute (= L/min)
  cumRunoff: number; cumBackground: number; cumDiverted: number; cumBypass: number; ponded: number; flooded: number;
}
export interface Summary { end: Frame; peakFlooded: number; peakDepth: number; peakDepthStreet: StreetId | null }

export const STREETS: Street[] = [
  { id: 'school', en: 'School Lane', hi: 'स्कूल लेन', area: 1000, runoff: 1.0, footprint: 50, capacity: 1000, blocked: 0.4 },
  { id: 'market', en: 'Market Crossing', hi: 'मार्केट चौराहा', area: 1400, runoff: 0.8, footprint: 80, capacity: 1000, blocked: 0.25 },
  { id: 'riverside', en: 'Riverside Lane', hi: 'रिवरसाइड लेन', area: 900, runoff: 0.65, footprint: 100, capacity: 900, blocked: 0 },
];

/** Reference storm from the brief: 60 mm/hr for 10 min, 100 L/min wastewater, 1,900 L/min diversion. */
export const REFERENCE: Scenario = { version: MODEL_VERSION, rainMmHr: 60, minutes: 10, backgroundLpm: 100, diversionLpm: 1900, streets: STREETS };
export const BOUNDS = { rain: [0, 200], minutes: [1, 120], diversion: [0, 10000] } as const;
export const DIVERSION_UPGRADE_LPM = 2300;

const clamp = (x: number, lo: number, hi: number) => (Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : lo);

export function validate(s: Scenario): Scenario {
  return { ...s, rainMmHr: clamp(s.rainMmHr, ...BOUNDS.rain), minutes: Math.round(clamp(s.minutes, ...BOUNDS.minutes)),
    backgroundLpm: clamp(s.backgroundLpm, 0, 10000), diversionLpm: clamp(s.diversionLpm, ...BOUNDS.diversion),
    streets: s.streets.map((t) => ({ ...t, area: clamp(t.area, 0, 1e7), runoff: clamp(t.runoff, 0, 1), footprint: Math.max(1, clamp(t.footprint, 1, 1e7)), capacity: clamp(t.capacity, 0, 1e7), blocked: clamp(t.blocked, 0, 1) })) };
}

/** Apply exactly one upgrade to a scenario (branches from the given baseline). */
export function applyUpgrade(s: Scenario, u: Upgrade): Scenario {
  if (u === 'diversion') return { ...s, diversionLpm: DIVERSION_UPGRADE_LPM };
  if (u === 'clear_school' || u === 'clear_market') { const id = u === 'clear_school' ? 'school' : 'market'; return { ...s, streets: s.streets.map((t) => (t.id === id ? { ...t, blocked: 0 } : t)) }; }
  return s;
}

export function simulate(input: Scenario): Frame[] {
  const s = validate(input); const frames: Frame[] = [];
  const pond: Record<string, number> = Object.fromEntries(s.streets.map((t) => [t.id, 0]));
  let cumRunoff = 0, cumBackground = 0, cumDiverted = 0, cumBypass = 0;
  const rainDepth = s.rainMmHr / 60;
  for (let m = 1; m <= s.minutes; m++) {
    const streets = {} as Record<StreetId, StreetFrame>; let drainedSum = 0;
    for (const t of s.streets) {
      const runoff = rainDepth * t.area * t.runoff; const available = pond[t.id] + runoff;
      const cap = t.capacity * (1 - t.blocked); const drained = Math.min(available, cap); const ponded = available - drained;
      pond[t.id] = ponded; drainedSum += drained; cumRunoff += runoff;
      streets[t.id] = { runoff, drained, ponded, depth: ponded / (10 * t.footprint), cap };
    }
    const inflow = drainedSum + s.backgroundLpm; const diverted = Math.min(inflow, s.diversionLpm); const bypass = inflow - diverted;
    cumBackground += s.backgroundLpm; cumDiverted += diverted; cumBypass += bypass;
    const ponded = Object.values(pond).reduce((a, b) => a + b, 0);
    frames.push({ minute: m, streets, inflow, diverted, bypass, cumRunoff, cumBackground, cumDiverted, cumBypass, ponded,
      flooded: Object.values(streets).filter((f) => f.depth >= FLOOD_THRESHOLD_CM - 1e-9).length });
  }
  return frames;
}

export function summarize(frames: Frame[]): Summary {
  let peakFlooded = 0, peakDepth = 0, peakDepthStreet: StreetId | null = null;
  for (const f of frames) { peakFlooded = Math.max(peakFlooded, f.flooded);
    for (const [id, sf] of Object.entries(f.streets)) if (sf.depth > peakDepth) { peakDepth = sf.depth; peakDepthStreet = id as StreetId; } }
  return { end: frames[frames.length - 1], peakFlooded, peakDepth, peakDepthStreet };
}

/** Water balance: runoff + background = ponded + diverted + bypass (every frame). */
export const balanceError = (f: Frame) => Math.abs(f.cumRunoff + f.cumBackground - (f.ponded + f.cumDiverted + f.cumBypass));
