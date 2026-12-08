# Monsoon Shield · Jabalpur

**Jab baarish aaye, Jabalpur tayyar rahe.**
Draft README, to be finalised in Antigravity before submission.

Live: https://promptwar-final.vercel.app

## The problem (PromptWar topic #4, Project Monsoon Shield)

Every monsoon, Jabalpur streets fill with water when drains and inlets are blocked. Fixing the street does not end the story. The water goes somewhere, often through nalas toward the Narmada. Monsoon Shield lets citizens report hazards, and lets anyone test "what if we cleared this drain?" on a small, transparent model. It then follows the water past the street: *Sadak se paani toh nikal gaya… par gaya kahaan?*

## Pages

| Route | What it does |
|---|---|
| `/` Home | Drone river hero with WebGL lens raindrops, plus a live sample result from the engine |
| `/report` Report a Hazard | Category, landmark (or tap on map), description by typing **or speaking**, optional photo. Gives a reference ID. "My Reports" lets you delete your own reports |
| `/simulator` Flood Simulator | Run a storm (presets or custom mm/hr and minutes) on three model streets, minute by minute. Hotspot panel, simulated warning with **read-aloud** |
| `/river` Follow the Water | Five stages: street → drain → Khandari Nala (illustrative route) → treatment fork → Narmada, with a dated evidence pin at Gwarighat |
| `/compare` Compare Runs | Spend one upgrade (clear School Lane inlet, clear Market Road inlet, or more treatment diversion) and compare against the baseline. Print view |
| `/app` Ask AI | Optional Gemini helper (free tier, key held on the server), with an on-device fallback. It never issues official warnings |

Hindi and English throughout (toggle in the nav).

## Run it

```bash
npm install
npm run dev
npm run build
npx tsx scripts-test-engine.ts   # engine acceptance tests
```

Optional: set `GEMINI_API_KEY` in Vercel for the Ask AI page. Without it, the page uses the labelled on-device fallback.

## Architecture

- React 18 + Vite + TypeScript, react-router. Deployed on Vercel.
- `src/lib/engine.ts`: pure, deterministic water-balance engine (no randomness).
- `src/lib/runs.ts`: baseline and one alternative run, shared by the Simulator, River and Compare pages.
- `src/lib/reports.ts`: reports stored in IndexedDB on the device (falls back to memory). Photos are re-encoded to a small JPEG, which removes EXIF location data.
- `src/lib/classify.ts`: category suggestion. It uses an on-device multilingual zero-shot model through Transformers.js (downloaded once on first use and then cached by the browser), and a keyword fallback (English, Hindi and Hinglish).
- `src/components/FloodMap.tsx`: SVG schematic map (not a real street map).
- `api/ai.ts`: Vercel function calling Gemini's free tier.

## The model (synthetic, labelled in the app)

Each minute, for each street: runoff = rain (mm/min) × area (m²) × runoff coefficient (1 mm on 1 m² = 1 litre). The inlet drains up to its capacity, and the rest ponds on the street. Depth = ponded litres ÷ (area × 10). A street counts as flooded at 2 cm or more. Drained street water joins background flow at the junction. Treatment diversion takes up to its capacity, and the rest bypasses treatment.

The water balance is checked every minute: runoff + background = ponded + diverted + bypass.

Reference storm, 60 mm/hr for 10 minutes (all values are synthetic and test-checked):

| Run | Ponded (L) | Diverted (L) | Bypass (L) | Flooded streets |
|---|---|---|---|---|
| Baseline | 7,700 | 19,000 | 1,350 | 2 |
| Clear School Lane inlet | 3,700 | 19,000 | 5,350 | 1 |
| Increase diversion to 2,300 L/min | 7,700 | 20,350 | 0 | 2 |

The lesson: a drier street can mean more untreated water reaching the river. These are model litres, not measurements of Jabalpur.

## Sources (used only where verified)

- Poornima Sharma (2018), *Water Quality of River Narmada at Gwari Ghat Jabalpur…*, Journal of Applied & Environmental Microbiology 6(1):25–29, DOI 10.12691/jaem-6-1-4. https://pubs.sciepub.com/jaem/6/1/4/index.html
- NIUA (2018), *Urban Wastewater Management in Madhya Pradesh: A City Level Sanitation Study*. https://niua.in/intranet/sites/default/files/2224.pdf
- JMC reply dated 22 Sep 2025, reproduced in the MPPCB status report before the NGT. https://www.greentribunal.gov.in/sites/default/files/news_updates/Status%20Report%20of%20MP%20PCB%20in%20MA%2015-2024.pdf
- Official alerts and help: Jabalpur district helplines (https://jabalpur.nic.in/en/helpline/), NDMA Sachet (https://sachet.ndma.gov.in/), IMD (https://mausam.imd.gov.in/).

Not used, because they could not be verified during the build: CAG figures about Khandari Nala, and CWC turbidity figures. The Khandari Nala route on the River page is **illustrative**.

## Privacy

- No sign-up.
- Reports stay on the device that made them (IndexedDB).
- Two sample reports are clearly marked "Sample".
- Every citizen report is shown as "Citizen-reported · Unverified".
- Simulated warnings are labelled SIMULATION, and the page points to official channels.

## Credits

- Drone video: "Aerial View of River in Indian Monsoon" by Nitin Khajotia (Pexels 30372385).
- Rain overlay: Zaheer Ahmad (Pexels 36344044). Both under the Pexels License.
- Fonts: Instrument Serif, Inter, Plus Jakarta Sans, Noto Sans Devanagari (Google Fonts).
- AI model: onnx-community/multilingual-MiniLMv2-L6-mnli-xnli-ONNX (Hugging Face) through Transformers.js.

## Limits

- The map and streets are a schematic model, not real Jabalpur geometry.
- Reports are stored only on the device; they are not sent to the municipal corporation.
- Voice input depends on browser support (works in Chrome).

## 90-second demo

1. Home → **Run a storm**: the judge storm plays. School Lane floods to 8 cm.
2. Click **Try clearing this inlet** → Compare shows ponded water dropping from 7,700 L to 3,700 L, while bypass rises from 1,350 L to 5,350 L.
3. **Follow the Water** → Play journey → Gwarighat evidence pin.
4. **Report a Hazard** → speak a description → Suggest a category → Submit → reference ID and map pin.
5. Switch to हिंदी, then use read-aloud on the warning.
