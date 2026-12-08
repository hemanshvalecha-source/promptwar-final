// Selected runs + playback context, shared by Simulator, Follow the Water and Compare. Kept on this device.
import { useSyncExternalStore } from 'react';
import { REFERENCE, applyUpgrade, simulate, summarize, type Frame, type Scenario, type StreetId, type Upgrade } from './engine';

export interface RunRec { id: string; parent: string | null; upgrade: Upgrade; scenario: Scenario; at: number }
interface State { baseline: RunRec | null; alt: RunRec | null; view: 'baseline' | 'alt'; minute: number; street: StreetId }
const KEY = 'ms-runs-v1';
let st: State = { baseline: null, alt: null, view: 'baseline', minute: 0, street: 'school' };
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.view) st = { ...st, ...s }; } catch { /* first visit */ }
const subs = new Set<() => void>();
function put(p: Partial<State>) { st = { ...st, ...p }; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* session only */ } subs.forEach((f) => f()); }
export function useRuns<T>(pick: (s: State) => T): T { return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => pick(st)); }
export const getRuns = () => st;

const cache = new Map<string, Frame[]>();
export function framesOf(r: RunRec | null): Frame[] { if (!r) return []; let f = cache.get(r.id); if (!f) { f = simulate(r.scenario); cache.set(r.id, f); } return f; }
export const summaryOf = (r: RunRec | null) => (r ? summarize(framesOf(r)) : null);
const id = (p: string) => `${p}-${Date.now().toString(36)}${Math.floor(performance.now() % 1000).toString(36)}`;

export const runs = {
  /** New storm: becomes the baseline. Any alternative is cleared (it belonged to the old baseline). */
  newBaseline(sc: Scenario) { const r: RunRec = { id: id('base'), parent: null, upgrade: 'none', scenario: sc, at: Date.now() }; put({ baseline: r, alt: null, view: 'baseline', minute: 1 }); return r; },
  sample() { return this.newBaseline(REFERENCE); },
  /** One-upgrade challenge: the alternative always branches from the original baseline; a new choice replaces the old one. */
  upgrade(u: Upgrade) { const b = st.baseline || this.sample(); const r: RunRec = { id: id('alt'), parent: b.id, upgrade: u, scenario: applyUpgrade(b.scenario, u), at: Date.now() }; put({ alt: r, view: 'alt' }); return r; },
  clearAlt() { put({ alt: null, view: 'baseline' }); },
  view(v: 'baseline' | 'alt') { put({ view: v }); },
  minute(m: number) { put({ minute: m }); },
  street(s: StreetId) { put({ street: s }); },
  reset() { put({ baseline: null, alt: null, view: 'baseline', minute: 0 }); },
};

export const UPGRADES: { id: Upgrade; en: string; hi: string; what: string; whatHi: string }[] = [
  { id: 'clear_school', en: 'Clear the School Lane inlet', hi: 'स्कूल लेन का इनलेट साफ़ करें', what: 'Inlet capacity 600 → 1,000 L/min (blocked 40% → 0%)', whatHi: 'इनलेट क्षमता 600 → 1,000 लीटर/मिनट' },
  { id: 'clear_market', en: 'Clear the Market Crossing inlet', hi: 'मार्केट चौराहे का इनलेट साफ़ करें', what: 'Inlet capacity 750 → 1,000 L/min (blocked 25% → 0%)', whatHi: 'इनलेट क्षमता 750 → 1,000 लीटर/मिनट' },
  { id: 'diversion', en: 'Increase treatment diversion', hi: 'ट्रीटमेंट की ओर डायवर्ज़न बढ़ाएँ', what: 'Junction diversion 1,900 → 2,300 L/min', whatHi: 'जंक्शन डायवर्ज़न 1,900 → 2,300 लीटर/मिनट' },
];
export const fmt = (n: number, d = 0) => n.toLocaleString('en-IN', { maximumFractionDigits: d, minimumFractionDigits: 0 });
