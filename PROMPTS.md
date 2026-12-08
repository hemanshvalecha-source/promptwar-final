# PROMPTS.md

Truthful log of how this project was built with AI assistance on 8 Dec 2026 (PromptWar).

## Tools
- Claude (Claude Code) wrote most of the code in this repository.
- Google Antigravity is the primary IDE for review, final edits and the README.
- Gemini (free tier) powers the optional in-app "Ask AI" helper at runtime.

## How the build went (in order)
1. Chose topic #4 (Project Monsoon Shield). The idea: a flood simulator for Jabalpur, plus "Follow the Water", tracing where street water goes after it leaves the street (Khandari Nala → Narmada).
2. Home hero iterations, prompted by me:
   - A moving river drone video.
   - Greener palette.
   - "Real rain and realistic drops on the drone camera" (became a WebGL lens-drop shader plus a real rain overlay).
   - A slight zoom movement.
   - A warm amber overlay instead of white haze.
   - Better typography (Instrument Serif italic plus bold sans).
3. Wrote a master build prompt (below) defining five routes, a deterministic water-balance engine with an acceptance table, citizen reporting, on-device AI category suggestion, Hindi/English, voice input, and read-aloud.
4. Claude built the engine first and checked it against the acceptance table (`scripts-test-engine.ts`). Then it built the Simulator, Report, Follow the Water and Compare pages. Sources were checked before use. Claims that could not be verified were left out.
5. Follow-ups during the build: "speaking option is there?" (voice input + read-aloud), and keeping Gemini as a labelled, optional helper.

## Master build prompt (verbatim)

# Monsoon Shield | Master website build prompt

You are the implementation engineer and interaction designer for our PromptWars × ZeroTheory interschool hackathon entry. Build the working website in the project you have been given. Read the existing interface, connect its controls to real behaviour, run the app, and fix the problems you find. We have about **three to four hours**. A judge should be able to understand the idea, try it on a phone, and change the outcome of a storm within ninety seconds.

## The project to build

We chose **Problem 04, Project Monsoon Shield — Disaster Management & Urban Resilience**. Our city is **Jabalpur, Madhya Pradesh, India**. Our main job is to help residents understand waterlogging and monsoon hazards, report what they observe, and explore how decisions affect street flooding. We are borrowing one idea from **Project Narmada**. Its name in our website is **Follow the Water**.

Here is the moment the product is built around. A citizen reports a blocked drain. A judge runs a model storm, sees water collect on a low street and tries clearing the inlet in the simulation. The street drains faster. The presenter asks, **“Sadak se paani toh nikal gaya… par gaya kahaan?”** The judge taps **Follow the Water**. The camera follows a simplified route through the Khandari Nala drainage system toward the Narmada. A junction shows how much mixed flow goes toward sewage treatment and how much bypasses it. The judge replays the same rain with a different intervention and discovers that a drier street and a smaller river discharge are two distinct outcomes.

Use this as the design test for every screen. Can someone report a real observation? Can they tell what is hypothetical? Can they change something, see the consequence and explain it to a friend? Two groups will use the demo: a resident on a phone and a judge exploring the model on a laptop. Give both an obvious first action.

## Start inside the existing project

1. Inspect the repo instructions, file tree, package manifest and lockfile, routes, existing design, assets, README, prompt log and working-tree changes. Run the existing app through its normal entry point. If the team has already built a landing page, map, brand or navigation shell, use it as the starting point. Wire up components already being designed by teammates. Preserve their work and make targeted edits.
2. Use the existing framework and package manager. For an empty project only, a suitable starting point is React, TypeScript and Vite with a client router and a static deployment. An existing Next.js App Router project is equally suitable. Use a single stack, one routing system and one simulation engine. A shared database is optional; a functioning citizen reporting page is essential.
3. Make the default build run without payment, accounts, API keys, government integrations or a map-tile token. The selected runtime AI approach is an on-device model through **Transformers.js**. Budget the first model download separately from the page load. The storm calculations and report-submission path run independently of AI.
4. The handbook calls for Google Antigravity as the primary development environment subject to participant age and account eligibility, GitHub source and history, a working prototype, README.md and PROMPTS.md. Work within the eligible setup provided by the team. Record the tools and iterations actually used. Use public or synthetic data, label simulated predictions and alerts, and avoid collecting confidential information.
5. Implement a working slice immediately. If an optional library, external asset or backend takes too long, use the simpler path described below and continue. At handoff, state exactly which paths worked on the device you tested.

## Delivery order for the competition clock

| Time in the three-hour build | Working checkpoint |
| --- | --- |
| 0–15 minutes | Run the repo, identify reusable UI, establish the five routes and the sample Jabalpur area. Both main actions on Home navigate correctly. |
| 15–55 minutes | A repeatable storm runs on an interactive 2D map. Rain controls change the result. Playback, a selectable hotspot and a saved baseline work. |
| 55–85 minutes | A citizen can enter a report, save it, receive an ID, refresh and reopen its map pin. Make this work with manual category selection first. |
| 85–120 minutes | Follow the Water uses the simulator's actual output. A one-upgrade replay produces a working before-and-after comparison with the same rainfall. |
| 120–150 minutes | Complete the on-device suggestion path, Hindi/English core flow, historical evidence pin, simulated warning read-aloud where supported and essential visual polish. Start the model download or prepare the demo cache earlier if useful. |
| Final 30 minutes | Run the arithmetic checks and both user journeys. Test a narrow screen and a failed model download. Try the production build, finish the GitHub handoff and rehearse. |

If a fourth hour is available, use it **before the final test window**. Prioritise the cinematic street cutaway and camera transition, a polished photo attachment, voice input and a print-ready comparison. Promote any of these earlier if the existing UI already supports it. Finish small features completely. Omit a non-working control from the released interface and record its status in the README.

## Five routes, one continuous experience

| Route | Navigation label | Main action | Success condition |
| --- | --- | --- | --- |
| / | Home | Run a storm or Report a hazard | A first-time visitor can enter either flow immediately. |
| /report | Report a Hazard | Submit an observation | A persistent ID and a correctly labelled map pin exist. |
| /simulator | Flood Simulator | Run and inspect a storm | A change in inputs produces a repeatable physical result. |
| /river | Follow the Water | Trace the selected run | Street storage, treatment diversion and river bypass agree with the model. |
| /compare | Compare Runs | Replay one upgrade | The judge sees two outcomes at the same time in the same storm. |

A header language switch and a persistent route to reporting are available across the app. Keep the selected run, time cursor and comparison context while navigating. The report form preserves unfinished input when the user opens the map or changes language. On a direct visit to /river or /compare without saved data, offer **Try a sample storm** that creates a real, selectable run. Back, refresh and deep links should behave predictably.

## Home | Show the two reasons to open this site

Use **Monsoon Shield** as the product name and **Jabalpur** as the location. If headline copy is needed, try “Where does Jabalpur’s rainwater go?” with the two actions **Run a storm** and **Report a hazard**. In Hindi, examples are **सिमुलेशन चलाएँ** and **खतरे की सूचना दें**. Match an existing team-approved hero where it already works.

Show a real or properly licensed photograph of an Indian monsoon street or river, with space for text and enough contrast. Use an authentic Jabalpur image if its location and reuse rights can be established. A generic photograph of an Indian street gets an illustrative caption where needed. Record image attribution. The hero must work with a local fallback image or a meaningful static map if the preferred asset is missing.

Make the first interaction fast. **Run a storm** opens a prepared scenario with one clearly visible Run control, or launches that scenario immediately if the button says it does. **Report a hazard** opens the actual citizen form. Below the hero, a short preview may show what happens when a drain clears. Power it from the same sample model or clearly present it as an illustration. Use measured values only when an actual run exists. Avoid decorative counters and invented citizen totals.

## Report a Hazard | A full citizen-facing page

This route is a first-class deliverable. Place it in the main navigation and give it a prominent entry from the map. A person standing somewhere dry with a phone should be able to file an observation in under a minute.

- **What happened?** Offer waterlogging, blocked drain, uncovered manhole or open drainage chamber, overflowing drain, and Other / unsure. A blocked drain describes an obstruction. An overflowing drain describes water spilling out. An uncovered chamber describes a missing cover. A user can select the most important observation if several apply.
- **Where?** Provide a short list of demo landmarks or areas and a “Choose on map” option. Show the chosen landmark in text. Allow a report with a rough location. A generalised map pin is sufficient. No sign-in, name, phone number or residential address is needed for the judging flow.
- **Describe it.** Accept natural English, Hindi or Hinglish. A short optional description adds context to a manually selected category. If the user wants an AI suggestion, require enough descriptive text to analyse. A missing optional detail must never prevent a usable manual report.
- **Photo.** Where supported, offer the camera or gallery and permit an existing photo. Show a thumbnail and a remove action. A 5 MB input limit is a reasonable prototype default. Validate type and decode success. Resize/re-encode a private thumbnail before persistence so embedded location metadata is discarded. A failed image upload leaves the text and selected location intact. Do not require approaching a hazard to photograph it.
- **Review.** Display the category, approximate location, description and optional thumbnail. The citizen can correct each field, including any AI suggestion. Typing and tapping are always available. Voice is an enhancement with an editable transcript.
- **Submit.** Save successfully before showing success. Use one stable ID per submission attempt; a double tap, network retry or rerender must produce one report. Display a short reference, the time, storage mode and **View pin**. A local demo receipt could read “Saved on this device · Citizen-reported · Unverified.” A shared app receipt should say what its backend actually saved.
- **My Reports.** Include a tab or panel on /report. Open a previous report, view its pin and delete your own entry. Support an empty state and useful feedback when storage is unavailable. Only show “under review” or “resolved” when a real authorised action recorded that status. Do not imply that Jabalpur Municipal Corporation has received a prototype report.

**Report-to-map bridge.** On submission, the new pin is immediately selectable in the map's citizen reports layer. Its icon and label distinguish it from modelled flooding. For a blocked-drain report at a pre-mapped demo street, offer **Try this blockage in the simulator**. That button explicitly creates a hypothetical scenario for the selected street. An unverified report by itself does not change the simulation or trigger an emergency warning. For other pins, show the observation without inventing a drainage connection.

## On-device AI for reporting

Use the npm package **@huggingface/transformers** and a real browser-compatible ONNX model. It suggests a category from text; the citizen has the final choice. The website needs no hosted Claude or Gemini API, cloud inference key, paid credit, account-sharing arrangement or proxy for this feature.

1. Prefer a single model that works with the team's English and Hindi examples. A candidate is **onnx-community/multilingual-MiniLMv2-L6-mnli-xnli-ONNX** with the Transformers.js zero-shot-classification pipeline. Check supported quantised weights and the installed package API before selecting the dtype. Test on the actual competition laptop. If download size or compatibility makes this impractical, the documented **Xenova/mobilebert-uncased-mnli** English classifier is a smaller alternative. Ship one validated model. For languages untested by that model, use the explicitly labelled matching or manual path below.
2. Lazy-load the classifier on request, reuse the loaded pipeline and cached weights, and keep the page interactive. Display download/loading progress where available. Explain that the first use downloads a model and that report text is analysed on the device. Cache or prewarm it on the judging laptop when permitted. Only claim offline AI after checking it with the network disabled.
3. Map model labels to stable category IDs such as waterlogging, blocked_drain, open_chamber and drain_overflow. Give the model descriptive labels. If the top suggestions are too close, offer two categories or ask the citizen to choose. A model score is a ranking signal; it must never become a flood probability. Protect against stale results if the person edits the text or confirms their own choice while inference is running.
4. When the model is unavailable, use an optional transparent English/Hindi/Hinglish phrase matcher or leave selection manual. Label a rule-based result **Keyword suggestion** and an actual inference **On-device AI suggestion**. An ambiguous sentence such as “There is a problem near the road” should lead to a choice. Support correction for negation and mixed observations. Saving a report must still work if the model host is blocked.
5. Test natural examples. “The drain outside the school is blocked with leaves” suggests blocked drain. “नाली से पानी बाहर आ रहा है” describes overflow. “Chamber ka dhakkan gayab hai” describes an uncovered chamber. “सड़क पर पानी जमा है” describes waterlogging. Record which examples and languages actually passed. An uploaded photo is supporting evidence; chemical contamination, exact water depth, structural safety and official severity cannot be read from its appearance.

Developer references for the classifier: use these to check the API and model files. [Transformers.js pipelines](https://huggingface.co/docs/transformers.js/en/api/pipelines) · [Multilingual model](https://huggingface.co/onnx-community/multilingual-MiniLMv2-L6-mnli-xnli-ONNX) · [English model](https://huggingface.co/Xenova/mobilebert-uncased-mnli).

## Flood Simulator | Let the judge run an experiment

Build the map as the largest object on this page. A vertical control panel can sit beside it on desktop. On mobile, use a compact control tray beneath an accessible map. Provide a table or list of streets with equivalent actions. The viewer must be able to understand one selected street on a small phone.

- Start with **School Lane**, **Market Crossing** and **Riverside Lane** as fictional street segments within a Jabalpur-inspired catchment. Mark them “Model streets”. Include an inlet and drain connection for each. A simple locally bundled neighbourhood diagram is enough to run the simulation. If a licensed basemap already exists, keep attribution visible and retain the local schematic for network failure.
- Supply presets such as Light rain, Heavy rain and Judge demo plus editable rain intensity in mm/hour and duration in minutes. Use a constant storm for the reference demo. Show the chosen values, units and a **Run storm** button. Start playback near the beginning; allow **Jump to end of rain** for a quick presentation. Changing multiple inputs should not silently overwrite a saved baseline.
- Map interactions include select street, inspect cause, play, pause, replay, scrub the timeline, and toggle layers for simulated flooding and citizen reports. Display elapsed model minutes. Use fill, pattern and a textual legend so that an accessible screenshot still communicates the result. Update plotted depth and summary numbers from the selected frame.
- The hotspot panel shows at least the street name, modelled depth, how much runoff entered that minute, how much the inlet could drain, and a sentence explaining the bottleneck. Example for the reference storm: “School Lane receives 1,000 L/min of runoff. Its partly blocked inlet can drain 600 L/min. The rest collects on the street.” Substitute actual selected-run figures for other scenarios.
- **Try clearing this drain** creates an alternative with the same rainfall, timestamps and starting conditions. In the one-upgrade challenge it spends one repair token. Display an optional virtual cutaway of road surface, grate, pipe and ponded water. This is a planning action by the player inside the model; user-facing copy must never invite residents to open a manhole or clear a drain during a flood.
- Show a local text warning when a demo street crosses the chosen educational threshold. Prefix it **Simulation** in both languages. Example: “Simulation · Water is collecting on School Lane.” An optional speaker reads the same text. Include a resource drawer linking to official public guidance. Real-world advisories open on the source agency's site. The prototype does not issue official warnings, contact residents or recommend a safe evacuation route.

## The model | Use one consistent water balance

Put the calculation in a pure, deterministic module independent of pages, map rendering, animation and AI. One unit of time is one model minute. Every page must read the same stored run inputs and computed frames. Keep full precision during calculation and round only for display. Validate non-finite, out-of-range and negative inputs at the boundary.

Use a deliberately simplified **street storage and drainage model**. Treat the catchment areas as distinct. Each street has a surface area, runoff coefficient, effective ponding footprint, inlet design capacity, and a blocked fraction. The effective ponding footprint represents a low part of the street. The model does not simulate full terrain hydraulics or river chemistry. Describe the assumptions in the methods drawer and README.

For each one-minute step:

~~~text
rainDepthMm = rainIntensityMmPerHour / 60
runoffLitres = rainDepthMm × streetAreaM2 × runoffCoefficient
availableLitres = previousPondedLitres + runoffLitres
inletCapacityLitresPerMinute = designCapacity × (1 − blockedFraction)
drainedLitres = min(availableLitres, inletCapacityLitresPerMinute)
pondedLitres = availableLitres − drainedLitres
meanPondedDepthCm = pondedLitres / (10 × pondingFootprintM2)

mixedInflowLitres = sum(drainedLitres across streets) + backgroundWastewaterLitres
divertedForTreatmentLitres = min(mixedInflowLitres, diversionCapacityLitresPerMinute)
riverBypassLitres = mixedInflowLitres − divertedForTreatmentLitres
~~~

One millimetre on one square metre is one litre. Both capacities operate for one minute in the equations above. Keep the fraction between zero and one and each footprint positive. The constant synthetic wastewater inflow enters the junction after street drainage. It does not create artificial street flooding in dry weather. Zero rain may still produce background flow toward treatment. Effective runoff already excludes rainfall losses through the selected runoff coefficient.

For every frame starting from dry streets, cumulative runoff plus cumulative background wastewater equals current ponded water plus cumulative diversion to treatment plus cumulative river bypass, within a small floating-point tolerance. Label the last quantity **Mixed flow bypassing treatment**. It contains rainwater and wastewater. It cannot be reported as litres of pure sewage, a measured pollutant mass, a contamination percentage, or a water-quality reading. Diversion counts the volume routed toward treatment in the model; it does not measure the efficiency of a real treatment plant.

Use an illustrative street threshold of 2 cm to count a “flooded model street” in the demo. Give its definition next to the metric. It is a display threshold for this educational model. A peak street count is the greatest number above the threshold at the same minute. Track peak depth, current ponded volume, diversion and bypass as separate values. Clearly label rate (L/min), accumulated volume (L), depth (cm), and timestamp. If you add a dry-weather tail, use zero further rainfall and keep other assumptions explicit. Compare both runs over identical windows. The default headline comparison is **at the end of rainfall**.

### A reference storm with exact expected results

These are invented engineering values chosen for a reproducible demonstration. Keep them with the sample configuration, labelled **Synthetic scenario**. The historical river evidence is a separate dataset.

| Model street | Surface area | Runoff coefficient | Ponding footprint | Inlet design capacity | Blocked fraction |
| --- | ---: | ---: | ---: | ---: | ---: |
| School Lane | 1,000 m² | 1.00 | 50 m² | 1,000 L/min | 0.40 |
| Market Crossing | 1,400 m² | 0.80 | 80 m² | 1,000 L/min | 0.25 |
| Riverside Lane | 900 m² | 0.65 | 100 m² | 900 L/min | 0.00 |

Use **60 mm/hour for 10 minutes**, with zero initial street storage, a synthetic background wastewater flow of **100 L/min**, and a baseline diversion capacity of **1,900 L/min**. For the first alternative, restore the School Lane inlet to its design capacity. For the second alternative, keep the baseline inlets and raise the diversion capacity to **2,300 L/min**. Each alternative branches directly from the baseline. Compute these values in the app. The table is an acceptance test.

| At minute 10 | Baseline | Clear School Lane inlet | Increase diversion |
| --- | ---: | ---: | ---: |
| Total effective street runoff | 27,050 L | 27,050 L | 27,050 L |
| Water still on the streets | 7,700 L | 3,700 L | 7,700 L |
| Mixed flow diverted for treatment | 19,000 L | 19,000 L | 20,350 L |
| Mixed flow bypassing treatment | 1,350 L | 5,350 L | 0 L |
| Model streets at or above 2 cm | 2 | 1 | 2 |

The baseline School Lane depth is 8 cm at minute 10. Market Crossing reaches 4.625 cm. Riverside Lane has drained its runoff. In this scenario, clearing the inlet relieves School Lane and sends more flow toward a downstream junction that is already at capacity. Increasing diversion eases river bypass while the upstream inlet obstruction persists. Let the UI show that trade-off. Different rainfall settings should produce different outcomes. The sample can produce zero bypass or zero flooded streets, and the visuals must handle both.

## Follow the Water | The transition from street to river

Start from the run and street the judge has selected. Keep the current time visible and let the user jump to the end or return to the street. Provide both a guided camera movement and **Skip animation**.

1. In the street view, show rainfall, water ponded on the surface and the portion entering the inlet. In the cutaway, draw a visible surface and drain with a direction marker. The water level should respond to the current frame.
2. Pull back to a simple drainage trace inspired by **Khandari Nala**. Give the trace an “Illustrative route” label. Use a documented place name and avoid claiming survey-accurate street alignments or placing the discharge at an unverified precise point on a real map.
3. At the diversion junction, draw two paths, one toward treatment and one toward the receiving river. Scale flow width, particles or the accompanying bars to the current rates. When bypass is zero, pause its moving markers and keep its label visible at zero. Pair colour with icons, line styles and text.
4. End on a river overview. Use a **Gwarighat historical sample** marker to open the dated source card. Place that marker in an evidence layer, independent of the synthetic streets and junction. It gives local context; it is not a laboratory reading of this simulated flow.
5. Let the user choose an improvement and replay. Show the fixed rainfall, point in time, accumulated diverted litres and accumulated bypass litres together. A wide layout can show the map and split chart side by side. A narrow layout should put the accessible numeric summary directly below the map.

For scientific accuracy, rain can dilute the concentration in a litre even as larger flows carry more material. Quantifying a pollutant load needs flow and a measured or explicitly assumed concentration. This prototype models mixed water volumes. Historical water measurements stay dated and independent of sliders. The animated river should not change into a toxic colour or declare a ghat safe or unsafe when a user moves a control.

## Compare Runs | One storm, one upgrade

Offer **One-upgrade challenge**. The judge gets one token to choose between clearing one partly blocked street inlet and increasing treatment diversion capacity. Show both choices and what physical constraint each changes. Use a plain action button per choice. In challenge mode choosing a new upgrade replaces the alternative, preserves the baseline and replays the same storm. A clearly labelled sandbox can allow multiple changes later.

On desktop, show aligned small maps or a before/after view at the same scale. Use the same threshold and legend on both maps. On mobile, use a Baseline / After toggle with the comparison table always accessible. Synchronise the time cursors. Show original value, new value, delta and units for flooded street count, peak depth, water still on streets and mixed flow bypassed. Define each time window. Explain zero and unchanged outcomes in ordinary language. A reduction in one metric does not make every outcome green.

Build the explanation from computed deltas. With the reference storm, a valid explanation is “Clearing the School Lane inlet left 4,000 fewer litres on the streets at minute 10. The downstream diversion was full, so another 4,000 litres of mixed flow bypassed treatment by that time.” Only display that wording for results that support it. For other runs generate the sentence from their actual values. Handle singular/plural, increases, decreases and equal values.

Provide **Print comparison / Save as PDF** using a tested print stylesheet and the browser print dialog. Print the project name, synthetic scenario label, run settings, chosen intervention, units, time window, comparison table and source links. Suppress navigation, animated imagery and private report details in print. Give the user a useful empty state if they reach Compare without two runs. No generic share link should suggest locally stored reports or runs are available on another device.

## Visual direction | Make the city and its water the focus

Aim for a photographic, locally grounded civic tool that a student team is proud to show on a projector. The memorable visual is a camera moving from a real-looking street into a legible drain cutaway and out toward a river. Spend the animation effort on that interaction. The report form should feel quick and calm even when the simulator feels cinematic.

- **Composition.** In a new design, let a photo or map span a large portion of the first view. Give the two main actions a clear home. Give the simulator a broad map, a compact control area, then the timeline. On the river page lead with the fork in the flow. On Compare lead with the two outcomes. Use spacing, simple dividers and grouping to guide attention. Preserve a polished existing visual identity.
- **Suggested palette for an unstyled project.** Deep ink #0B1F2A, river teal #087E82, rain blue #356EA3, warm paper #F5F3ED, and amber #D08B35 for selected attention points. Use darker accessible text on light backgrounds. Check contrast before placing small type on coloured surfaces. Reserve red for specific errors or an explicitly simulated severe condition. Include patterns and descriptive labels in legends.
- **Typography.** Use the project's existing typefaces. If starting fresh, use a readable family such as DM Sans or Atkinson Hyperlegible Next for controls and a suitable Devanagari fallback such as Noto Sans Devanagari. Use tabular numerals for changing metrics. Prevent “1,350 L” and signed deltas from shifting adjacent controls. Render Hindi matras, punctuation and multi-line button labels cleanly.
- **Motion.** Use a short, reversible city → neighbourhood → street camera transition. A second guided move follows the inlet → drain → treatment fork → Narmada. Anchor the zoom on features that matter. A highlighted street remains in view when a panel opens. Provide playback, pause, replay, skip and a static view. A slow device, reduced-motion setting or WebGL failure gets a complete labelled 2D experience.
- **Meaningful 3D.** If the interface team already has a 3D scene, connect its water plane, inlet and branch flow to the simulation frames. Otherwise build one small street section using simple geometry or layered CSS/Canvas before adding a heavy renderer. Show the road crown, depressed pooling area, grate, pipe and river connection with a readable scale or numeric depth. A modest cutaway that reacts correctly is sufficient; leave complex city meshes for spare time.
- **Assets.** Prefer original, licensed or openly reusable photographs; put attribution in the repo. Bundle the image needed for the main scene. Avoid random remote-image services and third-party hotlinks as startup dependencies. A synthetic or illustrative photo must never masquerade as a filed citizen report or proof of an actual event. Keep any historic evidence photos out of the app unless their reuse terms are suitable.
- **UI copy.** Use concrete verbs: Run storm, Pause, Clear inlet in model, Follow the water, Compare runs, Submit report, View pin. Surface provenance where it changes interpretation: “Simulated”, “Citizen-reported · Unverified”, “Sample report”, and “Historical measurement”. Avoid decorating every card with a badge, repeating the headline, or filling space with AI marketing claims. A citywide notification panel should only show events that exist in the app.
- **Small-screen details.** Aim for comfortable touch targets, generous labels and no horizontal scrolling at a 360-pixel viewport. Keep map gestures distinct from moving the page. Put the key actions within reach and let the form use a normal native keyboard. A map pin must have a text-list equivalent. For charts, expose the same numbers in an accessible table.

## Hindi, English and voice

Use a single translation dictionary for navigation, form labels, validation, units, status, legends, scenario explanations and buttons. Persist the language choice. Changing language midway through a report or storm keeps its inputs, selected street and time cursor. Keep citizen-entered descriptions in the language used to write them. Provide locally written translations of the core UI and simulation messages; the default UI must work without translation services.

| English | Hindi example |
| --- | --- |
| Report a hazard | खतरे की सूचना दें |
| Waterlogging | जलभराव |
| Blocked drain | बंद नाली |
| Uncovered manhole | खुला मैनहोल |
| Overflowing drain | उफनती नाली |
| Follow the water | पानी का रास्ता देखें |
| Compare runs | नतीजों की तुलना करें |
| Saved on this device | इस डिवाइस पर सेव हुआ |
| Simulated warning | सिमुलेशन की चेतावनी |

For read-aloud, use the browser's speech synthesis if a suitable voice is available. Start only on the user's tap. Expose Stop, cancel the previous utterance on navigation or language change, handle voices that appear asynchronously and retain the written text. If the system lacks a Hindi voice, explain that state in Hindi. Use short simulated messages. For optional voice reporting, request microphone access only after the person taps Speak. Explain the browser's speech service where relevant, keep an editable transcript, and preserve typing when recognition, connectivity or permission is unavailable. Always implement the accessible text path first.

## Evidence for the Jabalpur story

Store evidence as a small local list with its title, publisher, publication or filing date, measurement period where known, units, place, original URL and a concise interpretation. Keep the links usable without making the app depend on scraping them. Show an actual observation on the Gwarighat pin, a short source drawer on Follow the Water and the full references in the README. Distinguish a document's publication year from an exact sampling date. Use the following wording limits when describing results.

| Source | What it supports in the website |
| --- | --- |
| 2018 National Institute of Urban Affairs study, Urban Wastewater Management in Madhya Pradesh, Jabalpur annex, Table 11 | The study documented an untreated drain near Gwari Ghat and reported a rainy-season Narmada sample with biochemical oxygen demand **5 mg/L**, dissolved oxygen **7.9 mg/L**, and faecal coliform reported as too numerous to count. Label the card “Historical sample · Study published 2018”. BOD measures oxygen demand as organic material breaks down. The sample describes a particular place and sampling occasion. [NIUA report, Table 11](https://niua.in/intranet/sites/default/files/2224.pdf#page=104) |
| Comptroller and Auditor General performance audit of waste management in Madhya Pradesh, chapter on sewage | The audit team documented untreated sewage reaching the Narmada through the Jabalpur drain named Kandhari in the photo caption. “Khandari Nala” is the spelling used elsewhere in the app. This supports the historic pathway. It supplies neither a current discharge rate nor an exact street-to-river survey for this model. [CAG audit, printed p. 73](https://cag.gov.in/webroot/uploads/download_audit_report/2022/Report-WM-English-Final---28.06.2024-signed-0676953401f7ba0.48824106.pdf#page=97) |
| Jabalpur Municipal Corporation response reproduced in a 2025 Madhya Pradesh Pollution Control Board filing before the National Green Tribunal | JMC reported diversion of flow from Shah, Khandari and Moti drains toward treatment, subject to an exception during high rainy-season flows. Attribute that statement to JMC. Cite it as local context for a diversion-capacity scenario. The prototype's litres are synthetic. [MPPCB filing, reproduced response, item 4](https://www.greentribunal.gov.in/sites/default/files/news_updates/Status%20Report%20of%20MP%20PCB%20in%20MA%2015-2024.pdf#page=24) |
| Central Water Commission, Narmada Basin Water Quality Data Book 2023–24 | Optional comparison: average turbidity for June–October 2023 was **106.4 NTU upstream of Jabalpur** and **107.4 NTU downstream**. Turbidity describes cloudiness; suspended sediment can cloud water too. This comparison alone cannot identify sewage from a photograph or attribute the difference to Khandari Nala. [Upstream seasonal table](https://cwc.gov.in/sites/default/files/water-quality-data-book-2023-24-narmada-basin.pdf#page=184) · [Downstream seasonal table](https://cwc.gov.in/sites/default/files/water-quality-data-book-2023-24-narmada-basin.pdf#page=190) |

Use two simple official-resource links in the simulator or help drawer: [Jabalpur District Administration helplines](https://jabalpur.nic.in/en/helpline/) and [NDMA Sachet official alerts](https://sachet.ndma.gov.in/). Open them on an explicit click. Keep official guidance and app-generated scenarios visually distinct. Avoid displaying a phone number, an evacuation route, a live water level or an active warning without a verified current source and the correct context. A citizen observation is an unverified report and a synthetic map pin is a teaching example.

## Architecture and data flow

Fit the following responsibilities into the repo's existing conventions. Suggested responsibilities are more important than matching a new directory tree. Keep calculation, persistence, and display cleanly separated.

| Responsibility | What it owns |
| --- | --- |
| Scenario configuration | Synthetic streets and coordinates, units, rainfall presets, demo thresholds, allowed input bounds, model version and upgrade costs. |
| Simulation engine | A pure function that turns a validated scenario plus its intervention into a sequence of minute frames and a summary; deterministic tests for the reference storm. |
| Selected run and comparison | Stable baseline and alternative IDs, parent relationship, elapsed minute and playback state. Preserve historical baselines when deriving alternatives. |
| Reporting | Category selection, suggestion provenance, local receipt, optional thumbnail, validation and report storage. Both My Reports and the map read from this module. |
| Evidence and resources | Dated records and external source links, independent of scenario data or citizen reports. |
| Presentation | The map and accessible list, hotspot inspector, street cutaway, treatment fork, timeline, language switch, local alert, comparison and print view. All read from shared state. |

**Minimum data contracts.** Extend existing types where practical.

- **Street** stores a stable ID, translated label, illustrative map geometry, area, runoff coefficient, ponding footprint, inlet capacity and blocked fraction.
- **Scenario** stores its ID and model version, neighbourhood, rain intensity and duration or explicit rainfall series, dry-tail setting if present, background wastewater inflow, treatment diversion capacity and seeded street configuration.
- **Run** stores an immutable snapshot or a reproducible versioned configuration, an ID, baseline ID if it is an alternative, chosen upgrade and a creation timestamp. A frame exposes minute, per-street runoff/drained/ponded litres and mean depth, junction inflow, diversion and bypass for the minute, cumulative quantities and street counts. Store small inputs and recalculate frames where this is cheaper. Maintain reproducibility if the configuration version changes.
- **Report** stores a stable ID, timestamp, category ID, approximate landmark/pin, optional free text, provenance of suggestion, confirmer's category, a verification status, storage mode and optional private thumbnail reference. Use local time formatting for Jabalpur while retaining an unambiguous stored timestamp. Sample records have separate IDs and a visible sample flag.
- **Evidence** stores source and measured units. No report pin, AI label or slider can modify an evidence record. Use a stable legend or filters for model output, observations and historical evidence.

**Persistence for a keyless demo.** Use IndexedDB for reports and thumbnails. Small preferences and run inputs can use the existing store or localStorage. Avoid large base64 images in localStorage. Version the schema, handle failed writes, validate data on restore and preserve unrelated keys. When persistence is unavailable, say that the item is available for this session only. Save the last run, the compared alternative and the language preference. Demos must survive a normal page refresh. Seed only a few fictional records in a clearly marked sample layer. A reset control should reset sample runs only unless the user deliberately selects deletion of their own reports.

**If a shared backend already exists**, integrate through a narrow operation such as createReport with a client-generated idempotency key. Validate lengths, categories, approximate location and accepted file types server-side. Return the saved ID, timestamp and actual status. List a minimal public pin projection and expose raw descriptions, private photos and owner actions only to authorised users. Enforce permissions server-side. Keep local drafts if a save fails and distinguish “Saved on this device” from “Submitted to the project server”. A new visitor should see a shared report only if real backend persistence and reading exist. Never claim official forwarding or use transient serverless files as a shared database. No extra backend is required for a clearly labelled local competition demo.

**Privacy and performance.** Render user text as plain text. Avoid storing raw audio, EXIF metadata, full-resolution photos, personal contact details or precise home coordinates. Use coarse positions and public landmarks for labels. Add a landmark text option if the location lies outside the sample streets. Link it to a simulation branch only when the user chooses an appropriate model street. Keep keys, credentials and privileged database access off the client and out of Git. The chosen local inference process sends no citizen text or photo to an AI service. External model downloads and browser speech services are different network operations and should be described accurately.

Use code splitting for the model and optional 3D. Avoid a citywide mesh, multiple mapping libraries or a new backend just to show three model streets. Do not generate random numbers inside render code to represent flood depth, treatment volumes or citizen counts. Cache computed frames during playback. Stop animation loops when the relevant view is hidden or paused. Clean up temporary image object URLs, speech sessions and event listeners. Core functionality should work in a locally served production build with external network requests blocked once its own assets are available. Confirm caching behaviour before describing a deployed build as offline-capable.

## Acceptance tests before the judges see the site

Run these through the actual UI where possible. Put a small automated test around the deterministic engine. Use the project's existing test runner or a simple executable test with assertions. Record actual results and the device/browser used.

| Test | Expected behaviour |
| --- | --- |
| Enter from Home on a phone | Both primary actions are visible. Reporting works with a keyboard and without interacting with the map. |
| Report → save → map | Enter “Leaves are blocking the drain near the school gate”, choose School Lane, confirm the category and submit. The receipt ID matches the new pin. Double-clicking creates one report. |
| Persistence and deletion | Refresh /report and /simulator. The same report still exists. Delete your own report and verify that its pin disappears while sample pins remain. |
| AI unavailable | Block model downloads or force an inference error. The form retains all edits and can submit via manual selection. Record whether the real model also ran successfully, with a test example. |
| Language and speech | Switch to Hindi mid-draft and mid-run. Text, buttons, status and chart legends switch while the data survives. Denied microphone access and missing voices leave the text path working. |
| Reference storm | At minute 10 the baseline has 7,700 L ponded, 19,000 L diverted, 1,350 L bypassed and two flooded model streets. Verify the three totals on the simulator, river page and comparison. |
| Restore one inlet | The original run remains available. The alternative has 3,700 L ponded, 19,000 L diverted and 5,350 L bypassed. Compare at minute 10. |
| Improve diversion instead | Branch from the original baseline. Street storage is 7,700 L, diversion is 20,350 L and bypass is zero. The bypass animation correctly stops. |
| Water balance and limits | Every frame balances. Check zero rainfall, fully blocked inlet, open inlet, zero diversion capacity and diversion larger than inflow. No negative volume, NaN, divide-by-zero or overflowed chart bars. |
| Timeline and route handoff | Pause or scrub to minute 5, inspect a street, open Follow the Water and return. The app displays the chosen run and elapsed minute consistently. |
| Two interventions | In one-token mode, picking a second improvement replaces the first alternative. The second choice cannot secretly combine both improvements. |
| Evidence and provenance | Gwarighat's year, units, sample interpretation and source are readable. Model slider changes leave those observations intact. A citizen pin carries its verification status. |
| Optional photograph | Preview, remove and replace the thumbnail. An invalid or oversized file produces a useful message and leaves the rest of the report usable. |
| Access, failure and print | Try keyboard-only input, reduced motion, a narrow phone and desktop. Try direct visits to all five routes in the production build. The printed comparison includes both runs, units and the simulation label. |

Check loading, empty, error, saved and restored states using real actions. Fix missing imports, blank deep links, hydration issues where applicable, console errors, broken buttons, map overlays covering actions and clipped Hindi labels. A staged local build is a valid demonstration backup. Verify anything claimed in the final handoff.

## Ninety-second competition walkthrough

| Time | What to do | What the judge learns |
| --- | --- | --- |
| 0–20 s | Open Report a Hazard. Enter the school-gate example. Confirm the category, submit and tap View pin. | A citizen can record an observation and see where it was saved. |
| 20–35 s | Run the reference storm. Jump to minute 10 and tap School Lane. | Water enters faster than the partly blocked inlet can drain it. |
| 35–50 s | Spend the token on clearing School Lane. Show one fewer flooded model street at minute 10. Ask “Sadak se paani toh nikal gaya… par gaya kahaan?” | The street has improved. The judge now has a reason to follow its water. |
| 50–70 s | Tap Follow the Water. Follow the downstream fork and show the increased mixed bypass for this scenario. | An upstream improvement can move pressure downstream. |
| 70–85 s | Reset the choice to the original baseline and spend the token on extra diversion instead. Show same-rain results side by side. | The intervention that helps the river changes a different constraint. |
| 85–90 s | Open the dated Gwarighat evidence pin. | The local research explains why the scenario matters, and the labels identify what the team simulated. |

If model download is slow on judging day, the presenter can manually confirm the category and continue. If the laptop lacks a Hindi voice, use the Hindi text view. If a projector struggles with 3D, the 2D flow diagram and comparison still demonstrate the entire idea. Make these paths directly usable from the interface.

## GitHub, documentation and final handoff

Use the repository already assigned by the team. Preserve its history and other participants' edits. Make meaningful checkpoints for the reporting flow, simulation, river comparison and tested release. Push to the team's authorised remote and deploy when the relevant workflow and access are available. If a step needs the team's deployment account, leave the exact build command, output directory and remaining action. Never invent a commit, a deployed URL or a completed submission.

**README.md** should let a second student run and explain the project. Include the problem statement, intended users, five pages, setup and build commands matched to the lockfile, tested runtime, core architecture, synthetic scenario table, worked water balance, local AI model and first-download behaviour, storage mode and privacy, language and device support, data sources and asset credits, tests actually run, known limits, deployment details and the ninety-second demo. An environment template is useful only if the existing optional backend requires variables. Supply placeholder values.

**PROMPTS.md** is part of the competition submission. Add the actual significant prompts or faithful excerpts, the tool used, the purpose, what changed, how the team checked it and the follow-up that improved the result. Record a meaningful bug fix if one occurs. For example, if the river total diverged from the simulator and you corrected it, record the actual prompt and the verified before-and-after. Keep a truthful history. Never reconstruct fictional conversations or invent a judge's feedback.

**Definition of finished.** A citizen can save a report, reopen its pin and understand its status. A judge can run a storm, alter one decision and trace the same water from street to river. The calculations match the reference, external-service failure has an honest fallback, and the printable comparison can be explained in under two minutes. The code builds and the competition documents exist.

Start implementing in the supplied project. At the end, give the team the shortest working startup command, the demo entry point, the storage mode, the AI path actually tested, any remaining limitation and the exact comparison to show the judges first.
