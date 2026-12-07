// Tiny localStorage store (no library). Everything stays on this device.
import { useSyncExternalStore } from 'react';
import type { VoiceGender } from './speech';

export interface Step { title: string; detail: string }
export interface Result {
  id: string; at: number; input: string; lang: 'en' | 'hi'; source: 'ai' | 'device';
  title: string; summary: string; points: string[]; steps: Step[]; tips: string[]; followUps: string[]; urgent: string | null;
}
interface State { user: { name: string; guest: boolean } | null; results: Result[]; lang: 'en' | 'hi'; voice: VoiceGender }

const KEY = 'pwf-state-v1';
let state: State = { user: null, results: [], lang: 'en', voice: 'female' };
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* first visit */ }
const subs = new Set<() => void>();
function set(p: Partial<State>) { state = { ...state, ...p }; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* full */ } subs.forEach((f) => f()); }
export const getState = () => state;
export function useStore<T>(pick: (s: State) => T): T { return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => pick(state)); }

export const actions = {
  login: (name: string, guest = false) => set({ user: { name: name || 'Guest', guest } }),
  logout: () => set({ user: null }),
  setLang: (lang: 'en' | 'hi') => set({ lang }),
  setVoice: (voice: VoiceGender) => set({ voice }),
  save: (r: Result) => set({ results: [r, ...state.results.filter((x) => x.id !== r.id)].slice(0, 50) }),
  remove: (id: string) => set({ results: state.results.filter((x) => x.id !== id) }),
};

// Toasts
type Toast = { id: number; text: string };
let toasts: Toast[] = []; const tsubs = new Set<() => void>();
export function toast(text: string) { const t = { id: Date.now() + Math.random(), text }; toasts = [...toasts, t]; tsubs.forEach((f) => f()); setTimeout(() => { toasts = toasts.filter((x) => x !== t); tsubs.forEach((f) => f()); }, 3200); }
export const useToasts = () => useSyncExternalStore((f) => { tsubs.add(f); return () => tsubs.delete(f); }, () => toasts);
