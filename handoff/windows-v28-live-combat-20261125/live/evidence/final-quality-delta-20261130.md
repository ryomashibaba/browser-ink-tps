# V28 final quality delta — 2026-11-30

## Scope and identity

- Windows canonical working tree was tested at local source HEAD `b2e41bde14bc744231e4c16fd9300ce3db49f244`; this is distinct from this shared candidate branch.
- Shared branch candidate is based exactly on published `handoff/windows-v28-live-combat-20261125` HEAD `695dcc955b48241621ad3a29e36b411aa6db5b1c`.
- No formal SOURCE, winner, PRIVATE original terrain, or user files were changed or included.

## Floor score scan

- A one-run comparison covered 276,657 active exact F4 floor cells. The legacy Rapier physical backing rejected 72 cells; the experimental exact whole-mesh shortcut rejected none. The shortcut was removed because equivalence failed and the measured all-cell comparison took only 356.3 ms.
- Retained change only indexes cells whose immutable `flagsGrid` marks them Paintable and not Wall, then preserves the existing per-cell backing check. `PaintSurface` initializes inactive footprint cells to flags value zero; the existing sparse regression also covers a masked raster with one active cell.
- Regression in this shared snapshot: `GameplayInkSystem.F4FloorSupport.test.ts`, 4/4 passed; fixtures confirm existing backing checks and masked-raster sparse scans. The minimum additional source dependency needed by this snapshot's fixture is `src/stage/StageFootprint.ts`.
- No isolated before/after startup timing was collected for the sparse scan; the change removes masked raster cells from the repeated score-scan budget without weakening physical proof.

## Real input spot checks (local candidate only)

- Isolated Chrome with genuine Pointer Lock and trusted CDP input; 25-second active round. 35 human main shots registered; W+Shift recorded 23.25 m planar travel with 77 squid ticks; F reduced ink from 100 to 55; G activated the naturally charged Chariot special. No player HP loss occurred.
- The trial recorded 0 human projectile contacts and 0 CPU hits. This short sample verifies input and action execution, not successful aim or a full combat balance pass.
- Focused pointer-locked frame observations: P95 12.6 ms, maximum 112.4 ms. One 109.3 ms long animation frame attributed to PlayCanvas; this does not identify the OS/GPU cause.
- Wall attempt stopped at the read-only route gate: no connected Recast route with Rapier support. No wall shot or climb was claimed. This is inconclusive for top transfer and does not classify the normal unpainted-wall gate as a defect.

## Validation and remaining work

- Canonical local `npm run build` passed (1,586 modules; existing large-chunk warning remains).
- Local related Source Traffic and camera combat regressions: 31/31 passed.
- Shared-candidate floor regression: 4/4 passed and its full build passed (1,541 modules; existing large-chunk warning), using the existing local dependencies with a temporary junction; no dependency installation.
- Full 180-second match/replay was not repeated; previously verified evidence belongs to the local candidate and is not attributed to this shared branch.
- Remaining: improve/measure human projectile contact at practical engagement range; establish a supported painted-wall route for top-transfer trial; profile a reproducible active-play stall before changing render/GPU work; perform the final integrated 180-second match and replay.
