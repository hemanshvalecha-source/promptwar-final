// Server-side AI endpoint (Vercel Serverless Function). Keys live ONLY in server env vars.
// Provider: gemini (free tier, picked automatically when GEMINI_API_KEY is set) | anthropic | openai. AI_PROVIDER forces one.
// GET  -> { configured, provider }
// POST { text, lang:'en'|'hi', role?, image? } -> { title, summary, points[], steps[3], tips[], followUps[], urgent }
// The browser falls back to its on-device engine whenever this returns an error.

declare const process: { env: Record<string, string | undefined> };
const hits = new Map<string, { n: number; t: number }>();
function limited(ip: string) {
  const lim = Number(process.env.AI_RATE_LIMIT || 20); const now = Date.now(); const h = hits.get(ip);
  if (!h || now - h.t > 60_000) { hits.set(ip, { n: 1, t: now }); return false; } h.n++; return h.n > lim;
}
const provider = () => { const e = process.env; if (e.AI_PROVIDER) return e.AI_PROVIDER; if (e.GEMINI_API_KEY) return 'gemini'; if (e.ANTHROPIC_API_KEY) return 'anthropic'; if (e.OPENAI_API_KEY) return 'openai'; return null; };
const key = () => { const p = provider(); return p === 'gemini' ? process.env.GEMINI_API_KEY : p === 'openai' ? process.env.OPENAI_API_KEY : p === 'anthropic' ? process.env.ANTHROPIC_API_KEY : undefined; };
// Free-tier Gemini models, tried in order (listed as free of charge on ai.google.dev/gemini-api/docs/pricing on 7 Dec 2026).
// If Google renames them, set AI_MODEL in Vercel to a current free model.
const GEMINI_MODELS = () => (process.env.AI_MODEL ? [process.env.AI_MODEL] : ['gemini-3.5-flash', 'gemini-3.1-flash-lite']);

const SYSTEM = (role: string, lang: string) => `${role}
Safety: never diagnose, never prescribe medicine, never promise legal outcomes, never invent phone numbers, websites, schemes, prices or statistics.
If the situation is dangerous or urgent, set "urgent" to a one-line instruction (e.g. "Call 112 now") and keep steps about getting help.
For photos describe only what is visible. Reply in ${lang}. Respond with ONLY JSON:
{"title":"<=70 chars","summary":"2 short sentences","points":["up to 4 key facts or insights"],
"steps":[exactly 3 of {"title":"action","detail":"how to do it, concrete and simple"}],
"tips":["up to 3 short tips"],"followUps":["up to 3 questions that would improve the answer"],"urgent":null|"text"}`;

async function callModel(system: string, user: any[], maxTokens: number): Promise<string> {
  if (provider() === 'gemini') {
    const parts = user.map((c) => (c.type === 'text' ? { text: c.text } : { inline_data: { mime_type: c.source.media_type, data: c.source.data } }));
    let last = 0;
    for (const model of GEMINI_MODELS()) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY! },
        body: JSON.stringify({ system_instruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts }], generationConfig: { maxOutputTokens: Math.max(maxTokens * 4, 8192), temperature: 0.4, responseMimeType: 'application/json' } }) });
      if (r.ok) { const j: any = await r.json(); return (j.candidates?.[0]?.content?.parts || []).map((p: any) => (p.thought ? '' : p.text || '')).join(''); }
      last = r.status; if (![404, 429, 403, 503].includes(r.status)) break; // try the next free model on not-found / quota / overload
    }
    throw new Error(`provider ${last}`);
  }
  if (provider() === 'openai') {
    const content = user.map((c) => (c.type === 'text' ? { type: 'text', text: c.text } : { type: 'image_url', image_url: { url: `data:${c.source.media_type};base64,${c.source.data}` } }));
    const r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({ model: process.env.AI_MODEL || 'gpt-4o-mini', max_tokens: maxTokens, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: system }, { role: 'user', content }] }) });
    if (!r.ok) throw new Error(`provider ${r.status}`); const j: any = await r.json(); return j.choices?.[0]?.message?.content || '';
  }
  const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY!, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: process.env.AI_MODEL || 'claude-sonnet-5-5', max_tokens: maxTokens, system, messages: [{ role: 'user', content: user }] }) });
  if (!r.ok) throw new Error(`provider ${r.status}`); const j: any = await r.json(); return (j.content || []).map((c: any) => c.text || '').join('');
}
const parse = (raw: string) => JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
const str = (v: any, n: number) => String(v ?? '').slice(0, n);
const list = (v: any, k: number, n: number) => (Array.isArray(v) ? v : []).slice(0, k).map((x: any) => str(x, n));

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return res.status(200).json({ configured: Boolean(key()), provider: key() ? provider() : null });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!key()) return res.status(503).json({ error: 'AI not configured' });
  const ip = String(req.headers['x-forwarded-for'] || 'local').split(',')[0];
  if (limited(ip)) return res.status(429).json({ error: 'Too many requests. Please wait a minute.' });
  const b = req.body || {}; const lang = b.lang === 'hi' ? 'Hindi' : 'English';
  const text = b.text; const image = b.image; const role = str(b.role || 'You are a helpful assistant.', 1500);
  if (!text && !image) return res.status(400).json({ error: 'Send text or an image.' });
  if (text && (typeof text !== 'string' || text.length > 3000)) return res.status(400).json({ error: 'Text too long.' });
  try {
    const content: any[] = [];
    if (image) {
      const m = /^data:(image\/(jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(image);
      if (!m) return res.status(400).json({ error: 'Unsupported image.' }); if (m[3].length > 3_500_000) return res.status(413).json({ error: 'Image too large.' });
      content.push({ type: 'image', source: { type: 'base64', media_type: m[1], data: m[3] } });
    }
    content.push({ type: 'text', text: `User input: ${text ? JSON.stringify(text) : '(photo only)'}` });
    const j = parse(await callModel(SYSTEM(role, lang), content, 1400));
    const steps = (Array.isArray(j.steps) ? j.steps : []).slice(0, 3).map((s: any) => ({ title: str(s.title, 90), detail: str(s.detail, 500) }));
    return res.status(200).json({
      title: str(j.title, 90), summary: str(j.summary, 500), points: list(j.points, 4, 200), steps, tips: list(j.tips, 3, 200),
      followUps: list(j.followUps, 3, 160), urgent: j.urgent ? str(j.urgent, 160) : null,
    });
  } catch {
    return res.status(502).json({ error: 'AI request failed. The app will use its on-device engine.' });
  }
}
