// ============================================================================
//  ONE FILE TO CUSTOMIZE ON COMPETITION DAY. See CUSTOMIZE.md for the 5-minute steps.
//  Everything below is PLACEHOLDER text: replace it with the topic you get on the day.
// ============================================================================
import type { DroneTopic } from './lib/droneClips';

/** Topic palettes. Pick one with `palette:` below, or add your own. */
export const PALETTES = {
  health:      { primary: '#0F766E', secondary: '#0EA5E9', accent: '#14B8A6', tint: '#F0FDFA', ink: '#0B2530' }, // teal / blue
  agriculture: { primary: '#3F7D20', secondary: '#A3B18A', accent: '#D4A017', tint: '#F6F8EE', ink: '#1F2A14' }, // greens / earthy
  food:        { primary: '#C2410C', secondary: '#EA580C', accent: '#F59E0B', tint: '#FFF7ED', ink: '#2B160A' }, // warm terracotta
  finance:     { primary: '#1E3A8A', secondary: '#334155', accent: '#C9A227', tint: '#F5F7FB', ink: '#0B1430' }, // navy / gold
  education:   { primary: '#4F46E5', secondary: '#7C3AED', accent: '#F59E0B', tint: '#F5F3FF', ink: '#14123A' }, // indigo / violet
  environment: { primary: '#15803D', secondary: '#0891B2', accent: '#84CC16', tint: '#F0FDF4', ink: '#0C2414' }, // green / water
  civic:       { primary: '#4F46E5', secondary: '#0D9488', accent: '#22D3EE', tint: '#F5F7FF', ink: '#081426' }, // JanSahayak colours
  safety:      { primary: '#BE123C', secondary: '#7C3AED', accent: '#F97316', tint: '#FFF1F2', ink: '#2A0A14' }, // rose / violet
} as const;

export const CONFIG = {
  // 1. Name + hero line ---------------------------------------------------------------------------
  name: 'AppName',
  tagline: 'One sharp promise in under ten words.',
  heroSub: 'Describe your situation by voice or text, in Hindi or English. Get a clear answer, three practical steps and real links to act on.',
  city: 'Jabalpur',                       // used in copy only; change or leave empty

  // 2. Colours + drone video ----------------------------------------------------------------------
  palette: 'health' as keyof typeof PALETTES,
  /** A topic key (agriculture, healthcare, education, water, environment, traffic, waste, energy, disaster,
   *  rural, safety, tourism) or any text: clipFor() keyword-matches it. 0 or 1 picks the alternate shot. */
  droneTopic: 'healthcare' as DroneTopic | string,
  droneAlt: 0 as 0 | 1,

  // 3. The AI's job (sent to Gemini as the system prompt; keep the JSON shape in api/ai.ts) --------
  aiRole: 'You are a friendly, practical assistant for people in India. Explain simply. Never invent phone numbers, laws, prices or statistics.',
  inputLabel: 'What do you need help with?',
  inputPlaceholder: 'Type or speak your situation in Hindi or English…',
  /** One-tap sample inputs for the Live demo (write realistic questions for the topic). */
  samples: [
    'Replace with sample question 1 for the topic',
    'Replace with sample question 2 for the topic',
    'Replace with sample question 3 for the topic',
  ],

  // 4. First-visit guide + How it works (also used on the home page) -------------------------------
  steps: [
    { title: 'Tell us', text: 'Type or speak your situation in Hindi or English.' },
    { title: 'Understand', text: 'AI reads it and explains what is going on in plain words.' },
    { title: 'Act', text: 'Get three clear steps and real links you can open right now.' },
    { title: 'Share', text: 'Listen to it, download a PDF or send it on WhatsApp.' },
  ],

  // 5. Home page scroll story (sticky, CSS only). Photos default to the topic drone stills. ---------
  story: [
    { kicker: 'The problem', title: 'Replace with the problem in one line.', text: 'Who faces it, where, and why it matters. Use real, sourced numbers only.' },
    { kicker: 'Our idea', title: 'Replace with the idea in one line.', text: 'What the app does differently, in one or two sentences.' },
    { kicker: 'The impact', title: 'Replace with the outcome in one line.', text: 'What changes for the person after using it.' },
  ],

  // 6. Real-world links shown on every result (must be REAL, working sites for the topic). ----------
  //    `{q}` is replaced with the user's question (URL-encoded) so search links are relevant.
  links: [
    { label: 'Find services near you', note: 'Google Maps search', url: 'https://www.google.com/maps/search/{q}' },
    { label: 'Government schemes', note: 'myScheme (Govt. of India)', url: 'https://www.myscheme.gov.in/' },
    { label: 'National portal', note: 'india.gov.in', url: 'https://www.india.gov.in/' },
  ],

  footerNote: 'Built for PromptWar 2026. Answers are guidance, not professional advice.',
};

export const THEME = PALETTES[CONFIG.palette];

/** Writes the palette into CSS variables (called once in main.tsx). */
export function applyTheme() {
  const r = document.documentElement.style;
  r.setProperty('--primary', THEME.primary); r.setProperty('--secondary', THEME.secondary);
  r.setProperty('--accent', THEME.accent); r.setProperty('--tint', THEME.tint); r.setProperty('--ink', THEME.ink);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME.primary);
  document.title = `${CONFIG.name} – ${CONFIG.tagline}`;
}
