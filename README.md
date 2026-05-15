# InsiderOne — Horse Racing

An interactive horse-racing simulator built for the InsiderOne Software Developer Assessment.

Twenty seeded horses, six-round programs (1200 → 2200 m), realistic tactical physics, deterministic replays, live HUD telemetry, manual round-by-round flow, full a11y, and a complete test pyramid.

## Quick start

```bash
npm install
npm run dev        # development server at http://localhost:5173
```

Pin the seed for reproducible runs:

```text
http://localhost:5173/#s=42
```

Force the reduced-motion path (instant resolution, useful for screenshots and tests):

```text
http://localhost:5173/?motion=reduce
```

## Scripts

| Command                    | Purpose                            |
| -------------------------- | ---------------------------------- |
| `npm run dev`              | Vite dev server with HMR           |
| `npm run build`            | Type-check then production build   |
| `npm run preview`          | Serve the production build locally |
| `npm run typecheck`        | `vue-tsc --noEmit`                 |
| `npm run lint`             | ESLint (flat config) + stylelint   |
| `npm run lint:fix`         | Apply auto-fixes                   |
| `npm run test:unit`        | Vitest unit and component suites   |
| `npm run test:e2e:install` | Install Playwright Chromium        |
| `npm run test:e2e`         | Playwright end-to-end suite        |
| `npm run test:visual`      | Playwright visual-regression suite |

## Brief coverage

| Requirement                                               | Where                                                                                       |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Vue framework                                             | Vue 3 + `<script setup>` + TypeScript strict                                                |
| 1–20 horses, randomly generated                           | `src/features/horses/horseFactory.ts`                                                       |
| Each horse has a unique colour and condition 1–100        | `src/lib/color.ts` (silk palette), `horseFactory.ts` (condition + condition-driven stamina) |
| Generate 6-round schedule                                 | `src/features/race/engine/programGenerator.ts`                                              |
| 10 random horses per round                                | `programGenerator.generateProgram`                                                          |
| Distance sequence 1200, 1400, 1600, 1800, 2000, 2200      | `src/config/raceConfig.ts`                                                                  |
| Start a race **one round at a time** with manual continue | `raceEngine.finishRound` → `RoundSummaryModal` (no auto-chain)                              |
| Results appear sequentially                               | `StandingsPanel.vue` tabs + `RoundSummaryModal.vue` after each round                        |
| Animated horse movement                                   | `RaceTrack.vue` + `RaceHorseSprite.vue` (rAF tick clock)                                    |
| Pinia state                                               | `src/stores/*`                                                                              |
| Component-based design                                    | `src/features/*`, `src/ui/primitives/*`                                                     |
| Unit test (bonus)                                         | `tests/unit/*` (10 suites, 89 tests)                                                        |
| End-to-end test (bonus)                                   | `tests/e2e/race.spec.ts` (4 tests)                                                          |
| Visual test (bonus)                                       | `tests/visual/race.visual.spec.ts` (3 baselines via Playwright `toHaveScreenshot`)          |

## Above the brief

1. **Broadcast HUD aesthetic** — F1-Saturday live-race stage: full-bleed track hero, leader card with brass glow + embedded speed dial + stamina bar, animated live standings with FLIP reorder and shift-flash, stacked up-next initials, scrolling commentary ticker, and a 10 % editorial layer (countdown, photo-finish "WINNER" flash, hand-stamped Race Podium). Sources: `features/race/`, `features/hud/`, `features/broadcast/`, `features/cinematic/`.
2. **Tactical racing physics** — Each horse has a `topSpeed`, `acceleration`, `staminaMultiplier` (condition-driven), `preference` (sprinter / miler / stayer) **and** an `effortStyle` (front / even / closer). A bell-curve `effortMultiplier(progress, style)` modulates effective top speed across the race, so front-runners surge early and closers attack late — real overtakes, not monotonic finishing order. Source: `features/race/engine/physics.ts`, `tests/unit/physics.spec.ts`.
3. **Per-round manual flow** — After every round the engine opens a `Round X Rankings` modal (full standings with gap-to-winner, condition badges, leader marker). The user clicks `Start Round X+1` or closes to inspect. The toolbar Start button reflects the next round's label. No round auto-chains. Source: `raceEngine.finishRound`, `cinematic/RoundSummaryModal.vue`.
4. **Cinematic moments** — Pre-round countdown (3 · 2 · 1 · GO), photo-finish flash + WINNER stamp on first finisher, leader-change pulse (rate-limited 1.5 s), brass Race Podium with caption-above-block poster composition. All soften (not disable) under `prefers-reduced-motion`.
5. **Animated horse silhouettes** — Inline SVG thoroughbred profile with velocity-driven stride bob (transform-only), per-horse animation phase for natural pack feel, silk-tinted saddle blanket and helmet, leader brass-glow. Source: `RaceHorseSprite.vue`, `horseGallopPath.ts`.
6. **Deterministic seeded replay** — A Mulberry32 PRNG drives horse generation, program lineup, effort-style assignment, and per-tick physics noise. Sharing `#s=<seed>` reproduces identical rosters and round results bit-for-bit. Source: `lib/prng.ts`, `lib/seed.ts`.
7. **Race telemetry** — Ring-buffered position-vs-time samples (capped at 1024 per horse, sampled every 4 ticks), exposed as a near-fullscreen trajectory modal rendered with `d3-scale` + `d3-shape` primitives (no chart-library bloat). Source: `stores/telemetryStore.ts`, `features/telemetry/PositionDistanceChart.vue`, `features/standings/TrajectoryChartModal.vue`.
8. **Constant-speed commentary ticker** — `ResizeObserver` + measured `scrollWidth/2` ÷ `PIXELS_PER_SECOND` produces a constant pixel-per-second scroll, regardless of entry count or text length. Source: `features/broadcast/CommentaryTicker.vue`.
9. **A11y excellence** — Polite-live region announcements at every round milestone, semantic landmarks and ARIA labels on the stage, four global keyboard shortcuts (gated when any modal is open), visible focus rings, a skip-to-content link, **proper focus traps on both modals** (`lib/focusTrap.ts`), and a reduced-motion path that completes the simulation synchronously and freezes cinematic transitions. WCAG 2.2 AA contrast verified for the silk palette via `tests/unit/color.spec.ts`.
10. **Token-driven theming** — Single dark broadcast theme emitted as CSS custom properties (`styles/tokens.css`). Zero hard-coded hex in components. `mostReadableInk` returns `var(--ink-*)` tokens, not literals.
11. **Senior-quality tooling** — TypeScript strict, ESLint flat config, stylelint standard, Prettier, husky + lint-staged, GitHub Actions matrix (typecheck → lint → unit → build → e2e → visual).

## Architecture

```
src/
├─ app/           bootstrap (main.ts, App.vue, router.ts)
├─ pages/         RacePage — 3-column hero + sticky ticker
├─ features/
│  ├─ horses/     roster sheet + horse factory + types
│  ├─ race/       control bar, full-bleed stage track, lanes, SVG sprites, engine
│  ├─ hud/        LeaderCard (with embedded dial + stamina), LiveStandings, UpNextChip, HudRail
│  ├─ telemetry/  PositionDistanceChart (d3 primitives)
│  ├─ broadcast/  CommentaryTicker (constant pixel-per-second scroll)
│  ├─ cinematic/  PreRoundCountdown, PhotoFinishFlash, RoundSummaryModal, PodiumReveal
│  └─ standings/  StandingsPanel (tabbed drill-down), TrajectoryChartModal (full-screen popover)
├─ stores/        Pinia: horses, race, telemetry, settings, announcer, cinematic
├─ ui/primitives/ AppButton, DataTable, Card, Tag, LiveRegion, VisuallyHidden, ThemeToggle
├─ lib/           prng, seed, color, format, a11y, keyboard, focusTrap
├─ config/        raceConfig (distances, physics constants, simulation speed, effort tokens)
└─ styles/        tokens, themes, reset, typography, base
```

**Layering rule**: `ui/primitives` ← `features/*` ← `pages/*`. Features never import each other directly — they coordinate through stores. Engine drives store mutations; views are pure projections.

## Race engine

The engine is a Pinia store (`features/race/engine/raceEngine.ts`) that orchestrates a `tickClock` driven by `requestAnimationFrame`. Each tick scales `dt` by `RACE_CONFIG.simulationSpeed` (default `5×`) so a round resolves in seconds of real time while preserving physically sensible per-horse velocities and finish times in the simulated frame.

Round flow:

1. `generate()` builds the program, resets telemetry, sets status `ready`, label `Start Round 1`.
2. `start()` runs the pre-round countdown then `beginRound(i)` and resumes the clock.
3. The clock ticks until `every runner.finished === true`.
4. `finishRound()` records the result, opens `RoundSummaryModal(roundIndex)`, and pauses the clock — **no auto-chain**.
5. Modal `Start Round X+1` calls `engine.continueToNextRound()` which closes the modal and re-enters `start()` for the next round.
6. After the final round, `recordResult` flips status to `completed`, the modal is skipped, and `PodiumReveal` takes over.

Reduced-motion path: each round is integrated synchronously inside `runReducedMotionFromCurrent`; the modal still opens so the user advances rounds manually. Cinematic transitions become no-ops.

## Keyboard map

| Key                 | Action                                                                 |
| ------------------- | ---------------------------------------------------------------------- |
| **Space**           | Start, pause, or resume the program                                    |
| **G**               | Generate a new program                                                 |
| **R**               | Reset to idle                                                          |
| **H**               | Toggle the roster sheet                                                |
| **Tab / Shift-Tab** | Move focus through interactive elements (focus-trapped inside dialogs) |
| **Esc**             | Close the open modal (`RoundSummaryModal`, `TrajectoryChartModal`)     |

All shortcuts are suppressed while any cinematic modal is open (`cinematic.anyModalOpen`), so the user can't accidentally skip a round by pressing Space.

## Testing strategy

| Layer             | Tool                          | Files                                                                                         | Count       |
| ----------------- | ----------------------------- | --------------------------------------------------------------------------------------------- | ----------- |
| Unit              | Vitest                        | `tests/unit/{prng,physics,color,format,seed,programGenerator,horseFactory,raceStore}.spec.ts` | 80 tests    |
| Component         | Vitest + `@vue/test-utils`    | `tests/component/{AppButton,RosterSheet}.spec.ts`                                             | 9 tests     |
| End-to-end        | Playwright                    | `tests/e2e/race.spec.ts` (manual round-by-round flow)                                         | 4 tests     |
| Visual regression | Playwright `toHaveScreenshot` | `tests/visual/race.visual.spec.ts`                                                            | 3 baselines |

End-to-end and visual tests pin the seed (`#s=42`) and force reduced motion (`?motion=reduce`) for deterministic execution. CI runs every layer on Node 20 (`.github/workflows/ci.yml`).

## Design system

- **Aesthetic**: F1-Saturday broadcast HUD with a 10 % editorial poster layer (countdown, photo-finish stamp, hand-stamped Race Podium)
- **Single dark theme**: broadcast charcoal stage `--stage: #18181b` (InsiderOne brand black)
- **Brand accent**: red-orange `--brand: #f4482b` (InsiderOne) — primary CTA, leader marker, finish-line glow, status pills
- **Champion accent**: brass `--brass` — leader-card border, podium gold, paddock-stamp seal
- **Paper accent**: `#efebe1` — surfaces and editorial poster panels
- **Display font**: Space Grotesk 500/600/700 (broadcast headlines, HUD eyebrows, status pills)
- **Editorial font**: Playfair Display 700/900 (Race Podium masthead only — the one editorial moment)
- **Body font**: Inter with `font-variant-numeric: tabular-nums` for tables and HUD readouts
- **Telemetry font**: JetBrains Mono for HUD labels, gauges, ticker, condition badges
- **Silk palette**: 20 hand-picked colours, all ≥ 3 : 1 contrast against the stage — auto-applied to SVG horse silhouettes

No hard-coded hex anywhere in components. All colour decisions resolve through CSS custom properties. `mostReadableInk(background)` returns `var(--ink-inverted)` or `var(--ink-broadcast)` based on background luminance, never literal hex.

Curated via the `ui-ux-pro-max` design-intelligence skill, cross-referenced with the insiderone.com brand palette, and refined by hand for broadcast horse-racing context.
