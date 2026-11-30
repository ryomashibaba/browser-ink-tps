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

- Isolated Chrome with genuine Pointer Lock and trusted CDP input; a 40-second active round with close approach recorded 35 human main shots and 3 human projectile-to-CPU contacts. CPU fire recorded 5 hits, 1 splat and 72 HP loss; the player remained alive at 28 HP.
- W+Shift recorded 59.07 m planar travel with squid movement; F reduced ink from 100 to 55; G activated the naturally charged Chariot special. No resource or actor state was injected.
- A separate 25-second far-range sample had 0 human projectile contacts at a 77 m target range; it is not treated as evidence of an aiming failure. The close-approach contact at 33 m confirms the actual projectile path can connect.
- Focused pointer-locked frame observations in the 40-second round: P95 12.5 ms, maximum 108.3 ms. One 107.9 ms long animation frame was attributed to PlayCanvas; this does not identify the OS/GPU cause.
- Wall attempt stopped at the read-only route gate: no connected Recast route with Rapier support. No wall shot or climb was claimed. This is inconclusive for top transfer and does not classify the normal unpainted-wall gate as a defect.

## Validation and remaining work

- Canonical local `npm run build` passed (1,586 modules; existing large-chunk warning remains).
- Local related Source Traffic and camera combat regressions: 31/31 passed.
- Shared-candidate floor regression: 4/4 passed and its full build passed (1,541 modules; existing large-chunk warning), using the existing local dependencies with a temporary junction; no dependency installation.
- Full 180-second match/replay was not repeated; previously verified evidence belongs to the local candidate and is not attributed to this shared branch.
- Remaining: improve/measure human projectile contact at practical engagement range; establish a supported painted-wall route for top-transfer trial; profile a reproducible active-play stall before changing render/GPU work; perform the final integrated 180-second match and replay.
