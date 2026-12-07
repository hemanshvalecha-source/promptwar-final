# CUSTOMIZE: the 5-minute swap on competition day

Almost everything lives in **`src/config.ts`**. Change it, save, push. Vercel redeploys by itself.

## 1. Name + hero line (1 min)
In `src/config.ts` set `name`, `tagline` (one bold promise), `heroSub` and `city`.
Also change `<title>` and the description in `index.html`, and the colour of `public/favicon.svg` if you like.

## 2. Colours + drone video (1 min)
- `palette:` choose one of `health`, `agriculture`, `food`, `finance`, `education`, `environment`, `civic`, `safety`
  (or add a new palette to `PALETTES` with 5 hex colours).
- `droneTopic:` one of `agriculture, healthcare, education, water, environment, traffic, waste, energy, disaster, rural, safety, tourism`
  (or paste the problem statement: it keyword-matches). `droneAlt: 1` gives the second clip.
  All 24 clips are verified Pexels clips, credited automatically. List: `src/lib/droneClips.ts`.

## 3. The AI's job (1 min)
- `aiRole:` one paragraph telling Gemini who it is for the topic (e.g. "You are a crop advisor for small farmers in MP…").
- `inputLabel`, `inputPlaceholder`, and 3 realistic `samples` (these power the **Live demo** button).
- Need a different answer shape? Edit the JSON in `SYSTEM` in `api/ai.ts` and the `Result` type in `src/lib/store.ts`.
- On-device fallback (no key / offline): add topic keywords to `RULES` in `src/lib/ai.ts`.

## 4. Guide, story and links (2 min)
- `steps:` the 4 "How it works" steps (first-visit guide, home page and /how).
- `story:` the 3 sticky scroll-story slides on the home page (problem → idea → impact). Use only real, sourced numbers.
- `links:` REAL websites for the topic, shown on every result ("Real-world links" tab). `{q}` inserts the user's question.
  Open each link once to check it works.

## 5. Ship
```bash
npm install && npm run build   # must pass
git add -A && git commit -m "Topic: <name>" && git push
```
Then open `/qr` on the live site and print or show the QR card to judges.

## What's already built in
- Drone video hero (autoplay, still-photo fallback on slow networks / reduced motion)
- Free AI via Gemini (`GEMINI_API_KEY` in Vercel) with on-device fallback, clearly labelled
- Voice typing + read aloud with Female/Male voice, Hindi + English toggle
- Live demo button (guest login → sample filled in), WhatsApp share, PDF download, `/qr` page
- First-visit "How it works" guide (also on the ? button), tabbed results, multi-page nav menu
- Scroll reveals on every page (staggered), sticky scroll story (CSS sticky, no GSAP pin), progress bar, card glow
- Zoom page transition: old page zooms out, new page zooms in, contents float in one after another
  (`ZoomRoutes` in `src/components/Shell.tsx`, CSS at the end of `src/styles.css`)

## Pages
`/` home · `/app` try it · `/result/:id` tabbed answer · `/saved` history · `/how` · `/login` (guest demo) · `/qr`
Add a page: create it in `src/pages/`, add a `<Route>` in `src/App.tsx` and an entry in `NAV` in `src/components/Shell.tsx`.
