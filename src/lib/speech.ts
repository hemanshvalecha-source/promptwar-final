// Voice input (Web Speech API) + read-aloud with a female/male voice in Hindi or English.
// Mic opens only on a button press; no audio is stored.
export type VoiceGender = 'female' | 'male';
export const speechSupported = () => typeof window !== 'undefined' && Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
export const ttsSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
export const codeFor = (lang: 'en' | 'hi') => (lang === 'hi' ? 'hi-IN' : 'en-IN');

// Browsers expose voices by name only, so gender is detected from well-known voice names.
const FEMALE = /female|woman|swara|kalpana|heera|neerja|aditi|raveena|lekha|veena|priya|ananya|aarohi|zira|jenny|aria|sonia|libby|natasha|susan|hazel|samantha|karen|moira|tessa|fiona|google हिन्दी|google hindi|google us english|google uk english female/i;
const MALE = /\bmale\b|\bman\b|madhur|hemant|ravi|prabhat|kunal|rishi|arjun|david|mark|george|james|daniel|ryan|guy|thomas|alex|fred|google uk english male/i;
const genderOf = (v: SpeechSynthesisVoice): VoiceGender | null => (FEMALE.test(v.name) ? 'female' : MALE.test(v.name) ? 'male' : null);
function voicesFor(code: string) {
  const all = ttsSupported() ? speechSynthesis.getVoices() : [];
  const exact = all.filter((x) => x.lang.replace('_', '-').toLowerCase() === code.toLowerCase());
  return exact.length ? exact : all.filter((x) => x.lang.toLowerCase().startsWith(code.slice(0, 2)));
}
/** Best voice for a language and gender. `matched` is false when that gender is not installed (pitch is then adjusted). */
export function pickVoice(code: string, gender: VoiceGender) {
  const vs = voicesFor(code); const rank = (v: SpeechSynthesisVoice) => (/natural|online|neural/i.test(v.name) ? 2 : 0) + (/google/i.test(v.name) ? 1 : 0);
  const same = vs.filter((v) => genderOf(v) === gender).sort((a, b) => rank(b) - rank(a));
  if (same.length) return { voice: same[0], matched: true };
  return { voice: vs.sort((a, b) => rank(b) - rank(a))[0] || null, matched: false };
}
export const warmVoices = () => new Promise<void>((res) => { if (!ttsSupported()) return res(); if (speechSynthesis.getVoices().length) return res(); speechSynthesis.onvoiceschanged = () => res(); setTimeout(res, 1500); });

export function speak(text: string, lang: 'en' | 'hi', gender: VoiceGender, on?: { start?: () => void; end?: () => void }) {
  if (!ttsSupported()) return false;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); const code = codeFor(lang);
  u.lang = code; u.rate = 0.95; const { voice, matched } = pickVoice(code, gender);
  if (voice) u.voice = voice;
  u.pitch = matched ? 1 : gender === 'male' ? 0.7 : 1.25;
  u.onstart = () => on?.start?.(); u.onend = () => on?.end?.(); u.onerror = () => on?.end?.(); speechSynthesis.speak(u); return true;
}
export const stopSpeaking = () => { if (ttsSupported()) speechSynthesis.cancel(); };

export function createRecognizer(lang: 'en' | 'hi', onText: (finalText: string, interim: string) => void, onEnd: () => void, onError: (e: string) => void) {
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition; if (!SR) return null;
  const r = new SR(); r.lang = codeFor(lang); r.interimResults = true; r.continuous = true; r.maxAlternatives = 1;
  r.onresult = (e: any) => { let interim = '', fin = ''; for (let i = 0; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) fin += t + ' '; else interim += t; } onText(fin.trim(), interim); };
  r.onend = onEnd; r.onerror = (e: any) => onError(e.error || 'speech-error'); return r;
}
