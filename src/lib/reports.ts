// Citizen reports, stored in IndexedDB on this device (falls back to this session only).
// No name, phone or address is collected. Photos are re-encoded to a small JPEG, which drops EXIF/location data.
import { useSyncExternalStore } from 'react';

export type Category = 'waterlogging' | 'blocked_drain' | 'open_chamber' | 'drain_overflow' | 'other';
export const CATEGORIES: { id: Category; en: string; hi: string; desc: string }[] = [
  { id: 'waterlogging', en: 'Waterlogging', hi: 'जलभराव', desc: 'Water standing on a road or lane' },
  { id: 'blocked_drain', en: 'Blocked drain', hi: 'बंद नाली', desc: 'Something is stopping water entering the drain' },
  { id: 'open_chamber', en: 'Uncovered manhole', hi: 'खुला मैनहोल', desc: 'A drain or manhole cover is missing' },
  { id: 'drain_overflow', en: 'Overflowing drain', hi: 'उफनती नाली', desc: 'Water is spilling out of a drain' },
  { id: 'other', en: 'Other / unsure', hi: 'अन्य / पक्का नहीं', desc: 'Something else' },
];
export interface Report {
  id: string; ref: string; at: number; category: Category; landmark: string; text: string;
  suggestion: { by: 'ai' | 'keyword' | 'none'; category?: Category; score?: number }; thumb?: string;
  status: 'citizen_unverified'; storage: 'device' | 'session'; sample?: boolean; geo?: [number, number];
}
export const SAMPLES: Report[] = [
  { id: 'sample-1', ref: 'SAMPLE-1', at: Date.parse('2026-07-14T09:20:00+05:30'), category: 'waterlogging', landmark: 'market_chowk', text: 'Sample report: water across the chowk after a heavy shower.', suggestion: { by: 'none' }, status: 'citizen_unverified', storage: 'device', sample: true },
  { id: 'sample-2', ref: 'SAMPLE-2', at: Date.parse('2026-07-14T10:05:00+05:30'), category: 'open_chamber', landmark: 'hospital_road', text: 'Sample report: chamber cover missing at the corner.', suggestion: { by: 'none' }, status: 'citizen_unverified', storage: 'device', sample: true },
];

const DB = 'monsoon-shield', STORE = 'reports';
let mem: Report[] = []; let mode: 'device' | 'session' = 'device'; let loaded = false;
const subs = new Set<() => void>(); const emit = () => subs.forEach((f) => f());
function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => { if (!('indexedDB' in window)) return rej(new Error('no idb'));
    const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
}
async function tx<T>(m: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open(); return new Promise((res, rej) => { const t = db.transaction(STORE, m); const q = fn(t.objectStore(STORE)); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
}
export async function loadReports() {
  if (loaded) return; loaded = true;
  try { const all = await tx<Report[]>('readonly', (s) => s.getAll() as IDBRequest<Report[]>); mem = all.filter((r) => r && r.id && r.category).sort((a, b) => b.at - a.at); }
  catch { mode = 'session'; }
  emit();
}
export function useReports() { return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => mem); }
export const storageMode = () => mode;

/** Idempotent save: the same id twice never creates two reports. */
export async function saveReport(r: Report): Promise<Report> {
  if (mem.some((x) => x.id === r.id)) return mem.find((x) => x.id === r.id)!;
  const rec = { ...r, storage: mode };
  if (mode === 'device') { try { await tx('readwrite', (s) => s.put(rec)); } catch { mode = 'session'; rec.storage = 'session'; } }
  mem = [rec, ...mem.filter((x) => x.id !== rec.id)]; emit(); return rec;
}
export async function deleteReport(id: string) { if (mode === 'device') { try { await tx('readwrite', (s) => s.delete(id)); } catch { /* */ } } mem = mem.filter((x) => x.id !== id); emit(); }
export const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
export const shortRef = (id: string) => 'MS-' + id.replace(/-/g, '').slice(0, 6).toUpperCase();

/** Validate + shrink a photo to a ≤ 480 px JPEG thumbnail (drops EXIF). */
export async function makeThumb(file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp|heic|heif|gif)$/.test(file.type)) throw new Error('type');
  if (file.size > 5 * 1024 * 1024) throw new Error('size');
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('decode')); i.src = url; });
    const k = Math.min(1, 480 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.72);
  } finally { URL.revokeObjectURL(url); }
}
