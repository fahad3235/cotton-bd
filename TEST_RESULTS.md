# Cotton BD — Test Results

Run #767, MUSE Project Factory Ω. Tested locally on 2026-12-27 (Asia/Dhaka).

## Unit tests — `node tests/run-tests.js`

**53/53 passed**, exit code 0. Covers: area conversion (decimal / bigha =
33 decimal / hectare), field planner bands (traditional 2.0 t/ha, hybrid
3.0–3.5, trial 4.1–4.8), lint at GOT, bales in both conventions (CDB
182 kg, USDA 217.7 kg), value, all validation rejections, import-gap
defaults (8.2M demand / 153k home → 1.87% share, 8.047M import need),
log validation/totals, JSON export/import round trip and rejections,
Bengali digits/formatting, and content integrity (8 facts, 10 varieties,
6 quality checks, 8 quiz questions, all bilingual).

## Headless-Chromium smoke — `node tests/smoke.mjs`

**60/60 passed** (30 checks × desktop 1280px + mobile 390px), exit code 0.
Covers: title, 6 tabs, Bangla visible, 8 fact cards, USDA-vs-CDB
disagreement flagged in the DOM, no horizontal overflow, 10 variety cards,
Bt filter (2), favourite persistence, Bangla search, empty state, planner
outputs (2,000 kg seed, 760 kg lint, both bale conventions, Tk 200,000
value) and invalid-input error, import-gap outputs (1.87%, 8.047),
6 quality cards, log empty state / persistence / future-date rejection,
JSON export tag, DELETE-guarded erase (blocked without, works with),
quiz answer marking, EN/বাংলা toggle with Bengali digits, zero page
errors, and zero network requests.

No failures; no repair cycles were needed.
