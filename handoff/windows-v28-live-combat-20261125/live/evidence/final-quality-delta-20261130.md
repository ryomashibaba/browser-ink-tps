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

- Isolated Chrome with genuine Pointer Lock and trusted CDP input; the 40-second close-approach round recorded 35 human main shots, 3 human projectile-to-CPU contacts, 5 CPU hits, 1 splat and 72 HP loss. The player remained alive at 28 HP.
- W+Shift recorded 59.07 m planar travel with squid movement; F reduced ink from 100 to 55; G activated the naturally charged Chariot special. No resource or actor state was injected.
- After the camera threshold change, a separate 40-second round recorded 55 human main shots, 4 human projectile-to-CPU contacts and 5 CPU hits; the player remained at 100 HP. Adaptive shoulder selection switched once with 0.992 m measured alternate-ray advantage, then ended with `geometryClipped=false` and a 6.44 m camera arm.
- A separate 25-second far-range sample had 0 human projectile contacts at a 77 m target range; it is not treated as evidence of an aiming failure. The close-approach contacts at 30-33 m confirm the actual projectile path can connect.
- Focused pointer-locked frame observations after the camera change: P95 12.5 ms, maximum 116.7 ms. One 107.9 ms long animation frame was attributed to PlayCanvas; this does not identify the OS/GPU cause.
- Wall attempt stopped at the read-only route gate: no connected Recast route with Rapier support. No wall shot or climb was claimed. This is inconclusive for top transfer and does not classify the normal unpainted-wall gate as a defect.

## Validation and remaining work

- Canonical local `npm run build` passed (1,586 modules; existing large-chunk warning remains).
- Local related Source Traffic and camera combat regressions: 31/31 passed before the camera threshold adjustment; after it, the relevant camera suites passed 18/18 and the canonical build passed.
- Shared-candidate floor regression: 4/4 passed, camera policy regression: 6/6 passed, and its full build passed (1,541 modules; existing large-chunk warning), using the existing local dependencies with a temporary junction; no dependency installation.
- Full 180-second match/replay was not repeated; previously verified evidence belongs to the local candidate and is not attributed to this shared branch.
- Remaining: establish a supported painted-wall route for top-transfer trial; profile a reproducible active-play stall before changing render/GPU work; verify remaining weapon/sub/special combinations; perform the final integrated 180-second match and replay.
