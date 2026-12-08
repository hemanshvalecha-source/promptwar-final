// Tiny bilingual helper: L('English', 'हिन्दी') picks the text for the current language.
import { useStore } from './store';
export function useL() { const lang = useStore((s) => s.lang); return (en: string, hi: string) => (lang === 'hi' ? hi : en); }
export const fmtL = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(2)} million` : n >= 1e3 ? `${Math.round(n / 1e3).toLocaleString('en-IN')} thousand` : `${Math.round(n)}`);
export const fmtLhi = (n: number) => (n >= 1e5 ? `${(n / 1e5).toFixed(1)} लाख` : n >= 1e3 ? `${Math.round(n / 1e3)} हज़ार` : `${Math.round(n)}`);
