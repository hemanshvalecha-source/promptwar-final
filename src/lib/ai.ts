// Client AI: tries the free Gemini endpoint (/api/ai), and falls back to an on-device engine when
// there is no key, no network or the quota is hit. The result says which one answered (shown in the UI).
import { CONFIG } from '../config';
import type { Result } from './store';

export async function aiStatus(): Promise<{ configured: boolean; provider: string | null }> {
  try { const r = await fetch('/api/ai'); if (!r.ok) throw 0; return await r.json(); } catch { return { configured: false, provider: null }; }
}

export async function analyze(input: string, lang: 'en' | 'hi', image?: string): Promise<Result> {
  const base = { id: Math.random().toString(36).slice(2, 10), at: Date.now(), input, lang };
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 25000);
    const r = await fetch('/api/ai', { method: 'POST', headers: { 'content-type': 'application/json' }, signal: ctl.signal, body: JSON.stringify({ text: input, lang, image, role: CONFIG.aiRole }) });
    clearTimeout(t);
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json(); if (!j.steps?.length) throw new Error('empty');
    return { ...base, source: 'ai', ...j };
  } catch {
    return { ...base, source: 'device', ...onDevice(input, lang) };
  }
}

// ---- On-device fallback: rule-based, honest and generic. Edit RULES for the topic on the day. ----
const RULES: { words: string[]; point: string; step: { title: string; detail: string } }[] = [
  { words: ['urgent', 'emergency', 'accident', 'fire', 'bleeding', 'turant', 'jaldi'], point: 'This sounds time-sensitive.', step: { title: 'Get immediate help', detail: 'If anyone is in danger, call 112 (India emergency number) first.' } },
  { words: ['money', 'paisa', 'fee', 'cost', 'loan', 'price', 'kharcha'], point: 'Money is part of the problem.', step: { title: 'Check official support', detail: 'Look for a government scheme or subsidy on the links below before paying anyone.' } },
  { words: ['document', 'certificate', 'form', 'aadhaar', 'card', 'kagaz'], point: 'Paperwork is involved.', step: { title: 'Collect your documents', detail: 'Keep ID proof, address proof and any earlier receipts ready, with photocopies.' } },
];

function onDevice(input: string, lang: 'en' | 'hi'): Omit<Result, 'id' | 'at' | 'input' | 'lang' | 'source'> {
  const t = input.toLowerCase(); const hit = RULES.filter((r) => r.words.some((w) => t.includes(w)));
  const hi = lang === 'hi';
  const steps = [...hit.map((r) => r.step),
    { title: hi ? 'समस्या को लिखें' : 'Write down the details', detail: hi ? 'क्या, कब, कहाँ और किसे हुआ, यह छोटे में लिखें।' : 'Note what happened, when, where and who is affected, in a few lines.' },
    { title: hi ? 'सही जगह संपर्क करें' : 'Reach the right place', detail: hi ? 'नीचे दिए गए असली लिंक खोलें और नज़दीकी सेवा खोजें।' : 'Open the real links below to find the nearest service or official portal.' },
    { title: hi ? 'फॉलो-अप करें' : 'Follow up', detail: hi ? 'जवाब न मिले तो 2–3 दिन बाद दोबारा संपर्क करें और रेफ़रेंस नंबर रखें।' : 'If nothing happens in 2–3 days, follow up and keep any reference number.' },
  ].slice(0, 3);
  return {
    title: input.length > 60 ? input.slice(0, 57) + '…' : input,
    summary: hi ? 'यह ऑन-डिवाइस डेमो जवाब है (AI अभी उपलब्ध नहीं)। ये सामान्य कदम हैं।' : 'This is an on-device demo answer (live AI is not available right now). These are general next steps.',
    points: hit.length ? hit.map((r) => r.point) : [hi ? 'अधिक विवरण देने से बेहतर जवाब मिलेगा।' : 'More detail will give a better answer.'],
    steps, tips: [hi ? 'हर बातचीत का स्क्रीनशॉट या रसीद रखें।' : 'Keep screenshots or receipts of every interaction.'],
    followUps: [hi ? 'आप किस शहर में हैं?' : 'Which city are you in?', hi ? 'यह कब से हो रहा है?' : 'How long has this been happening?'],
    urgent: hit.some((r) => r === RULES[0]) ? (hi ? 'खतरा हो तो अभी 112 पर कॉल करें।' : 'If anyone is in danger, call 112 now.') : null,
  };
}
