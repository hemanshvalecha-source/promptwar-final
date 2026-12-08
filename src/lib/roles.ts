// Demo roles only. Nothing here is a real Jabalpur Municipal Corporation account; no passwords, stored on this device.
import { useSyncExternalStore } from 'react';
export type Role = 'citizen' | 'officer' | 'admin';
export type Status = 'received' | 'assigned' | 'in_progress' | 'resolved';
export type Priority = 'low' | 'normal' | 'high' | 'urgent';
export interface HistoryItem { at: number; by: string; text: string }
export interface StatusEntry { status: Status; by: string; at: number; team?: string; crew?: string; date?: string; priority?: Priority; notes?: string; history?: HistoryItem[] }
export const STATUS_LIST: { id: Status; en: string; hi: string; color: string }[] = [
  { id: 'received', en: 'Received', hi: 'प्राप्त', color: '#6B7280' }, { id: 'assigned', en: 'Assigned', hi: 'सौंपा गया', color: '#2563EB' },
  { id: 'in_progress', en: 'Work in progress', hi: 'काम जारी', color: '#F59E0B' }, { id: 'resolved', en: 'Resolved', hi: 'हल', color: '#16A34A' }];
/** Auto-routing by category (demo teams, not real JMC departments). */
export const TEAM_FOR: Record<string, { en: string; hi: string }> = {
  waterlogging: { en: 'Storm-water drainage team', hi: 'बरसाती जल निकासी टीम' }, blocked_drain: { en: 'Drain cleaning team', hi: 'नाली सफ़ाई टीम' },
  open_chamber: { en: 'Roads & safety team (urgent)', hi: 'सड़क व सुरक्षा टीम (तुरंत)' }, drain_overflow: { en: 'Sewer & drainage team', hi: 'सीवर व निकासी टीम' }, other: { en: 'Ward office desk', hi: 'वार्ड कार्यालय डेस्क' } };
export const AUTO_PRIORITY: Record<string, Priority> = { open_chamber: 'urgent', drain_overflow: 'high', blocked_drain: 'high', waterlogging: 'normal', other: 'normal' };
export const CREWS = ['Crew 1 (demo)', 'Crew 2 (demo)', 'Crew 3 (demo)', 'Night crew (demo)'];
const SEEN = 'ms-seen-v1'; let seen: string[] = []; try { seen = JSON.parse(localStorage.getItem(SEEN) || '[]'); } catch { /* */ }
export const markSeen = (ids: string[]) => { seen = Array.from(new Set([...seen, ...ids])); try { localStorage.setItem(SEEN, JSON.stringify(seen)); } catch { /* */ } emit(); };
export const useSeen = () => useSyncExternalStore(sub, () => seen);
const RK = 'ms-role', SK = 'ms-status-v1'; const subs = new Set<() => void>();
const read = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
let role: Role | null = read<Role | null>(RK, null); let statuses: Record<string, StatusEntry> = read(SK, {});
const emit = () => subs.forEach((f) => f());
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const setRole = (r: Role | null) => { role = r; try { r ? localStorage.setItem(RK, JSON.stringify(r)) : localStorage.removeItem(RK); } catch { /* */ } emit(); };
export const updateCase = (id: string, patch: Partial<StatusEntry>, by: string, text: string) => { const prev = statuses[id] || { status: 'received' as Status, by, at: Date.now() };
  statuses = { ...statuses, [id]: { ...prev, ...patch, by, at: Date.now(), history: [...(prev.history || []), { at: Date.now(), by, text }] } }; save(); };
const save = () => { try { localStorage.setItem(SK, JSON.stringify(statuses)); } catch { /* */ } emit(); };
export const setStatus = (id: string, s: Status, by: string) => { statuses = { ...statuses, [id]: { ...(statuses[id] || {}), status: s, by, at: Date.now() } }; try { localStorage.setItem(SK, JSON.stringify(statuses)); } catch { /* */ } emit(); };
export const useRole = () => useSyncExternalStore(sub, () => role);
export const useStatuses = () => useSyncExternalStore(sub, () => statuses);
export const ROLES: { id: Role; en: string; hi: string; desc: string; descHi: string; home: string }[] = [
  { id: 'citizen', en: 'Citizen', hi: 'नागरिक', desc: 'Report hazards and track your own reports.', descHi: 'खतरे की सूचना दें और अपनी रिपोर्ट देखें।', home: '/report' },
  { id: 'officer', en: 'Municipal ward officer', hi: 'नगर निगम वार्ड अधिकारी', desc: 'See incoming reports and model hotspots, update status.', descHi: 'आई रिपोर्ट और मॉडल हॉटस्पॉट देखें, स्थिति बदलें।', home: '/admin' },
  { id: 'admin', en: 'Admin', hi: 'एडमिन', desc: 'Everything an officer sees, plus city-wide counts.', descHi: 'अधिकारी जैसा सब कुछ, और पूरे शहर की गिनती।', home: '/admin' },
];
