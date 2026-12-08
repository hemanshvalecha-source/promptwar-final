// Category suggestion for a report. 1) On-device AI: Transformers.js zero-shot classifier, lazy-loaded on request
// (the text never leaves the device; the first use downloads model files). 2) Fallback: a transparent English /
// Hindi / Hinglish keyword matcher, labelled "Keyword suggestion". The citizen always confirms the category.
import type { Category } from './reports';

export interface Suggestion { by: 'ai' | 'keyword'; top: Category; second?: Category; scores?: Record<string, number>; close: boolean }
export const MODEL_ID = 'onnx-community/multilingual-MiniLMv2-L6-mnli-xnli-ONNX';
const LABELS: Record<Exclude<Category, 'other'>, string> = {
  waterlogging: 'water collected on the road',
  blocked_drain: 'blocked or clogged drain',
  open_chamber: 'missing manhole cover or open chamber',
  drain_overflow: 'drain overflowing with water spilling out',
};

const KW: [Category, RegExp][] = [
  ['open_chamber', /manhole|chamber|cover|lid|dhakkan|ढक्कन|मैनहोल|चैंबर|khula|खुला/i],
  ['drain_overflow', /overflow|spill|bahar aa|बाहर आ|ufan|उफ|उफन|ubal|nikal raha|निकल रहा/i],
  ['blocked_drain', /block|clog|chok|leaves|plastic|garbage|kachra|कचरा|बंद|band|jam (hai|ho)|bhar gay|patt|पत्त/i],
  ['waterlogging', /waterlog|flood|standing water|knee|ankle|paani (jama|bhar)|पानी (जमा|भर)|जलभराव|jalbharav|road par paani|सड़क पर पानी|water on the road/i],
];
const NEG = /\b(not|no|isn't|nahi|nahin)\b|नहीं/i;

export function keywordSuggest(text: string): Suggestion | null {
  const hits = KW.filter(([, re]) => re.test(text)).map(([c]) => c);
  if (!hits.length) return null;
  // "drain" + "water coming out" → overflow beats blocked; negation makes us ask instead of guessing
  return { by: 'keyword', top: hits[0], second: hits[1], close: hits.length > 1 || NEG.test(text) };
}

let pipe: Promise<any> | null = null;
export function aiLoaded() { return pipe !== null; }
export async function aiSuggest(text: string, onProgress?: (pct: number | null, msg: string) => void): Promise<Suggestion> {
  if (!pipe) {
    pipe = (async () => {
      const { pipeline, env } = await import('@huggingface/transformers');
      env.allowLocalModels = false;
      return pipeline('zero-shot-classification', MODEL_ID, { dtype: 'q8', progress_callback: (p: any) => {
        if (p?.status === 'progress' && typeof p.progress === 'number') onProgress?.(Math.round(p.progress), p.file || '');
        else if (p?.status) onProgress?.(null, String(p.status)); } });
    })().catch((e) => { pipe = null; throw e; });
  }
  const clf = await pipe;
  const out = await clf(text, Object.values(LABELS), { multi_label: false, hypothesis_template: 'This report is about {}.' });
  const ids = Object.keys(LABELS) as Exclude<Category, 'other'>[];
  const byLabel = (l: string) => ids.find((k) => LABELS[k] === l)!;
  const scores: Record<string, number> = {}; out.labels.forEach((l: string, i: number) => { scores[byLabel(l)] = out.scores[i]; });
  const top = byLabel(out.labels[0]), second = byLabel(out.labels[1]);
  return { by: 'ai', top, second, scores, close: out.scores[0] - out.scores[1] < 0.15 };
}
