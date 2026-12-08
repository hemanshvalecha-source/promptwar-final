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
  monsoon:     { primary: '#0369A1', secondary: '#0891B2', accent: '#38BDF8', tint: '#EFF8FD', ink: '#0B2233' }, // monsoon blue / teal
  monsoonGreen: { primary: '#2E7D32', secondary: '#0F766E', accent: '#F59E0B', tint: '#FBF6EC', ink: '#22261C' }, // monsoon green + warm amber on cream
  safety:      { primary: '#BE123C', secondary: '#7C3AED', accent: '#F97316', tint: '#FFF1F2', ink: '#2A0A14' }, // rose / violet
} as const;

export const CONFIG = {
  // 1. Name + hero line ---------------------------------------------------------------------------
  name: 'Monsoon Shield',
  tagline: 'When the rain comes, Jabalpur stays ready.',
  taglineHi: 'Jab baarish aaye, Jabalpur tayyar rahe.',
  heroSub: 'Turn up the rain on a model neighbourhood, see which streets flood, clear a blocked drain and replay the storm. Then follow the water all the way to the Narmada.',
  heroSubHi: 'एक मॉडल मोहल्ले पर बारिश बढ़ाइए, देखिए कौन सी सड़कें डूबती हैं, बंद नाली साफ़ कीजिए और वही बारिश दोबारा चलाइए। फिर पानी के पीछे नर्मदा तक चलिए।',
  city: 'Jabalpur',

  // 2. Colours + drone video ----------------------------------------------------------------------
  palette: 'monsoonGreen' as keyof typeof PALETTES,
  droneTopic: 'water' as DroneTopic | string,
  droneAlt: 1 as 0 | 1, // Kerala flooded fields in monsoon (OvO Films / Pexels)

  // 3. The AI's job (sent to Gemini as the system prompt; keep the JSON shape in api/ai.ts) --------
  aiRole: 'You are Monsoon Shield, a calm monsoon-safety helper for residents of Jabalpur, Madhya Pradesh. Give practical advice about waterlogging, open drains, flooded roads and staying safe in heavy rain. For danger to life, tell people to call 112. Point to IMD and NDMA Sachet for official warnings. Never invent phone numbers, rainfall figures, place names or statistics.',
  inputLabel: 'Ask about rain, flooding or drains',
  inputPlaceholder: 'e.g. Water is entering my lane, what should I do first?',
  samples: [
    'Water is knee-deep on my street. Is it safe to ride my scooter through it?',
    'The drain outside my house is blocked with plastic. Who do I tell?',
    'Heavy rain is forecast tonight. How do I prepare my home?',
  ],

  // 4. First-visit guide + How it works ----------------------------------------------------------
  steps: [
    { title: 'Report a hazard', text: 'Seen waterlogging or a blocked drain? File it in under a minute, by typing or speaking. No sign-up.', hi: { title: 'खतरे की सूचना दें', text: 'जलभराव या बंद नाली देखी? एक मिनट में बताइए, लिखकर या बोलकर। कोई साइन-अप नहीं।' } },
    { title: 'Run a storm', text: 'Run the judge demo storm on three model streets and watch School Lane fill up minute by minute.', hi: { title: 'बारिश चलाएँ', text: 'तीन मॉडल सड़कों पर जज डेमो बारिश चलाइए और स्कूल लेन को मिनट-दर-मिनट भरते देखिए।' } },
    { title: 'Spend one upgrade', text: 'Clear an inlet or increase treatment diversion, then replay the same rain and compare.', hi: { title: 'एक सुधार चुनें', text: 'इनलेट साफ़ करें या ट्रीटमेंट डायवर्ज़न बढ़ाएँ, फिर वही बारिश दोबारा चलाकर तुलना करें।' } },
    { title: 'Follow the water', text: 'Sadak se paani toh nikal gaya… par gaya kahaan? Trace it through Khandari Nala to the Narmada.', hi: { title: 'पानी का रास्ता देखें', text: 'सड़क से पानी तो निकल गया… पर गया कहाँ? खंदारी नाले से नर्मदा तक देखिए।' } },
  ],


  // 5. Home scroll story: city -> street -> river ------------------------------------------------
  story: [
    { kicker: 'Rain', title: 'The sky opens over the city.', text: 'A few hours of heavy monsoon rain on roofs and roads that cannot soak it up.' },
    { kicker: 'Street', title: 'A blocked drain decides who floods.', text: 'Plastic and silt in one drain can push water into a whole lane of homes.' },
    { kicker: 'River', title: 'Every drop ends up somewhere.', text: 'Drains empty into nalas, and nalas into the Narmada.' },
  ],

  // 6. Real-world links (real, working sites) ---------------------------------------------------
  links: [
    { label: 'Official weather warnings', note: 'India Meteorological Department', url: 'https://mausam.imd.gov.in/' },
    { label: 'Disaster alerts for your area', note: 'NDMA Sachet', url: 'https://sachet.ndma.gov.in/' },
    { label: 'Flood safety guidance', note: 'National Disaster Management Authority', url: 'https://ndma.gov.in/' },
  ],

  footerNote: 'Built for PromptWar 2026, Jabalpur. All flood numbers are simulations for learning, not official forecasts. In an emergency call 112.',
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
