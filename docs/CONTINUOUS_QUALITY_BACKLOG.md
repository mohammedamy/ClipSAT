# ClipSAT Continuous Quality & De-Redundancy Backlog

This living document tracks ongoing quality upgrades across **Question Banks**, **Graph & Diagram Rendering**, and **Interactive Explorers** (`npm run audit:quality`).

---

## Wave 1 — Completed Improvements

### 1. SVG & HTML5 Canvas Graph Overhaul
- **SVG Engine (`src/scripts/modules/02c-figures.js`):**
  - Suppressed generic placeholder titles (`"Mathematical Figure"`, `"Function Graph"`, `"Bar Chart"`, etc.) from rendering inside SVG canvas tops while preserving `<title>` and `aria-label` accessibility.
  - Raised `_svgTitle` minimum font size from `5.8px` to `11.2px` and expanded `_stripFigDebugSuffix` to strip `#102` / `Bay #4` / `Card #101` serial tags.
  - Added `_upgradeAndDeoverlapSvgText()` in `_polishRenderedSvg()`: scale-aware minimum viewBox font sizes (`>= 10.6` ticks, `>= 11.6` labels), universal `paint-order="stroke fill"` text halos (`stroke-width="3.2"`), `<circle>` vertex obstacle avoidance, 2D bounding-box label collision solver, and viewBox edge clamping.
- **Canvas & Interactive Engines (`02a-plot-canvas-engine.js`, `02a2-universal-graph-explorers.js`, `19-interactive-activities-engine-v1.js`):**
  - Added `_placeCanvasLabel()` 2D collision solver + `>= 12px` font floor + stroke halos on `Plot.prototype.text` and `Plot.prototype.label` with `dot`/`ring` obstacle tracking.
  - Added stroke halos on `02a2` headers and raised `10px`/`11px` canvas text to `12px` with halos in `19-interactive-activities-engine-v1.js`.

### 2. Question Bank De-Redundancy (`scripts/overhaul_redundant_banks_wave1.py`)
Replaced **4,351** number-swap clone MCQs with topic-aligned, SymPy-verified (`sympy_cert`) bilingual items (preserving `pool.length`, `answer` key chi-squared uniformity, `calc` splits, `fixedChoices` QC ratios, and `irt` calibration):

| Bank | Total Qs | Replaced | Template Clones Before → After | Heavy `>=5x` Before → After |
| :--- | :---: | :---: | :---: | :---: |
| `gaten` | 1,360 | 897 | 1,139 (83.8%) → 303 (22.3%) | 1,173 → 195 *(remaining are `fixedChoices` QC)* |
| `edexcel` | 1,440 | 779 | 1,003 (69.7%) → 422 (29.3%) | 984 → 140 *(remaining are `structured`)* |
| `mathai` | 1,200 | 704 (+58 IB stem fixes) | 804 (67.0%) → 427 (35.6%) | 786 → 58 *(remaining are `structured`)* |
| `addmath` | 1,210 | 642 | 798 (66.0%) → 329 (27.2%) | 752 → 96 *(remaining are `structured`)* |
| `qudrat` | 1,900 | 594 | 929 (48.9%) → 472 (24.8%) | 911 → 314 *(remaining are `fixedChoices` QC)* |
| `tahsili` | 2,000 | 735 | 808 (40.4%) → 317 (15.8%) | 734 → 0 |

### 3. Interactive Explorers Controls & Pruning
- **Global Controls (`02a-plot-canvas-engine.js` + `src/styles/main.css`):** Added `−`/`+` fine-stepper buttons on every range slider, `1×`/`2×`/`0.5×` play-speed toggle, and `−`/`+` 2D graph zoom buttons (`Ctrl`/`Meta` + wheel zoom, reset on `Reset`).
- **Pruned 6 Duplicate Universal Explorers:** Removed redundant `uge_*` duplicates from `calculus/ch-derivatives.json` (trig6/invtrig6), `calculus/ch-techniques.json` (hyper), `calculus/ch-limits.json` (mainfn), and `ibsl/ibsl-t3.json` (trig6/invtrig6) along with their mount calls.
- **Upgraded 6 Single-Control Explorers to Multi-Parameter Drag Labs:** `actTrigCanvas`, `actStatsCanvas`, `apDerivCanvas`, `apsNormCanvas`, `asDerivCanvas`, `limCanvas`.

### 4. Post-Build Telemetry Snapshot (`npm run audit:quality`)
- **Question Banks (32 banks, 52,129 items):** `0` exact duplicates | `16,944` (`32.5%`) number-template clones | `9,635` items in `>=5x` heavy clusters (none of the 6 Wave 1 banks remain in the Top 10 redundant tracks).
- **SVG Figures (18,054 rendered SVGs, 146,576 `<text>` nodes):** `0` un-haloed non-white labels | `194` (`1.07%`) SVGs with residual potential bbox overlap | `5,943` raw `<10.5` viewBox-unit nodes (drawn inside compact `viewBox` canvases scaled to `>= 10.6px` rendered CSS pixels).
- **Interactive Explorers (329 chapters):** `485` explorers total | `50` with `<=1` control | `36` chapters with `>=3` explorers.

---

## Next Planned Waves (Continuous Execution Queue)

### Wave 2 — Next High-Redundancy Question Banks
1. `appc` (AP Precalculus — ~68.9% template clones)
2. `precalc` (Pre-Calculus — ~67.9% template clones)
3. `apstats` (AP Statistics — ~63.7% template clones)
4. `mvc` (Multivariable Calculus — ~54.0% template clones)
5. `linalg` (Linear Algebra — ~54.0% template clones)
6. `odes` (Differential Equations — ~47.5% template clones)
7. `algebra` (Algebra 1 — ~47.4% template clones)

### Wave 3 — Remaining Single-Control Explorer Upgrades & Structural Bank Diversity
- Upgrade next batch of single-control explorers (`a2DerivX`, `a2ExpK`, `actAboutQ`, `act2IncTheta`, `act2l2TrigTheta`, `apMvtB`, `apbcParamT`, `bcPolarK`, `bcSeriesN`, `bcTaylorN`, `apsOutlier`, `apsN`, `abcC`, `optX`, `seriesN`, `accSlider`, `doubleN`, `partialC`, `taylorN`).
- Diversify `structured` and `fixedChoices` quantitative comparison templates across `gaten`, `qudrat`, `edexcel`, `mathai`, and `addmath`.
- Run Playwright visual screenshot audit across mobile + RTL + dark mode after each wave.
