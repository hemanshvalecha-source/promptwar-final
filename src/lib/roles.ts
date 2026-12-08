// Demo roles only. Nothing here is a real Jabalpur Municipal Corporation account; no passwords, stored on this device.
import { useSyncExternalStore } from 'react';
export type Role = 'citizen' | 'officer' | 'admin';
export type Status = 'received' | 'in_progress' | 'resolved';
export interface StatusEntry { status: Status; by: string; at: number }
const RK = 'ms-role', SK = 'ms-status-v1'; const subs = new Set<() => void>();
const read = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
let role: Role | null = read<Role | null>(RK, null); let statuses: Record<string, StatusEntry> = read(SK, {});
const emit = () => subs.forEach((f) => f());
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const setRole = (r: Role | null) => { role = r; try { r ? localStorage.setItem(RK, JSON.stringify(r)) : localStorage.removeItem(RK); } catch { /* */ } emit(); };
export const setStatus = (id: string, s: Status, by: string) => { statuses = { ...statuses, [id]: { status: s, by, at: Date.now() } }; try { localStorage.setItem(SK, JSON.stringify(statuses)); } catch { /* */ } emit(); };
export const useRole = () => useSyncExternalStore(sub, () => role);
export const useStatuses = () => useSyncExternalStore(sub, () => statuses);
export const ROLES: { id: Role; en: string; hi: string; desc: string; descHi: string; home: string }[] = [
  { id: 'citizen', en: 'Citizen', hi: 'नागरिक', desc: 'Report hazards and track your own reports.', descHi: 'खतरे की सूचना दें और अपनी रिपोर्ट देखें।', home: '/report' },
  { id: 'officer', en: 'Municipal ward officer', hi: 'नगर निगम वार्ड अधिकारी', desc: 'See incoming reports and model hotspots, update status.', descHi: 'आई रिपोर्ट और मॉडल हॉटस्पॉट देखें, स्थिति बदलें।', home: '/admin' },
  { id: 'admin', en: 'Admin', hi: 'एडमिन', desc: 'Everything an officer sees, plus city-wide counts.', descHi: 'अधिकारी जैसा सब कुछ, और पूरे शहर की गिनती।', home: '/admin' },
];
