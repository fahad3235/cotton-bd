# Cotton BD — তুলা

An offline, bilingual (English / বাংলা) static web app about cotton
(*Gossypium* spp.) in Bangladesh: source-labelled facts, a variety browser, a
field and import-gap planner, practical quality checks, a harvest/sale log,
and a quiz. No build step, no network requests, no external assets — all data
(favourites, log, quiz best, language) stays in the browser's localStorage.

MUSE Project Factory Ω run **#767**.
Intended repo: https://github.com/fahad3235/cotton-bd ·
Intended live site: https://fahad3235.github.io/cotton-bd/

## The problem

Bangladesh is one of the world's biggest cotton importers while growing very
little itself, and the public numbers are confusing: USDA and the Cotton
Development Board (CDB) publish different production counts using different
bale sizes. Cotton BD puts the verified figures side by side with their
sources, flags the disagreement explicitly, and gives growers and students
simple planning tools (area → seed cotton → lint → bales in **both** bale
conventions → value) without inventing numbers.

## Features

1. **Guide** — 8 fact cards, each labelled with its source, including an
   explicit USDA-vs-CDB disagreement card.
2. **Varieties** — 10 varieties (CB-9, CB-10, SR05, CB Hybrid-1, Rupali-1,
   DM-4, White Gold-1, Shuvro-3, JKCH 1947 Bt, JKCH 1050 Bt) with EN/বাংলা
   search, category filter, and favourites persisted in localStorage.
   Yield figures appear only where a source gives them; otherwise the card
   says so.
3. **Planner** — (a) field planner: area in decimal / bigha (33 decimal) /
   hectare, crop type (traditional ~2.0 t/ha seed cotton; Chinese hybrid
   3.0–3.5 t/ha; Jagodishpur trial band 4.1–4.8 t/ha, labelled trial),
   adjustable GOT % (default 38; trial GOT up to 40.3%), price Tk/tonne
   (default 100,000 = MY2024-25 farm-gate, labelled not current) →
   seed-cotton and lint kg bands, bales in both CDB 182 kg and USDA
   480 lb (217.7 kg) conventions, and a value band, with validation.
   (b) import-gap calculator: mill demand (million bales, default 8.2) and
   home production (thousand bales, default 153) → home share % and import
   need. Outputs are labelled estimates.
4. **Quality** — 6 practical checks: dry picking/moisture,
   contamination-free picking, trash removal, what GOT means, staple &
   micronaire in plain words, dry storage. No pesticide dosages, no medical
   claims.
5. **Log** — harvest/sale log in localStorage (date, type
   buy-seed/harvest/sell/use, kg, optional Tk and note), validation, totals,
   per-entry delete, JSON export/import, and clear-all guarded by typing
   `DELETE`.
6. **Quiz** — 8 bilingual questions drawn from the Guide facts, with score
   and a persisted best score.
7. **EN/বাংলা toggle** for all UI strings, with Bengali digits in Bangla mode.
   Responsive down to 390 px.

## Stack

Plain HTML, CSS and vanilla JavaScript. `js/core.js` holds pure logic and
data (loadable in Node for tests); `js/app.js` is the DOM layer. No
dependencies, no build step.

## Prerequisites

Any modern browser. For tests: Node.js (unit tests) and a Playwright-cached
Chromium headless shell (smoke test).

## Install / run

Open `index.html` directly in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Testing

```bash
node tests/run-tests.js   # unit tests for js/core.js
node tests/smoke.mjs      # headless-Chromium smoke test, desktop + 390px
```

Real results are recorded in `TEST_RESULTS.md`.

## Deployment

Static site — deploy the folder as-is. Intended target is GitHub Pages
(main branch, root): https://fahad3235.github.io/cotton-bd/

## Data sources

Only the figures below are used, each labelled in the UI:

- **USDA FAS Dhaka** (marketing year = Aug–Jul): 45,000 ha harvested;
  153,000 bales (480 lb) in MY2024/25 and MY2025/26 estimate; mill use
  8.2 million bales and imports 8.05 million bales in MY2024/25 (world's
  largest raw-cotton importer that year); lint yield 740 kg/ha; 0.55% of
  8.1 million ha arable land; 39 of 64 districts, 131+ upazilas; American
  upland ~90% of area, sown Aug–Sep, harvested Jan–Feb; entirely manual,
  ~1-acre smallholders; home production under 2% of textile demand.
- **Cotton Development Board (CDB)**: founded 14 December 1972 under the
  Ministry of Agriculture; 22 CB-series varieties; extension + input credit;
  farm-gate price with the Bangladesh Cotton Ginners Association of
  Tk 100,000/metric ton seed cotton for MY2024-25 (+2.5% YoY).
- **⚠️ USDA-vs-CDB disagreement:** CDB's own count is 205,421 bales in
  FY2023-24 and ~224,000 bales more recently, using a **182 kg bale**, with
  officials putting home production at about 3–4% of requirement — versus
  USDA's 153,000 bales of **480 lb (217.7 kg)** and under 2%. Different bale
  size and coverage; this app shows both and never mixes them silently.
- **NBR customs data via Financial Express / New Age** (calendar year, kept
  apart from USDA marketing-year figures): 2025 imports 7.82 million bales
  worth $3.52 billion, down 6.1% from 8.33 million in 2024; Brazil largest
  supplier 2025 at 27.0% (2.11m bales), India 1.24m, Benin 0.80m, USA 0.77m,
  Australia 0.70m.
- **Yields:** traditional CDB varieties (e.g. CB-9) ~2 t/ha seed cotton,
  7+ months sowing to final picking; Chinese hybrids (from 2009-10, private
  seed firms) ~3–3.5 t/ha, under 5 months. Trial, Cotton Research Centre
  Jagodishpur, Jashore, 2022-23: DM-4 4,774 kg/ha, GOT 40.30%; White Gold-1
  4,304 kg/ha; CB Hybrid-1 (control) 4,123 kg/ha; Rupali-1 GOT 40.00% —
  trial yields, not farm averages. Older Dinajpur trial (Our Nature 2011,
  ETL-sprayed): SR05 2,498 kg/ha, CB9 2,248, CB10 2,173.
- **Bt cotton:** JKCH 1947 Bt and JKCH 1050 Bt recommended for limited field
  release in 2022; CDB study MY2023/24 return $2,436/ha Bt vs $1,624/ha
  conventional (CDB study via USDA).
- **RMG link:** garments earned $39.34 billion in FY2024-25; textile
  capacity ~15 million bales/year, about half utilised; BTMA annual demand
  ~8.5 million bales; CDB roadmap target 500,000 bales by 2030 (target, via
  BSS).
- **Geography:** core belt south-west (Jashore, Jhenaidah, Kushtia,
  Chuadanga, Meherpur); hill cotton (*Gossypium arboreum*) in the Chittagong
  Hill Tracts; char cotton on river islands; upland = *Gossypium hirsutum*.
- **Pakutia, Tangail** (Textile Today, one locality's report): seed-cotton
  moisture 6–6.5%, farmers averaging 560–600 kg per bigha; popular varieties
  CB Hybrid-1, Shuvro-3, Rupali-1, DM-4.

## Limitations

- Planner outputs are estimates from published yield bands, not predictions
  for any specific farm; the trial band is a research-station result.
- The default price is the MY2024-25 farm-gate figure, not a current price.
- Production statistics genuinely disagree between USDA and CDB; the app
  presents both rather than resolving them.
- Log/favourites live only in this browser's localStorage — export JSON to
  back them up. No accounts, no sync.
- No pesticide, fertiliser-dosage, or medical advice is given.

## Status

Built and tested locally (see `TEST_RESULTS.md`); publication to the repo
and GitHub Pages URLs above is handled and verified separately by the
factory parent run.
